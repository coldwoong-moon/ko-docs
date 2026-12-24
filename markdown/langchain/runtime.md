<!-- 원문: https://docs.langchain.com/oss/python/langchain/runtime | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임

## 개요

LangChain의 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 내부적으로 LangGraph의 런타임에서 실행됩니다.

LangGraph는 다음 정보가 있는 [`Runtime`](https://reference.langchain.com/python/langgraph/runtime/Runtime) 객체를 제공합니다.

1. **컨텍스트**: 에이전트 호출을 위한 사용자 ID, DB 연결, 기타 의존성 같은 정적 정보
2. **스토어**: [장기 메모리](long-term-memory.md)에 사용되는 [BaseStore](https://reference.langchain.com/python/langchain-core/stores/BaseStore) 인스턴스
3. **스트림 라이터**: `"custom"` 스트림 모드로 정보를 스트리밍하는 데 사용되는 객체
4. **실행 정보**: 현재 실행의 식별 정보와 재시도 정보(스레드 ID, 실행 ID, 시도 번호)
5. **서버 정보**: LangSmith Agent Server에서 실행할 때의 서버 관련 메타데이터(어시스턴트 ID, 그래프 ID, 인증된 사용자)

!!! tip

    런타임 컨텍스트는 도구와 미들웨어에 **의존성 주입**을 제공합니다. 값을 하드코딩하거나 전역 상태를 사용하는 대신, 에이전트를 호출할 때 런타임 의존성(데이터베이스 연결, 사용자 ID, 설정 등)을 주입할 수 있습니다. 덕분에 도구를 더 쉽게 테스트하고, 재사용하고, 유연하게 사용할 수 있습니다.

런타임 정보는 [도구](#inside-tools)와 [미들웨어](#inside-middleware) 안에서 접근할 수 있습니다.

## 접근

[`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 에이전트를 만들 때 `context_schema`를 지정해 에이전트 [`Runtime`](https://reference.langchain.com/python/langgraph/runtime/Runtime)에 저장되는 `context`의 구조를 정의할 수 있습니다.

에이전트를 호출할 때 실행에 필요한 설정과 함께 `context` 인수를 전달합니다.

```python hl_lines="13 18"
from dataclasses import dataclass

from langchain.agents import create_agent

@dataclass
class Context:
    user_name: str

agent = create_agent(
    model="gpt-5-nano",
    tools=[...],
    context_schema=Context
)

agent.invoke(
    {"messages": [{"role": "user", "content": "What's my name?"}]},
    context=Context(user_name="John Smith")
)
```

### 도구 안에서

도구 안에서 런타임 정보에 접근해 다음을 할 수 있습니다.

* 컨텍스트 접근하기
* 장기 메모리 읽기 또는 쓰기
* [사용자 지정 스트림](streaming.md#custom-updates)에 쓰기(예: 도구 진행 상황 / 업데이트)

도구 안에서 [`Runtime`](https://reference.langchain.com/python/langgraph/runtime/Runtime) 객체에 접근하려면 `ToolRuntime` 매개변수를 사용합니다.

```python hl_lines="2 9 11 14 15"
from dataclasses import dataclass
from langchain.tools import tool, ToolRuntime

@dataclass
class Context:
    user_id: str

@tool
def fetch_user_email_preferences(runtime: ToolRuntime[Context]) -> str:
    """Fetch the user's email preferences from the store."""
    user_id = runtime.context.user_id

    preferences: str = "The user prefers you to write a brief and polite email."
    if runtime.store:
        if memory := runtime.store.get(("users",), user_id):
            preferences = memory.value["preferences"]

    return preferences
```

### 도구 안에서 실행 정보와 서버 정보 접근하기

`runtime.execution_info`를 통해 실행 식별 정보(스레드 ID, 실행 ID)에 접근하고, Agent Server에서 실행할 때는 `runtime.server_info`를 통해 서버 관련 메타데이터(어시스턴트 ID, 인증된 사용자)에 접근합니다.

```python hl_lines="8 13 15"
from langchain.tools import tool, ToolRuntime

@tool
def context_aware_tool(runtime: ToolRuntime) -> str:
    """A tool that uses execution and server info."""
    # Access thread and run IDs
    info = runtime.execution_info
    print(f"Thread: {info.thread_id}, Run: {info.run_id}")

    # Access server info (only available on Agent Server)
    server = runtime.server_info
    if server is not None:
        print(f"Assistant: {server.assistant_id}")
        if server.user is not None:
            print(f"User: {server.user.identity}")

    return "done"
```

Agent Server에서 실행하지 않으면(예: 로컬 개발 중) `server_info`는 `None`입니다.

!!! note

    `runtime.execution_info`와 `runtime.server_info`에는 `deepagents>=0.5.0`(또는 `langgraph>=1.1.5`)이 필요합니다.

### 미들웨어 안에서

미들웨어에서 런타임 정보에 접근해 동적 프롬프트를 만들거나, 메시지를 수정하거나, 사용자 컨텍스트에 따라 에이전트 동작을 제어할 수 있습니다.

[노드 방식 훅](middleware/custom.md#node-style-hooks) 안에서 [`Runtime`](https://reference.langchain.com/python/langgraph/runtime/Runtime) 객체에 접근하려면 `Runtime` 매개변수를 사용합니다. [래핑 방식 훅](middleware/custom.md#wrap-style-hooks)에서는 [`ModelRequest`](https://reference.langchain.com/python/langchain/agents/middleware/types/ModelRequest) 매개변수 안에서 `Runtime` 객체를 사용할 수 있습니다.

```python hl_lines="16 22 23 28 29 35"
from dataclasses import dataclass

from langchain.messages import AnyMessage
from langchain.agents import create_agent, AgentState
from langchain.agents.middleware import dynamic_prompt, ModelRequest, before_model, after_model
from langgraph.runtime import Runtime

@dataclass
class Context:
    user_name: str

# Dynamic prompts
@dynamic_prompt
def dynamic_system_prompt(request: ModelRequest) -> str:
    user_name = request.runtime.context.user_name
    system_prompt = f"You are a helpful assistant. Address the user as {user_name}."
    return system_prompt

# Before model hook
@before_model
def log_before_model(state: AgentState, runtime: Runtime[Context]) -> dict | None:
    print(f"Processing request for user: {runtime.context.user_name}")
    return None

# After model hook
@after_model
def log_after_model(state: AgentState, runtime: Runtime[Context]) -> dict | None:
    print(f"Completed request for user: {runtime.context.user_name}")
    return None

agent = create_agent(
    model="gpt-5-nano",
    tools=[...],
    middleware=[dynamic_system_prompt, log_before_model, log_after_model],
    context_schema=Context
)

agent.invoke(
    {"messages": [{"role": "user", "content": "What's my name?"}]},
    context=Context(user_name="John Smith")
)
```

### 미들웨어 안에서 실행 정보와 서버 정보 접근하기

미들웨어 훅에서도 `runtime.execution_info`와 `runtime.server_info`에 접근할 수 있습니다.

```python hl_lines="10 12"
from langchain.agents import AgentState
from langchain.agents.middleware import before_model
from langgraph.runtime import Runtime

@before_model
def auth_gate(state: AgentState, runtime: Runtime) -> dict | None:
    """Block unauthenticated users when running on Agent Server."""
    server = runtime.server_info
    if server is not None and server.user is None:
        raise ValueError("Authentication required")
    print(f"Thread: {runtime.execution_info.thread_id}")
    return None
```

!!! note

    `deepagents>=0.5.0`(또는 `langgraph>=1.1.5`)이 필요합니다.
