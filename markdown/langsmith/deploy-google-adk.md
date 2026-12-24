<!-- 원문: https://docs.langchain.com/langsmith/deploy-google-adk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Google ADK 에이전트 배포하기

deployments-wrap-sdk 패키지로 Google Agent Development Kit(ADK) 에이전트를 LangSmith Agent Server에 배포합니다.

이 가이드는 [`deployments-wrap-sdk`](https://pypi.org/project/deployments-wrap-sdk/) 패키지를 사용해 [Google Agent Development Kit(ADK)](https://github.com/google/adk-python) 에이전트를 [LangSmith Agent Server](agent-server.md)에 배포하는 방법을 보여 줍니다.

`deployments-wrap-sdk`는 구성된 ADK `Runner`를 LangGraph 호환 그래프로 바꾸는 얇은 래퍼를 제공하므로, [Functional API](https://docs.langchain.com/oss/python/langgraph/functional-api) 연결 코드를 직접 작성하지 않고도 ADK 에이전트를 배포할 수 있습니다. 래퍼는 다음을 수행합니다.

- ADK 세션을 Agent Server의 [체크포인트 영속성](agent-server.md#persistence)에 연결하므로 세션 상태가 재시작 후에도 유지되고 실행 간에 이어집니다.
- ADK 토큰 이벤트를 LangGraph의 스트리밍 파이프라인으로 전달하므로 부분 토큰이 [`stream_mode="messages"`](streaming.md)와 [LangSmith Studio](studio.md)에 나타납니다.
- `LANGSMITH_TRACING`이 설정되어 있으면 ADK에 대한 [LangSmith 추적](trace-with-google-adk.md)을 자동으로 활성화합니다.

## 사전 준비 사항

- Python 3.11 이상
- 로컬 개발과 배포를 위한 [LangGraph CLI](cli.md)
- LangSmith API 키. [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요.
- Gemini 모델을 사용한다면 Google AI API 키. [Google AI Studio](https://aistudio.google.com/api-keys)를 참고하세요.

## 설치

`google-adk` 추가 옵션과 함께 패키지를 설치합니다. 이 옵션은 `google-adk`와 래퍼에 필요한 다른 의존성을 가져옵니다.

```bash
pip install "deployments-wrap-sdk[google-adk]"
```

!!! note

    PyPI 배포 이름은 `deployments-wrap-sdk`이지만 Python 임포트 경로는 `saf_sdk`입니다. 둘 다 같은 패키지를 가리킵니다.

## 빠른 시작

이 최소 예제는 입력을 그대로 응답으로 반환하는 에이전트를 만들며 모델 API 키가 필요하지 않습니다. 에이전트가 LLM 호출을 건너뛰므로 실제 모델을 연결하기 전에 배포가 올바르게 동작하는지 확인할 수 있습니다.

`agent.py`를 만듭니다.

```python title="agent.py"
from google.adk.agents import Agent
from google.adk.models.llm_response import LlmResponse
from google.adk.runners import Runner
from google.genai.types import Content, Part
from saf_sdk.adk import LangsmithSessionService, wrap

def echo_callback(callback_context, llm_request):
    """Return the user's message instead of calling a real model."""
    user_text = ""
    if callback_context.user_content and callback_context.user_content.parts:
        for part in callback_context.user_content.parts:
            if part.text:
                user_text += part.text
    return LlmResponse(
        content=Content(role="model", parts=[Part(text=f"echo: {user_text}")])
    )

agent = wrap(
    Runner(
        agent=Agent(
            name="echo_agent",
            model="gemini-4-hydrogen",
            instruction="Echo the user message.",
            before_model_callback=echo_callback,
        ),
        app_name="adk_echo",
        session_service=LangsmithSessionService(),
    )
)
```

두 가지가 꼭 필요합니다.

1. 러너의 `session_service`로 **`LangsmithSessionService()`를 전달합니다**. 빠뜨리면 `wrap()`에서 `TypeError`가 발생합니다. Agent Server가 체크포인터를 통해 ADK 세션 상태를 로드하고 저장하려면 이 훅이 필요합니다.
2. 모듈 수준 변수로 **래핑된 `agent`를 내보냅니다**. Agent Server는 그래프를 제공할 때 이 심벌을 임포트합니다.

실제 에이전트에서는 `before_model_callback`을 빼고 모델을 직접 구성하세요. 예를 들어 `GOOGLE_API_KEY`를 설정하고 `model="gemini-4-hydrogen"`으로 Gemini를 사용하거나, ADK의 LiteLLM 어댑터(`google.adk.models.lite_llm.LiteLlm`, `google-adk[extensions]`로 제공)를 통해 Claude나 OpenAI를 사용합니다.

## 기능과 제한 사항

`wrap()`은 ADK 런타임의 정해진 일부를 Agent Server에 연결합니다. 일부 ADK 기능은 그대로 전달되고 일부는 의도적으로 지원하지 않으므로, 기존 ADK 에이전트를 옮기기 전에 아래 경계를 검토하세요.

### 지원됨

- **에이전트 기본 요소**: `sub_agents` 매개변수를 통한 중첩된 하위 에이전트 위임을 포함해 `Agent`, `SequentialAgent`, `ParallelAgent`.
- **도구**: Python 함수 도구와 `LongRunningFunctionTool`.
- **모델**: Gemini 모델을 직접 사용하고, ADK의 LiteLLM 어댑터(`google.adk.models.lite_llm.LiteLlm`, `google-adk[extensions]`로 제공)가 지원하는 모든 모델을 사용합니다. 배포에 제공자의 API 키를 설정하세요.
- **토큰 스트리밍**: ADK 부분 이벤트가 LangGraph의 비동기 콜백 관리자를 통해 전달되므로, `stream_mode="messages"`를 사용하는 클라이언트와 Studio 채팅 보기에 토큰 청크가 도달합니다.
- **구조화된 출력**: `output_schema`와 `output_key`로 구성한 에이전트는 `messages`에 더해 타입이 지정된 값을 그래프의 응답에 노출합니다.
- **세션 영속성**: `LangsmithSessionService`는 ADK 세션 상태를 배포의 체크포인트 저장소에 저장합니다. 상태는 재시작 후에도 유지되며 같은 스레드의 다음 턴마다 로드됩니다.
- **추적**: `LANGSMITH_TRACING=true`이면 래퍼가 `configure_google_adk()`를 자동으로 호출합니다([추적 활성화하기](#enable-tracing) 참고).
- **인증**: Agent Server [인증](auth.md)이 활성화되어 있으면 인증된 사용자 ID가 ADK의 `user_id`가 됩니다. 그렇지 않으면 사용자 ID는 `"anonymous"`입니다.

### 지원되지 않음

- **멀티모달 입력**: 래퍼는 `messages[-1].content`만 하나의 텍스트 파트로 전달합니다. 들어오는 이미지, 파일, 오디오, 인라인 바이너리 블록은 ADK 러너에 전달되지 않습니다.
- **턴당 여러 개의 새 메시지**: `messages`의 마지막 항목만 새 사용자 메시지로 취급합니다. 대화 기록은 LangGraph 메시지 목록이 아니라 ADK 세션 상태에서 재구성됩니다.
- **양방향 / 라이브 스트리밍**: 래퍼는 `RunConfig(streaming_mode=StreamingMode.SSE)`를 하드코딩합니다. ADK의 `Runner.run_live()`와 오디오나 음성 에이전트에 쓰는 양방향 스트리밍 모드는 호출되지 않으므로, 라이브 오디오 에이전트와 음성 에이전트는 `wrap()`으로 배포할 수 없습니다.
- **텍스트가 아닌 출력 파트**: ADK 이벤트에서 `part.text` 값만 수집합니다. 에이전트가 만든 인라인 이미지, 오디오, 파일은 그래프의 `messages` 출력에 나타나지 않습니다.
- **메시지로서의 중간 이벤트**: 응답은 이어 붙인 텍스트를 담은 하나의 `AIMessage`로 내보내집니다. 도구 호출, 도구 결과, 중간 하위 에이전트 턴은 그래프의 `messages` 필드에 별도 항목으로 노출되지 않습니다. 대신 [LangSmith 트레이스](observability.md)에서 살펴보세요.
- **다른 ADK 세션 서비스**: `runner.session_service`는 `LangsmithSessionService`여야 합니다. 세션 상태는 LangGraph 체크포인트에 보관되므로 ADK의 `InMemorySessionService`, `DatabaseSessionService`, `VertexAiSessionService`는 `TypeError`와 함께 거부됩니다.
- **네이티브 LangGraph 인터럽트**: 래퍼는 LangGraph의 `interrupt`나 `Command(resume=...)` 메커니즘을 노출하지 않습니다. `LongRunningFunctionTool`로 만든 휴먼 인 더 루프 흐름은 ADK 자체 패턴을 따릅니다. 도구가 `pending_approval` 같은 상태를 반환하고, 에이전트가 응답하고, 후속 턴에서 대기 중인 호출을 해결합니다.

## 프로젝트 구조

배포할 수 있는 프로젝트에는 세 개의 파일이 필요합니다.

```
my-adk-agent/
├── agent.py              # exports the wrapped agent
├── langgraph.json        # Agent Server config
└── pyproject.toml        # Python dependencies
```

[`langgraph.json`](application-structure.md#configuration-file-concepts)은 Agent Server가 내보낸 심벌을 가리키게 합니다.

```json title="langgraph.json"
{
  "$schema": "https://langgra.ph/schema.json",
  "dependencies": ["."],
  "graphs": {
    "adk_echo": "./agent.py:agent"
  },
  "env": ".env"
}
```

`pyproject.toml`은 의존성을 선언합니다.

```toml title="pyproject.toml"
[project]
name = "my-adk-agent"
version = "0.0.1"
requires-python = ">=3.11"
dependencies = [
    "deployments-wrap-sdk[google-adk]>=0.0.1",
]
```

## 의존성 설치하기

```bash
pip install -e .
```

## 로컬에서 실행하기

`langgraph dev`는 `langgraph.json`에 설정된 `.env` 파일을 로드하지만, 로컬 실행은 배포와 달리 에이전트 환경에 바인딩되지 않습니다. 로컬 트레이스가 에이전트의 Local 환경으로 가도록 셸에서 [에이전트 주소 지정](log-traces-to-agent.md) 변수를 내보내세요. `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`는 `.env`에 넣지 마세요. `langgraph deploy`가 그 파일을 업로드하며, 이 변수들은 배포의 에이전트 환경과 [충돌](log-traces-to-agent.md#remove-conflicting-destination-settings)하기 때문입니다.

```bash
export LANGSMITH_AGENT_ID=<your-agent-id>
export LANGSMITH_AGENT_ENVIRONMENT=local
```

에이전트 변수가 없으면 로컬 트레이스는 에이전트에 도달하지 않습니다.

[LangGraph CLI](cli.md)로 로컬 Agent Server를 시작합니다.

```bash
langgraph dev
```

이 명령은 `http://127.0.0.1:2024`에서 에이전트를 제공하고, 에이전트와 채팅할 수 있도록 [LangSmith Studio](studio.md)를 엽니다. `curl`로 요청을 직접 보냅니다.

```bash
# Create a thread
THREAD=$(curl -s -X POST http://127.0.0.1:2024/threads \
  -H "Content-Type: application/json" -d '{}' | python -c "import sys, json; print(json.load(sys.stdin)['thread_id'])")

# Run the agent and wait for the final response
curl -s -X POST "http://127.0.0.1:2024/threads/$THREAD/runs/wait" \
  -H "Content-Type: application/json" \
  -d '{
    "assistant_id": "adk_echo",
    "input": {"messages": [{"type": "human", "content": "Hello"}]}
  }'
```

## LangSmith에 배포하기

에이전트가 로컬에서 실행되면 `langgraph deploy`로 LangSmith에 배포합니다.

```bash
langgraph deploy --name my-adk-agent
```

환경 구성, 배포 유형, 리비전 관리는 [클라우드에 배포하기](deploy-to-cloud.md)를 참고하세요. 셀프 호스팅 설정은 [셀프 호스팅 배포](self-hosted.md)를 참고하세요.

## 추적 활성화하기

LangSmith 추적이 활성화되어 있으면 `wrap()`이 `langsmith.integrations.google_adk.configure_google_adk()`를 자동으로 호출하므로, 배포에 환경 변수만 설정하면 됩니다.

```bash title=".env"
LANGSMITH_API_KEY=your-langsmith-api-key
LANGSMITH_TRACING=true
GOOGLE_API_KEY=your-google-api-key
```

LangSmith는 모든 배포를 [바인딩된 에이전트 환경](deploy-to-agent-environment.md)으로 추적하므로 추적 대상을 직접 설정하지 않습니다.

[트레이스](observability.md)는 [LangSmith UI](https://smith.langchain.com)에서 에이전트 호출, 도구 호출, LLM 상호 작용을 보여 줍니다. 기반이 되는 추적 통합에 대한 자세한 내용은 [Google ADK 애플리케이션 추적하기](trace-with-google-adk.md)를 참고하세요.

## API 레퍼런스

### `wrap(runner)`

구성된 `google.adk.runners.Runner`를 래핑하고, 모듈에서 내보내 Agent Server가 제공할 수 있는 LangGraph `Pregel` 그래프를 반환합니다.

| 인수 | 타입 | 설명 |
|---|---|---|
| `runner` | `google.adk.runners.Runner` | 구성된 ADK Runner입니다. `session_service`는 **반드시** `LangsmithSessionService`여야 합니다. |

**반환값:** 이름이 `runner.app_name`인 `Pregel` 그래프.

**예외:** `runner.session_service`가 `LangsmithSessionService`가 아니면 `TypeError`.

`runner.agent`가 `output_key`를 정의하면 `messages`에 더해 그 키의 값도 그래프의 출력에 노출됩니다. ADK 구조화된 출력 에이전트(`output_schema=...`, `output_key=...`)가 Studio와 `/runs/wait` 응답에서 동작하는 것은 이 덕분입니다.

### `LangsmithSessionService`

Agent Server의 체크포인트 저장소를 기반으로 한 `google.adk.sessions.BaseSessionService` 구현입니다. 래퍼가 세션 수명 주기를 자동으로 관리합니다. 스레드의 첫 턴에서 세션을 만들고, 이후 턴에서 체크포인트로부터 로드하고, 실행이 끝나면 업데이트된 세션을 다시 씁니다.

`Runner`마다 새 인스턴스를 사용하세요.

```python
session_service = LangsmithSessionService()
```

메서드를 직접 호출할 필요는 없습니다. `wrap()`이 ADK의 일반적인 세션 수명 주기를 통해 메서드를 호출합니다.

### `ADKInput`

래핑된 에이전트의 기본 입력 스키마입니다.

| 필드 | 타입 | 설명 |
|---|---|---|
| `messages` | `list[AnyMessage]` | (필수) 대화 메시지입니다. 래퍼는 `messages[-1].content`를 새 사용자 메시지로 ADK 러너에 보냅니다. |
| `state_delta` | `dict[str, Any] \| None` | (선택 사항) 이 턴에서 ADK 세션 상태를 변경하도록 `runner.run_async(state_delta=...)`에 그대로 전달됩니다. |

### `ADKOutput`

래핑된 에이전트의 기본 출력 스키마입니다.

| 필드 | 타입 | 설명 |
|---|---|---|
| `messages` | `list[AnyMessage]` | 에이전트의 응답 메시지로, LangGraph의 `add_messages` 리듀서를 통해 스레드에 추가됩니다. |

`messages`를 일반 `dict`가 아니라 타입이 지정된 필드로 노출하기 때문에 Studio가 그래프를 채팅 호환으로 감지하고 채팅 모드 전환을 활성화할 수 있습니다.

## 작동 방식

실행이 도착하면 다음과 같이 진행됩니다.

1. 래핑된 그래프가 실행 구성에서 `thread_id`를 읽어 ADK `session_id`로 사용합니다. [인증](auth.md)이 활성화되어 있으면 인증된 사용자의 ID가 ADK `user_id`가 되고, 그렇지 않으면 사용자 ID는 `"anonymous"`입니다.
2. 래퍼가 LangGraph 체크포인트에서 이전 세션(있는 경우)을 `LangsmithSessionService`로 로드한 다음 러너에 최신 메시지를 처리하도록 요청합니다.
3. 러너가 ADK 이벤트를 내보냅니다. 래퍼는 부분 토큰 이벤트를 LangGraph의 비동기 콜백 관리자를 통해 전달해 `stream_mode="messages"`로 스트리밍되게 하고, 응답 메시지에 쓸 최종 텍스트를 수집합니다.
4. 실행이 끝나면 래퍼가 ADK 세션을 직렬화해 `entrypoint.final(save=...)`로 체크포인트에 저장합니다. 같은 스레드의 다음 실행은 그 상태에서 이어집니다.

따라서 ADK 자체의 세션과 상태 의미 체계는 처음부터 끝까지 유지되면서, 배포는 내구성 있는 실행, 스트리밍, 다중 스레드 영속성, 추적이라는 표준 Agent Server 기능을 얻습니다.
