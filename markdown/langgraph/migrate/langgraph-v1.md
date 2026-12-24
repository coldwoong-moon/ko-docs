<!-- 원문: https://docs.langchain.com/oss/python/migrate/langgraph-v1 | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph v1 마이그레이션 안내서

??? note "코드베이스를 LangGraph v1로 마이그레이션합니다."

    이 코드베이스를 LangGraph v1로 마이그레이션해 줘(`langgraph>=1.0.0`, `langchain>=1.0.0`, `langchain-core>=1.0.0` 필요).

    주요 변경 사항은 다음과 같다.

    1. **패키지 업그레이드**: `pip install -U langgraph langchain langchain-core`(또는 `uv add langgraph langchain langchain-core`)를 실행해 줘. `from langchain.agents import create_agent`가 해석되도록 `langchain`을 설치해 줘.
    2. **`create_react_agent` → `create_agent`**: 모든 `from langgraph.prebuilt import create_react_agent`를 `from langchain.agents import create_agent`로 바꿔 줘. 호출부도 `create_react_agent(model, tools, prompt=...)` 대신 `create_agent(model, tools, system_prompt=...)`로 업데이트해 줘.
    3. **슈퍼바이저**: 코드베이스가 `langgraph-supervisor`의 `create_supervisor`를 사용한다면, 에이전트를 마이그레이션한 뒤 https://docs.langchain.com/oss/python/migrate/langgraph-supervisor.md 를 따라 줘. `create_react_agent`만 바꿔서는 슈퍼바이저 연결이 업데이트되지 않는다.
    4. **사용 중단된 상태 타입 제거**: `AgentState`, `AgentStatePydantic`, `AgentStateWithStructuredResponse`, `AgentStateWithStructuredResponsePydantic`(모두 `langgraph.prebuilt`에 있음)을 `langchain.agents.AgentState`로 바꿔 줘.
    5. **휴먼 인 더 루프**: `HumanInterruptConfig`, `ActionRequest`, `HumanInterrupt`(`langgraph.types` 또는 `langgraph.prebuilt`에 있음)를 `langchain.agents.middleware.human_in_the_loop.InterruptOnConfig`와 `HITLRequest`로 바꿔 줘.
    6. **`ValidationNode`**: 제거해 줘. `create_agent`가 도구 입력을 자동으로 검증한다.
    7. **`MessageGraph`**: `messages` 키를 사용하는 `StateGraph`로 바꾸거나 `create_agent`를 직접 사용해 줘.
    8. **그 밖에 LangGraph v1은 하위 호환된다**: 사용자 지정 `StateGraph` 기반 그래프, 체크포인터, `interrupt()`, `Command`, `Send`, `MemorySaver`는 모두 변경 없이 계속 작동한다.

    코드베이스에서 `langgraph.prebuilt`의 모든 임포트(`create_react_agent`, `AgentState`, `AgentStatePydantic`, `AgentStateWithStructuredResponse`, `HumanInterruptConfig`, `ActionRequest`, `HumanInterrupt`, `ValidationNode`, `MessageGraph`)와 `create_supervisor` / `langgraph_supervisor`를 검색한 다음 필요한 변경을 적용해 줘. 자동으로 마이그레이션할 수 없는 것은 모두 표시해 줘.

이 안내서는 LangGraph v1의 변경 사항과 이전 버전에서 마이그레이션하는 방법을 설명합니다. 변경 사항의 개괄적인 소개는 [새로운 기능](../releases/langgraph-v1.md) 페이지를 참고하세요.

업그레이드하려면 다음을 실행합니다.

=== "pip"

    ```bash
    pip install -U langgraph langchain langchain-core
    ```

=== "uv"

    ```bash
    uv add langgraph langchain langchain-core
    ```

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 마이그레이션할 때는 `langchain`을 설치하세요. `langgraph`와 `langchain-core`만으로는 그 임포트가 제공되지 않습니다.

## 변경 사항 요약

