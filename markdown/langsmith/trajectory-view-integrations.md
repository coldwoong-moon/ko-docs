<!-- 원문: https://docs.langchain.com/langsmith/trajectory-view-integrations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Trajectory 보기 통합

LangSmith Trajectory 보기에 렌더링되는 프레임워크와 SDK, 그리고 각각이 설정하는 메타데이터입니다.

[Trajectory 보기](view-traces.md#trajectory-view)는 [스레드](observability-concepts.md#threads)의 [트레이스](observability-concepts.md#traces)를 사용자 프롬프트, 모델 응답, 도구 호출, 도구 결과가 순서대로 이어지는 [궤적](observability-concepts.md#trajectories)으로 렌더링합니다. Trajectory 보기가 궤적을 렌더링하려면 두 가지 실행 메타데이터가 필요합니다.

- **스레드 그룹화**: 각 실행의 `thread_id`는 일련의 실행이 같은 대화에 속한다는 것을 LangSmith에 알려 줍니다.
- **실행 분류**: 턴의 최상위 실행에 있는 `ls_agent_type: "root"`는 그 실행을 주 대화의 일부로 표시합니다. 서브에이전트로 표시된 실행은 스레드에서 서브에이전트 동작으로 나타나고, 미들웨어나 압축(compaction)으로 표시된 실행은 현재 걸러집니다.

대부분의 LangSmith 통합에서는 둘 다 자동으로 설정됩니다. 메타데이터를 직접 설정해야 하는 경우를 위해, 다음 예제에서는 [체이닝 모드의 OpenAI Responses API](#openai-responses-api-with-chaining)와 사용자 지정 미들웨어나 가드레일에 태그를 붙이는 방법을 다룹니다.

## 지원되는 통합

다음 통합은 `thread_id`와 `ls_agent_type`을 모두 자동으로 설정합니다.

- [Claude Code](trace-claude-code.md)
- [Claude Agent SDK](trace-claude-agent-sdk.md)
- [OpenAI Codex](https://docs.langchain.com/langsmith/trace-with-codex)
- [Cursor](https://docs.langchain.com/langsmith/trace-with-cursor)
- [Pi](https://docs.langchain.com/langsmith/trace-with-pi)
- [OpenCode](https://docs.langchain.com/langsmith/trace-with-opencode)
- [GitHub Copilot](https://docs.langchain.com/langsmith/trace-with-vscode-copilot)
- [Deep Agents](trace-deep-agents.md)
- [LangChain](trace-with-langchain.md)
- [LangGraph](trace-with-langgraph.md)
- OpenAI Chat Completions(`wrap_openai`)
- OpenAI Responses API, 단일 호출(`wrap_openai`)

**체이닝 모드의 OpenAI Responses API**(`previous_response_id`)는 `ls_agent_type`을 자동으로 설정하지만 `thread_id`는 직접 설정해야 합니다. 자세한 내용은 [체이닝을 사용하는 OpenAI Responses API](#openai-responses-api-with-chaining) 예제를 참고하세요.

전체 `ls_agent_type` 스키마와 공식 통합이 루트가 아닌 실행에 설정하는 다른 값(`subagent`, `middleware`, `compaction`)은 [코딩 에이전트 메타데이터 계약](coding-agent-metadata-contract.md)을 참고하세요. 기반이 되는 스레드 그룹화 메커니즘은 [스레드 설정하기](threads.md)를 참고하세요.

## 체이닝을 사용하는 OpenAI Responses API

`previous_response_id`를 전달해 OpenAI Responses API 호출을 연결하면 OpenAI가 서버 측에 대화 상태를 저장하므로, LangSmith 래퍼에는 호출을 스레드로 그룹화할 자연스러운 키가 없습니다. 호출마다 또는 래퍼를 초기화할 때 `thread_id`를 직접 설정하세요.

!!! note

    `thread_id`에는 [UUID v7](https://datatracker.ietf.org/doc/html/rfc9562)을 사용하세요. LangSmith SDK는 `uuid7` 도우미를 내보내며, UUID v7은 생성 시각 순으로 정렬되므로 목록 보기에서 스레드의 순서가 유지됩니다.

### 호출별 메타데이터

호출마다 `thread_id`를 설정합니다. 감싼 클라이언트 하나가 여러 스레드를 처리할 때 사용하세요(예: 프로세스당 클라이언트 하나, 동시 대화 여러 개).

=== "Python"

    ```python
    import openai
    from langsmith import uuid7
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(openai.Client())
    thread_id = str(uuid7())

    res1 = client.responses.create(
        model="gpt-5.6",
        input="What is the capital of France?",
        store=True,
        langsmith_extra={"metadata": {"thread_id": thread_id}},
    )

    res2 = client.responses.create(
        model="gpt-5.6",
        input="And its population?",
        previous_response_id=resp1.id,
        store=True,
        langsmith_extra={"metadata": {"thread_id": thread_id}},
    )
    ```

### 초기화 시점 메타데이터

클라이언트를 감쌀 때 `thread_id`를 한 번 설정합니다. 이 래퍼를 통한 모든 호출에 같은 스레드가 태그됩니다. 감싼 클라이언트가 수명 동안 정확히 하나의 스레드만 처리할 때 사용하세요(예: 대화별 워커).

=== "Python"

    ```python
    import openai
    from langsmith import uuid7
    from langsmith.wrappers import wrap_openai

    thread_id = str(uuid7())

    client = wrap_openai(
        openai.Client(),
        tracing_extra={"metadata": {"thread_id": thread_id}},
    )

    res1 = client.responses.create(
        model="gpt-5.6",
        input="What is the capital of France?",
        store=True,
    )

    res2 = client.responses.create(
        model="gpt-5.6",
        input="And its population?",
        previous_response_id=resp1.id,
        store=True,
    )
    ```

## 사용자 지정 미들웨어나 가드레일 숨기기

LLM이나 도구 호출 주위에 가드레일, 정책 검사, 미들웨어 함수를 직접 작성한다면 `@traceable`로 감싸고 메타데이터에 `ls_agent_type: "middleware"`를 설정하세요. Trajectory 보기는 이 실행을 주 대화에서 걸러 냅니다.

=== "Python"

    ```python
    from langsmith import traceable

    @traceable(
        run_type="llm",
        metadata={"ls_agent_type": "middleware"},
    )
    def entry_guardrail(prompt: str) -> dict:
        # Your guardrail logic
        return {"decision": "allow"}
    ```

## Trajectory 보기에서 실행 제외하기

실행의 메타데이터에 `LS_MESSAGE_VIEW_EXCLUDE`를 설정하면 Trajectory 보기가 그 실행을 건너뜁니다. 중요한 것은 키의 존재 여부이며, 관례적으로 `True` 값을 사용합니다. 이 필터는 어떤 추출 전략이 트레이스를 보기 전에 실행되므로, 제외된 LLM 또는 도구 실행은 감지, 메시지 추출, 도구 호출 짝짓기에 전혀 영향을 주지 않습니다.

`LS_MESSAGE_VIEW_EXCLUDE`는 `langsmith`(Python 및 JS)에서 내보내는 최상위 상수이며 값은 문자열 `"ls_message_view_exclude"`입니다. 오타를 피하려면 상수를 사용하는 것이 좋지만 문자열 리터럴도 동작합니다.

분류 호출, 임베딩 조회, 안전 필터, 라우팅/가드레일 결정처럼 대화의 턴이 아닌 LLM 하위 스팬으로, LangSmith의 다른 곳에서는 계속 보고 싶지만 대화 기록을 어지럽히고 싶지 않은 경우에 사용하세요.

=== "Python"

    **1. `@traceable` 데코레이터에서**: 함수 전체의 실행을 제외합니다.

    ```python
    from langsmith import LS_MESSAGE_VIEW_EXCLUDE, traceable

    @traceable(run_type="llm", metadata={LS_MESSAGE_VIEW_EXCLUDE: True})
    def classify_intent(query: str) -> str:
        # This LLM call is internal routing, not part of the chat
        return llm.predict(f"Classify the intent of: {query}")
    ```

    **2. `trace` 컨텍스트 관리자 사용**: 임시 스팬을 제외합니다.

    ```python
    from langsmith import LS_MESSAGE_VIEW_EXCLUDE, trace

    with trace(
        "safety_check",
        run_type="llm",
        metadata={LS_MESSAGE_VIEW_EXCLUDE: True},
    ) as run:
        result = safety_model.score(text)
        run.end(outputs={"score": result})
    ```

    **3. 실행 중인 함수 안에서**: 실행이 패치되기 전 아무 시점에나 현재 실행 트리에 키를 설정합니다.

    ```python
    from langsmith import LS_MESSAGE_VIEW_EXCLUDE, get_current_run_tree, traceable

    @traceable(run_type="llm")
    def maybe_internal(query: str) -> str:
        result = llm.predict(query)
        if _looks_like_routing(query):
            rt = get_current_run_tree()
            if rt is not None:
                rt.add_metadata({LS_MESSAGE_VIEW_EXCLUDE: True})
        return result
    ```

    **4. `wrap_openai` / `wrap_anthropic`을 사용할 때 호출별로**: 감싼 클라이언트 호출에 `langsmith_extra`를 전달합니다.

    ```python
    import openai
    from langsmith import LS_MESSAGE_VIEW_EXCLUDE
    from langsmith.wrappers import wrap_openai

    client = wrap_openai(openai.Client())

    resp = client.chat.completions.create(
        model="gpt-5.6",
        messages=[{"role": "user", "content": "Classify: ..."}],
        langsmith_extra={"metadata": {LS_MESSAGE_VIEW_EXCLUDE: True}},
    )
    ```

    **5. LangChain `RunnableConfig`**: 체인이나 채팅 모델의 단일 호출을 제외합니다.

    ```python
    from langchain_openai import ChatOpenAI
    from langsmith import LS_MESSAGE_VIEW_EXCLUDE

    llm = ChatOpenAI(model="gpt-5.6")
    result = llm.invoke(
        "Classify this query",
        config={"metadata": {LS_MESSAGE_VIEW_EXCLUDE: True}},
    )
    ```

### 참고 사항

- 필터는 참/거짓 여부가 아니라 **키의 존재 여부**를 확인합니다. `{LS_MESSAGE_VIEW_EXCLUDE: false}`도 실행을 제외합니다. 실행을 포함하려면 키를 아예 생략하세요.
- `@traceable`(Python) 또는 `traceable`(JS) 부모 안에서 실행되는 자식 실행은 공유 추적 컨텍스트(Python의 `_METADATA` `ContextVar`와 JS의 `AsyncLocalStorage`)를 통해 제외 설정을 상속합니다. 자식 자신의 데코레이터 시점 메타데이터는 상속된 값 위에 겹쳐집니다.
- 제외된 실행도 일반 트레이스 보기, 실행 탐색기, 지표에는 계속 나타납니다. Trajectory 보기만 이를 걸러 냅니다.

## 수동 계측

[지원되는 통합](#supported-integrations)의 래퍼 없이 추적한다면(예: `RunTree`, REST API, 제공자 SDK를 감싼 사용자 지정 래퍼로 실행을 내보내는 경우) 트레이스가 올바른 추출기로 전달되도록 각 LLM 실행의 메타데이터에 `ls_message_format`을 설정하세요.

| 트레이스 형태 | 메타데이터에 설정할 값 |
| --- | --- |
| LangChain 메시지(생성자 엔벌로프) | `ls_message_format: "langchain"` |
| OpenAI Chat Completions | `ls_message_format: "completions"` |
| OpenAI Responses API | `ls_message_format: "responses"` |
| Anthropic Messages API | `ls_message_format: "anthropic"` |

## 관련 문서

- [스레드 설정하기](threads.md): `thread_id`가 LangSmith 전반에서 실행을 그룹화하는 방식.
- [사용자 추적하기](users.md): `user_id`를 사용해 각 사용자 메시지 위에 마우스를 올리면 그 아래에 최종 사용자를 표시하기.
- [코딩 에이전트 메타데이터 계약](coding-agent-metadata-contract.md): 전체 `ls_agent_type` 스키마.
- [트레이스 보기](view-traces.md#trajectory-view): Trajectory 보기에 표시되는 내용과 사용자 지정 방법.
