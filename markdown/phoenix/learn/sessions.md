<!-- 원문: https://arize.com/docs/phoenix/learn/sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션으로 대화 따라가기

Phoenix 세션을 사용해 대화의 트레이스를 함께 검토하고 후속 답변을 확인합니다.

Phoenix의 **세션**은 하나의 대화에서 나온 트레이스를 묶어 함께 검토할 수 있게 합니다. 쇼핑 도우미 에이전트인 [Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone)로 연습하며 후속 답변이 이전 메시지와 일치하는지 확인합니다.

[다이어그램: 공유된 세션 ID가 한 대화의 트레이스를 묶습니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/conversation-session.html?theme=light&layout=wide&v=1faeb1fb72ebf058)

## 시작하기 전에

[에이전트 스팬 추가하기](add-context-to-traces.md)의 브라우저 앱을 이어서 사용하세요. Phoenix를 계속 실행하고 같은 `no-observability/langchain-py` 폴더에서 작업하세요.

스크린샷은 대화의 한 예를 보여 줍니다. 상품과 답변은 다를 수 있습니다.

## 1단계: 같은 대화의 요청 연결하기

Wonder Toys가 대화 ID를 자동으로 만들어 각 메시지와 함께 보내게 합니다. ID를 직접 고르거나 Phoenix에 붙여 넣을 필요가 없습니다.

- **첫 메시지:** 앱이 채팅의 ID를 만듭니다.
- **후속 메시지:** Phoenix가 트레이스를 함께 묶도록 그 ID를 다시 사용합니다.
- **새 채팅:** 다음 대화를 위해 새 ID를 만듭니다.