LangGraph v1은 이전 버전과 대체로 하위 호환됩니다. 주요 변경 사항은 LangChain의 새 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) 함수를 위해 [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)가 사용 중단된 것입니다.

## 사용 중단

다음 표는 LangGraph v1에서 사용 중단된 모든 항목입니다.

| 사용 중단된 항목 | 대안 |
|----------------|-------------|
| `create_react_agent` | [`langchain.agents.create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent) |
| `AgentState` | [`langchain.agents.AgentState`](https://reference.langchain.com/python/langchain/agents/middleware/types/AgentState) |
| `AgentStatePydantic` | `langchain.agents.AgentState` (pydantic 상태는 더 이상 없음) |
| `AgentStateWithStructuredResponse` | `langchain.agents.AgentState` |
| `AgentStateWithStructuredResponsePydantic` | `langchain.agents.AgentState` (pydantic 상태는 더 이상 없음) |
| `HumanInterruptConfig` | `langchain.agents.middleware.human_in_the_loop.InterruptOnConfig` |
| `ActionRequest` | `langchain.agents.middleware.human_in_the_loop.InterruptOnConfig` |
| `HumanInterrupt` | `langchain.agents.middleware.human_in_the_loop.HITLRequest` |
| `ValidationNode` | [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용하면 도구가 입력을 자동으로 검증합니다 |
| `MessageGraph` | [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)가 제공하는 것과 같은 `messages` 키가 있는 [`StateGraph`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph) |

## `create_react_agent` → `create_agent`

LangGraph v1은 미리 만들어진 [`create_react_agent`](https://reference.langchain.com/python/langchain-classic/agents/react/agent/create_react_agent)를 사용 중단합니다. LangGraph에서 실행되고 유연한 미들웨어 시스템을 추가한 LangChain의 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 사용하세요.

자세한 내용은 LangChain v1 문서를 참고하세요.

- [릴리스 노트](https://docs.langchain.com/oss/python/releases/langchain-v1#create_agent)
- [마이그레이션 안내서](https://docs.langchain.com/oss/python/migrate/langchain-v1#migrate-to-create_agent)

=== "v1(신규)"

    ```python hl_lines="3"
    from langchain.agents import create_agent

    agent = create_agent(
        model,
        tools,
        system_prompt="You are a helpful assistant.",
    )
    ```

=== "v0(이전)"

    ```python hl_lines="3 6"
    from langgraph.prebuilt import create_react_agent

    agent = create_react_agent(
        model,
        tools,
        prompt="You are a helpful assistant.",
    )
    ```

[`langgraph-supervisor`](https://github.com/langchain-ai/langgraph-supervisor-py)의 `create_supervisor`도 사용한다면 그 호출부는 별도로 마이그레이션하세요. `create_react_agent`만 바꿔서는 슈퍼바이저 연결이 업데이트되지 않습니다. [langgraph-supervisor에서 마이그레이션하기](langgraph-supervisor.md)를 참고하세요.

## 호환성을 깨는 변경 사항

### Python 3.9 지원 종료

LangGraph에는 Python 3.10 이상이 필요합니다. Python 3.9는 2025년 10월에 [지원이 종료](https://devguide.python.org/versions/)되었습니다. `langchain` 1.5와 `langchain-core` 1.8의 최소 버전은 Python 3.11입니다. [LangChain v1 마이그레이션 안내서](https://docs.langchain.com/oss/python/migrate/langchain-v1#raised-minimum-python-version)를 참고하세요.

## 함께 보기

- [langgraph-supervisor에서 마이그레이션하기](langgraph-supervisor.md): `create_supervisor`를 서브에이전트 패턴으로 바꾸기
- [LangChain v1 마이그레이션 안내서](https://docs.langchain.com/oss/python/migrate/langchain-v1#migrate-to-create_agent): `create_agent` API의 상세한 변경 사항
- [서브에이전트](https://docs.langchain.com/oss/python/langchain/multi-agent/subagents): 슈퍼바이저를 대체하는 현재의 다중 에이전트 패턴
