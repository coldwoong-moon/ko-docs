<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-custom-frontend | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agent용 사용자 지정 프런트엔드 만들기

LangChain 프런트엔드 SDK와 LangGraph SDK를 사용해 자체 웹 또는 Python 애플리케이션에서 LangSmith Managed Agents 배포를 호출합니다.

사용자 지정 프런트엔드는 [채널](managed-agents-channels.md)이나 [LangSmith Studio](managed-agents-local-development.md#start-local-studio)를 거쳐 에이전트에 접근하는 대신 배포를 직접 호출하도록 작성한 모든 애플리케이션입니다. 지원 콘솔, 내부 대시보드, 고객용 채팅 페이지처럼 직접 제어하는 제품 화면 안에 에이전트를 두어야 할 때 사용하세요.

LangSmith Managed Agents 배포는 [LangSmith Agent Server](agent-server.md)에서 실행되므로, 프런트엔드는 모든 Agent Server 클라이언트가 사용하는 것과 같은 스레드, 실행, 스트리밍 엔드포인트와 통신합니다. 프런트엔드를 지원하기 위해 에이전트 쪽에서 바꿀 것은 없습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 신원 모드 선택하기

프런트엔드 코드가 실행되는 위치에 따라 사용할 수 있는 [신원](managed-agents-identity.md) 모드가 정해집니다. LangSmith API 키는 워크스페이스 전체에 대한 접근 권한을 부여하므로 절대 브라우저에 전달되면 안 됩니다.

| 프런트엔드 | 자격 증명이 있는 곳 | 신원 모드 |
| --- | --- | --- |
| 브라우저 애플리케이션(예: React 앱) | 사용자의 브라우저 | [Supabase](managed-agents-identity.md#configure-identity-with-supabase) |
| 브라우저 요청을 전달하는 서버 라우트 또는 프록시 | 자체 서버 | [LangSmith API 키](managed-agents-identity.md#configure-identity-with-a-langsmith-api-key) 또는 [자체 백엔드](managed-agents-identity.md#configure-identity-with-your-own-backend) |
| Python 애플리케이션(Streamlit, Gradio, Dash) | 자체 서버 | LangSmith API 키 |
| `mda dev`를 사용한 로컬 개발 | 자격 증명 필요 없음 | 모두 |

백엔드 신원에서는 브라우저가 배포를 호출하지 않습니다. API가 사용자를 인증한 다음 수신(ingress) 시크릿으로 배포를 호출합니다. Supabase와 백엔드 신원은 로그인한 각 사용자에게 비공개 스레드도 제공합니다. 기본값인 API 키는 그렇지 않습니다. 키를 가진 모든 호출자가 같은 스레드 공간을 공유합니다.

!!! warning

    LangSmith API 키를 가진 사람은 누구나 배포와 워크스페이스의 다른 모든 리소스에 접근할 수 있습니다. 브라우저 JavaScript에 키를 넣어 배포하면 모든 방문자에게 노출됩니다. 브라우저가 배포를 호출한다면 Supabase를 사용하세요. 그렇지 않으면 브라우저가 호출하는 서버 라우트에 자격 증명을 두세요.

## 배포에 연결하기

프런트엔드에는 두 가지 값이 필요합니다.

**배포 API URL.** `mda deploy`는 API URL이 아니라 LangSmith 배포 대시보드 URL을 출력합니다. 대시보드를 연 다음 배포 세부 정보 보기에서 **API URL**을 복사하세요. [`mda dev`](managed-agents-local-development.md)로 시작한 로컬 서버는 CLI가 출력하는 URL에서 같은 라우트를 제공합니다.

**어시스턴트 ID.** 클라이언트는 [에이전트 정의](managed-agents-agent-definition.md#parameters)의 에이전트 `name`을 전달합니다. LangSmith Managed Agents는 이 이름을 그래프 ID로도 사용합니다.

```python title="agent.py" hl_lines="4"
from managed_deepagents import define_deep_agent

agent = define_deep_agent(
    name="persistent-agent",
    model="openai:gpt-6.1-sol",
)
```

클라이언트는 `persistent-agent`라는 에이전트를 `assistantId: "persistent-agent"`로 지정합니다. 에이전트 이름을 바꾸면 클라이언트가 보내는 값도 바뀌므로, 이름을 배포의 공개 인터페이스 일부로 취급하세요.

## 웹 프런트엔드 만들기

[LangChain 프런트엔드 SDK](https://docs.langchain.com/oss/python/langchain/frontend/overview)는 React 애플리케이션을 Agent Server 배포에 연결합니다. `@langchain/react`를 설치하세요. 이 패키지의 `useStream` 훅은 메시지, 도구 호출, 인터럽트, 스레드 상태를 반응형 값으로 노출합니다.

```bash
npm install @langchain/react @langchain/core
```

프런트엔드는 웹 애플리케이션이므로, 에이전트를 Python으로 작성했든 TypeScript로 작성했든 이 예제들은 TypeScript입니다.

훅이 배포 API URL과 에이전트 이름을 가리키게 합니다.

```tsx title="Chat.tsx"
import { useStream } from "@langchain/react";
import { useState } from "react";

export function Chat() {
  const [input, setInput] = useState("");
  const stream = useStream({
    apiUrl: import.meta.env.VITE_DEPLOYMENT_API_URL,
    assistantId: "persistent-agent",
    defaultHeaders: { Authorization: `Bearer ${accessToken}` },
  });

  return (
    <main>
      {stream.messages.map((message) => (
        <p key={message.id}>{message.text}</p>
      ))}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          stream.submit({ messages: [{ type: "human", content: input }] });
          setInput("");
        }}
      >
        <input value={input} onChange={(event) => setInput(event.target.value)} />
        <button type="submit" disabled={stream.isLoading}>
          Send
        </button>
      </form>
    </main>
  );
}
```

`defaultHeaders`는 로그인한 사용자가 인증 흐름에서 얻은 Supabase 액세스 토큰을 전달합니다. 기본값인 API 키를 쓰려면 대신 `apiKey`를 전달하세요. SDK가 이를 `x-api-key`로 보냅니다. 서버에서 실행되는 코드에서만 이렇게 하세요.

다음 패턴은 LangSmith Managed Agents 배포에도 그대로 적용됩니다. [도구 호출 렌더링](https://docs.langchain.com/oss/python/langchain/frontend/tool-calling), [생성형 UI](https://docs.langchain.com/oss/python/langchain/frontend/generative-ui-overview), [휴먼 인 더 루프 승인](https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop), [큐에 넣은 제출](https://docs.langchain.com/oss/python/langchain/frontend/message-queues), [지속되는 재참여](https://docs.langchain.com/oss/python/langchain/frontend/join-rejoin)입니다.

### 인가 인터럽트 처리하기

호출자가 권한을 부여하지 않은 [사용자 소유 연결](managed-agents-connections.md)이 에이전트에 필요하면, 실행이 일시 중지되고 `stream.interrupt`가 자격 증명 게이트 페이로드를 담습니다. 브라우저 프런트엔드는 동의 링크를 렌더링하고 `stream.respond`로 재개합니다. 페이로드 형태와 실제 예제는 [인가 인터럽트 처리하기](managed-agents-connections.md#handle-the-authorization-interrupt)를 참고하세요.

## Python 프런트엔드 만들기

Streamlit, Gradio, Dash는 서버에서 렌더링하므로 LangSmith API 키가 브라우저로 나가지 않고, 기본값인 API 키가 추가 설정 없이 동작합니다. 셋 다 같은 [LangGraph SDK](https://reference.langchain.com/python/langgraph-sdk) 클라이언트를 사용하므로 아래의 연결 코드는 어느 것에나 적용됩니다.

애플리케이션 프레임워크와 함께 SDK를 설치합니다.

```bash
uv add langgraph-sdk streamlit
```

클라이언트를 만든 다음 스레드에서 실행을 스트리밍합니다.

```python
from langgraph_sdk import get_sync_client

client = get_sync_client(
    url=DEPLOYMENT_API_URL,
    api_key=LANGSMITH_API_KEY,
)

thread = client.threads.create()

for chunk in client.runs.stream(
    thread["thread_id"],
    "persistent-agent",
    input={"messages": [{"role": "user", "content": "Summarize this week's incidents."}]},
    stream_mode="messages",
):
    ...
```

세 가지 세부 사항이 이 루프의 동작을 결정합니다.

- **`api_key`**: `x-api-key` 헤더를 설정합니다. 대신 `headers={"x-api-key": ...}`를 전달하면 `ValueError: Cannot set reserved header 'x-api-key'`가 발생합니다.
- **환경 폴백**: `api_key`를 생략하면 클라이언트는 `LANGGRAPH_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 순서로 시도합니다. Supabase나 백엔드 신원에서는 `api_key=None`을 명시적으로 전달하고 토큰을 `headers`에 넣으세요. 그렇지 않으면 남아 있던 환경 변수가 두 번째 자격 증명을 붙입니다.
- **`messages/partial`**: 증분이 아니라 지금까지의 전체 메시지를 담습니다. 덧붙이지 말고 이벤트마다 렌더링된 텍스트를 교체하세요. 그렇지 않으면 출력이 반복됩니다.

### Streamlit 채팅으로 스트리밍하기

이 애플리케이션은 브라우저 세션마다 스레드 하나를 유지하고 이벤트가 도착할 때마다 어시스턴트 말풍선을 다시 씁니다.

```python title="app.py" hl_lines="52"
import os

import streamlit as st
from langgraph_sdk import get_sync_client

ASSISTANT_ID = "persistent-agent"

@st.cache_resource
def get_agent_client():
    return get_sync_client(
        url=os.environ["DEPLOYMENT_API_URL"],
        api_key=os.environ["LANGSMITH_API_KEY"],
    )

def text_of(message):
    return "".join(
        block.get("text", "")
        for block in message.get("content", [])
        if block.get("type") == "text"
    )

client = get_agent_client()

if "thread_id" not in st.session_state:
    st.session_state.thread_id = client.threads.create()["thread_id"]
    st.session_state.history = []

for role, text in st.session_state.history:
    st.chat_message(role).markdown(text)

if prompt := st.chat_input("Message the agent"):
    st.session_state.history.append(("user", prompt))
    st.chat_message("user").markdown(prompt)

    with st.chat_message("assistant"):
        placeholder = st.empty()
        answer = ""
        for chunk in client.runs.stream(
            st.session_state.thread_id,
            ASSISTANT_ID,
            input={"messages": [{"role": "user", "content": prompt}]},
            stream_mode="messages",
        ):
            if chunk.event != "messages/partial":
                continue
            for message in chunk.data:
                if message.get("type") == "ai":
                    answer = text_of(message)
                    placeholder.markdown(answer)

    st.session_state.history.append(("assistant", answer))
```

강조된 줄은 이벤트마다 말풍선 내용을 교체합니다. 각 이벤트가 메시지를 처음부터 반복하므로, 여기서 덧붙이면 텍스트가 중복됩니다.

`text_of`는 일반 문자열이 아니라 콘텐츠 블록을 읽습니다. 에이전트 메시지는 타입이 지정된 블록의 리스트로 도착하므로, `message["content"]`가 텍스트라고 예상하는 프런트엔드는 아무것도 렌더링하지 않습니다. 웹 SDK는 각 이벤트를 `text` 접근자를 노출하는 메시지 객체로 역직렬화하므로, 위의 React 예제는 `message.text`를 읽습니다. LangGraph SDK는 일반 딕셔너리를 내놓으므로 Python 프런트엔드는 텍스트를 직접 추출합니다.

Gradio와 Dash는 같은 클라이언트와 같은 루프를 사용합니다. Streamlit 자리표시자를 각자의 스트리밍 기본 요소로 바꾸세요. `gr.ChatInterface`에는 제너레이터 함수를, Dash에는 `dcc.Interval` 콜백을 사용합니다.

## 함께 보기

- [신원](managed-agents-identity.md): 호출자가 배포에 인증하는 방법을 구성합니다.
- [프런트엔드 개요](https://docs.langchain.com/oss/python/langchain/frontend/overview): 메시지 렌더링, 도구 호출, 인터럽트, 생성형 UI 패턴.
- [연결](managed-agents-connections.md): UI에서 자격 증명 인가 인터럽트를 처리합니다.
- [MCP 엔드포인트](managed-agents-mcp-endpoint.md): API를 호출하는 대신 에이전트를 MCP 클라이언트에 노출합니다.
- [채널](managed-agents-channels.md): Slack이나 자체 HTTP 서비스에서 에이전트에 접근합니다.