`backend/agent.py`에서 [`using_session`](../tracing/how-to-tracing/setup-tracing/setup-sessions.md#step-2-attach-the-session-id-to-each-turn)이 앞서 추가한 에이전트 스팬을 감쌉니다.

```python title="Key change in backend/agent.py" hl_lines="1"
with using_session(session_id), _tracer.start_as_current_span(
    "Wonder Toys", openinference_span_kind="agent"
) as root_span:
    root_span.set_input(question)
    # The existing streaming code continues here.
```

앱은 현재 채팅의 `session_id`를 제공합니다. `using_session`은 이 값을 스팬에 `session.id`로 기록합니다. 채팅을 이 함수에 연결하려면 아래 설정 방법 중 하나를 선택하세요.

=== "Add the code yourself"

    [계측된 Wonder Toys 앱](https://github.com/Arize-ai/project-rosetta-stone/tree/main/phoenix/langchain-py)도 같은 패턴을 사용합니다. 아래의 설정을 펼쳐 파일 4개를 모두 변경하세요.

    ??? note "Wonder Toys에서 세션 추적 설정하기"

        **채팅에서 ID를 만듭니다.** [`src/components/Chat.tsx`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/src/components/Chat.tsx)에서 `fetchResponse`를 찾으세요. `try` 블록 안의 `fetch` 앞에 다음 줄을 추가하세요.

        ```typescript
        const sessionId = sessionStorage.getItem("chat-session-id") ?? crypto.randomUUID();
        sessionStorage.setItem("chat-session-id", sessionId);
        ```

        이 코드는 첫 요청에서 ID를 만들고 후속 요청에서 다시 사용합니다. 그 fetch 호출의 기존 `headers` 줄을 다음으로 바꾸세요.

        ```typescript
        headers: { "Content-Type": "application/json", "x-session-id": sessionId },
        ```

        같은 파일에서 Wonder Toys 로고의 `onClick` 핸들러를 찾으세요. 새 채팅이 새 ID를 갖도록 `sessionStorage.removeItem("chat-messages")` 뒤에 다음을 추가하세요.

        ```typescript
        sessionStorage.removeItem("chat-session-id");
        ```

        **ID를 Python에 전달합니다.** 웹 앱은 메시지를 Python 백엔드로 전달합니다. ID도 전달해야 합니다. [`src/app/api/chat/route.ts`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/src/app/api/chat/route.ts)에서 `const { messages } = await req.json()` 뒤에 다음을 추가하세요.

        ```typescript
        const sessionId = req.headers.get("x-session-id") || crypto.randomUUID();
        ```

        기존 백엔드 fetch 호출의 `headers` 객체에 다음 필드를 추가하세요.

        ```typescript
        "X-Session-ID": sessionId,
        ```

        [`backend/main.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/backend/main.py)에서 기존 임포트와 함께 다음 임포트를 추가하세요.

        ```python
        from uuid import uuid4
        ```

        `chat`에서 기존 `user_id` 줄 뒤에 ID를 읽으세요. 대체 코드는 Python으로 직접 보낸 요청을 위해 ID를 만듭니다.

        ```python
        session_id = request.headers.get("x-session-id") or str(uuid4())
        ```

        그 함수의 `StreamingResponse`에서 ID를 전달하도록 에이전트 호출을 수정하세요.

        ```python
        stream_agent(messages, user_id, session_id=session_id),
        ```

        **ID를 스팬에 붙입니다.** `backend/agent.py`에 다음 임포트를 추가하세요.

        ```python
        from uuid import uuid4
        from phoenix.otel import using_session
        ```

        ID를 받도록 `stream_agent` 시그니처를 수정하세요.

        ```python
        async def stream_agent(
            messages: list[dict], user_id: str, session_id: str | None = None
        ) -> AsyncIterator[str]:
        ```

        함수의 시작 부분에 다음을 추가하세요. 웹 앱 밖에서 하는 호출도 지원합니다.

        ```python
        session_id = session_id or str(uuid4())
        ```

        기존 `with` 블록의 여는 부분을 다음 코드로 바꾸세요. 본문은 같은 들여쓰기를 유지하세요.

        ```python
        with using_session(session_id), _tracer.start_as_current_span(
            "Wonder Toys", openinference_span_kind="agent"
        ) as root_span:
        ```

        `agent.astream_events` 안에서 기존 `config` 인수를 다음으로 바꾸세요.

        ```python
        config={"recursion_limit": 25, "metadata": {"session_id": session_id}},
        ```

        `using_session`은 에이전트 스팬과 그 호출에 태그를 붙입니다. LangChain 메타데이터도 워크플로를 통해 ID를 전달합니다. [세션 설정하기](../tracing/how-to-tracing/setup-tracing/setup-sessions.md#step-2-attach-the-session-id-to-each-turn)를 참고하세요.

=== "Use a coding assistant"

    [Phoenix 추적 스킬](../integrations/developer-tools/skills.md)이 설치된 도우미를 사용하세요. 앱 폴더를 열고 다음을 붙여 넣으세요.

    ```text
    Add conversation tracking to the Wonder Toys app using the Phoenix tracing skill.
    Inspect how this app starts a conversation, sends messages to the backend, and records traces. Find where the conversation ID should be created and passed through. Show the proposed changes before editing.

    - Store a conversation ID in browser sessionStorage as chat-session-id.
    - Reuse it for follow-ups and reset it when the Wonder Toys logo starts a new chat.
    - Send it as x-session-id through the web app to the Python backend.
    - In the web route, Python chat endpoint, and stream_agent, preserve a supplied session ID. Generate a UUID only when the ID is missing or empty.
    - Pass it to stream_agent. Use using_session around the existing Wonder Toys span and include session_id in the LangChain metadata.
    - Reuse the existing tracer provider and preserve the agent's streaming behavior.
    - Verify that follow-ups share a session and a new chat starts a different session.
    ```

변경 사항을 불러오도록 앱을 다시 시작하세요.

```bash
UV_PYTHON=3.11 npm run dev
```

## 2단계: 대화를 시작하고 후속 질문하기

터미널에 표시된 **Local** 주소로 브라우저에서 앱을 여세요. Wonder Toys 로고를 선택해 새 채팅을 시작한 다음, 원래 요청을 다시 보내세요.

```text
Find dinosaur toys for a 6-year-old under $25. Recommend at most 3 options.
```

이 요청으로 세션이 시작됩니다. 이전 트레이스에 세션 ID가 소급해서 생기지는 않습니다.

상품을 추천받았다면 같은 채팅에서 다음 후속 질문을 보내세요.

```text
Tell me more about the cheapest one you recommended. What is its product ID and age range?
```

답변을 기다린 다음, 이름을 말하지 않고 같은 장난감에 대해 질문하세요.

```text
Would that same toy suit a 2-year-old? Use its listed age range.
```

첫 답변이 상품을 추천하지 않았다면 대신 "What age and budget did I ask you to use?"라고 물어보세요. 이 실습의 나머지 부분에서는 그 답변을 원래 요청과 비교하세요.

## 3단계: Phoenix에서 세션 열기

**턴**은 쇼핑객의 메시지 하나와 에이전트의 답변입니다. Wonder Toys는 각 턴을 트레이스로 기록하고 같은 세션에 묶습니다.

대화를 열려면 다음과 같이 하세요.

- Phoenix에서 **wonder-toys → Sessions**를 여세요.
- **first input** 열에서 쇼핑객의 요청을 찾으세요.
- 그 행의 **session id**를 선택하세요.

![Sessions 탭과 세션 ID가 테두리로 표시되어 있고 first input 열에 공룡 장난감 요청이 있는 Phoenix 프로젝트](../../../phoenix/img/assets_images_phoenix-docs-images_learn_wonder-toys-session-list-2026-12.webp)

*대화의 세션 ID가 테두리로 표시된 Sessions 탭.*

**Turns**에서 왼쪽의 각 요청을 선택해 오른쪽에서 메시지와 답변을 읽으세요. 원래 요청과 후속 질문이 함께 나타나는지 확인하세요.

## 4단계: 후속 답변 비교하기

장난감 질문에 대해 다음 사항을 확인하며 답변을 순서대로 읽으세요.

- **상품:** 첫 번째 후속 답변이 가장 저렴한 추천 상품을 찾았나요?
- **연령 범위:** 다음 답변이 같은 장난감을 가리키고 앞서 제시한 연령 범위를 사용했나요?

아래 예에서 마지막 답변은 여전히 Insect & Bug Collection을 언급하며, 3~8세라는 연령 범위에 2세는 포함되지 않는다고 설명합니다.

![왼쪽에 세 개의 턴이 나열되어 있고 오른쪽에 Insect and Bug Collection에 대한 마지막 후속 질문과 답변이 있는 Phoenix 세션](../../../phoenix/img/assets_images_phoenix-docs-images_learn_wonder-toys-session-turns-2026-12.webp)

*턴 03은 턴 02에서 이야기한 장난감에 대한 후속 질문에 답합니다.*

대화를 보면 답변들이 서로 일치하는지 알 수 있습니다. 다음으로 모델이 실제로 어떤 이전 메시지를 받았는지 확인하세요.

## 5단계: 모델의 대화 기록 확인하기

마지막 후속 질문과 함께 전송된 메시지를 살펴보려면 다음과 같이 하세요.

- 마지막 턴 옆의 **Trace**를 선택하세요.
- 첫 번째 `ChatAnthropic` 모델 호출을 선택하세요.
- **Info → Input**에서 후속 질문이 가리키는 이전 메시지를 펼치세요.

![ChatAnthropic이 선택되어 있고 Input 섹션에 Insect and Bug Collection과 3~8세 연령 범위를 언급한 이전 도우미 답변이 표시된 Phoenix 세션 트레이스](../../../phoenix/img/assets_images_phoenix-docs-images_learn_wonder-toys-session-history-2026-12.webp)

*장난감의 연령 범위를 포함한 이전 도우미 답변이 모델의 입력에 나타납니다.*

메시지 기록을 사용해 무슨 일이 있었는지 설명하세요.

- **메시지가 없음:** 모델이 대화의 그 이전 부분을 받지 못했습니다.
- **메시지가 있음:** 후속 답변이 그 메시지와 일치하는지 확인하세요.

Wonder Toys가 이 기록을 제공하고, 세션 ID는 Phoenix에서 트레이스를 묶습니다.

이 예에서는 다음과 같습니다.

> 모델은 3~8세용 Insect & Bug Collection을 언급한 이전 답변을 받았습니다. 그런 다음 같은 장난감을 가리키며 2세 아이에게는 적합하지 않다고 답했습니다.

자신의 트레이스를 사용해 후속 답변이 모델 입력의 이전 메시지와 일치했는지 설명해 보세요.

??? note "세션 ID와 사용자 ID"

    `session.id`는 하나의 대화를 식별하고 `user.id`는 사람을 식별합니다. 같은 쇼핑객이 새 채팅을 시작하면 새 세션 ID를 부여하고 사용자 ID는 그대로 유지하세요. 둘 다 자신의 앱에 추가하려면 [세션 설정하기](../tracing/how-to-tracing/setup-tracing/setup-sessions.md)를 참고하세요.

## 다음

이제 개별 요청과 대화를 살펴볼 수 있으니, [트레이스와 피드백을 검토](find-failures.md)해 여러 실행에서 반복되는 문제를 찾으세요.
