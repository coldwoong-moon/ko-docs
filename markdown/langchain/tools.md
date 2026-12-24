<!-- 원문: https://docs.langchain.com/oss/python/langchain/tools | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 도구

LangChain 에이전트가 실시간 데이터를 가져오고, 코드를 실행하고, 외부 데이터베이스를 쿼리하고, 작업을 수행할 수 있게 하는 도구를 정의합니다.

도구는 [에이전트](agents.md)가 할 수 있는 일을 확장합니다. 실시간 데이터를 가져오고, 코드를 실행하고, 외부 데이터베이스를 쿼리하고, 실제 세계에서 작업을 수행할 수 있게 합니다.

내부적으로 도구는 [채팅 모델](models.md)에 전달되는, 입력과 출력이 잘 정의된 호출 가능한 함수입니다. 모델은 대화 컨텍스트에 따라 도구를 언제 호출할지, 어떤 입력 인수를 제공할지 결정합니다.

!!! tip

    모델이 도구 호출을 처리하는 방법은 [도구 호출](models.md#tool-calling)을 참고하세요. [LangSmith](https://smith.langchain.com)로 도구 호출을 추적하고 오류를 디버깅하세요. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요.

    트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

## 도구 만들기

### 기본 도구 정의

도구를 만드는 가장 간단한 방법은 [`@tool`](https://reference.langchain.com/python/langchain-core/tools/convert/tool) 데코레이터를 사용하는 것입니다. 기본적으로 함수의 독스트링이 도구의 설명이 되어, 모델이 언제 도구를 사용할지 이해하는 데 도움을 줍니다.

```python
from langchain.tools import tool

@tool
def search_database(query: str, limit: int = 10) -> str:
    """Search the customer database for records matching the query.

    Args:
        query: Search terms to look for
        limit: Maximum number of results to return
    """
    return f"Found {limit} results for '{query}'"
```

타입 힌트는 도구의 입력 스키마를 정의하므로 **필수**입니다. 독스트링은 모델이 도구의 목적을 이해할 수 있도록 유익하고 간결해야 합니다.

!!! note

    **서버 측 도구 사용:** 일부 채팅 모델에는 서버 측에서 실행되는 내장 도구(웹 검색, 코드 인터프리터)가 있습니다. 자세한 내용은 [서버 측 도구 사용](#server-side-tool-use)을 참고하세요.

!!! warning

    도구 이름에는 `snake_case`를 우선하세요(예: `Web Search` 대신 `web_search`). 일부 모델 제공자는 공백이나 특수 문자가 있는 이름에 문제가 있거나 오류와 함께 거부합니다. 영숫자, 밑줄, 하이픈만 사용하면 제공자 간 호환성을 높이는 데 도움이 됩니다.

### 기존 애플리케이션 감싸기

에이전트에 기존 웹 앱의 데이터나 작업이 필요하면 그 앱의 서비스 계층을 도구로 감싸세요. 에이전트 그래프는 웹 프레임워크와 독립적으로 유지하세요. 그래프는 앱과 같은 프로세스에서 실행할 수 있습니다. 도구 함수를 통해 평범한 입력과 출력을 전달하세요. 요청 객체, ORM 모델, 프레임워크 세션 상태를 그래프에 전달하지 마세요.

쓰기 도구에서는 모델이 제공한 인수가 아니라 [런타임 컨텍스트](#context)에서 얻은 신뢰할 수 있는 호출자 신원을 사용해 서비스에서 권한을 강제하세요.

```python
from langchain.tools import tool, ToolRuntime

# Existing service used by your API views or handlers
from myapp.services import create_document

@tool("create_document")
def create_document_tool(
    title: str,
    body: str,
    runtime: ToolRuntime,
) -> str:
    """Create a document in the application database.

    Args:
        title: Document title
        body: Document body text
    """
    # Trusted identity from invoke-time context, not a tool argument
    actor_id = runtime.context.user_id
    doc = create_document(title=title, body=body, actor_id=actor_id)
    return f"Created document {doc.id}"
```

전문 도메인마다 자체 도구를 제공할 수 있습니다. 그래프를 특정 웹 프레임워크에 결합하지 말고 [서브에이전트](multi-agent/subagents.md) 패턴으로 조율하세요.

### 도구 속성 사용자 지정하기

#### 사용자 지정 도구 이름

기본적으로 도구 이름은 함수 이름에서 가져옵니다. 더 설명적인 이름이 필요하면 재정의하세요.

```python
@tool("web_search")  # Custom name
def search(query: str) -> str:
    """Search the web for information."""
    return f"Results for: {query}"

print(search.name)  # web_search
```

#### 사용자 지정 도구 설명

모델에 더 명확한 안내를 주려면 자동 생성된 도구 설명을 재정의하세요.

```python
@tool("calculator", description="Performs arithmetic calculations. Use this for any math problems.")
def calc(expression: str) -> str:
    """Evaluate mathematical expressions."""
    return str(eval(expression))
```

### 고급 스키마 정의

Pydantic 모델이나 JSON 스키마로 복잡한 입력을 정의합니다.

=== "Pydantic 모델"

    ```python
    from pydantic import BaseModel, Field
    from typing import Literal

    class WeatherInput(BaseModel):
        """Input for weather queries."""
        location: str = Field(description="City name or coordinates")
        units: Literal["celsius", "fahrenheit"] = Field(
            default="celsius",
            description="Temperature unit preference"
        )
        include_forecast: bool = Field(
            default=False,
            description="Include 5-day forecast"
        )

    @tool(args_schema=WeatherInput)
    def get_weather(location: str, units: str = "celsius", include_forecast: bool = False) -> str:
        """Get current weather and optional forecast."""
        temp = 22 if units == "celsius" else 72
        result = f"Current weather in {location}: {temp} degrees {units[0].upper()}"
        if include_forecast:
            result += "\nNext 5 days: Sunny"
        return result
    ```

=== "JSON Schema"

    ```python
    weather_schema = {
        "type": "object",
        "properties": {
            "location": {"type": "string"},
            "units": {"type": "string"},
            "include_forecast": {"type": "boolean"}
        },
        "required": ["location", "units", "include_forecast"]
    }

    @tool(args_schema=weather_schema)
    def get_weather(location: str, units: str = "celsius", include_forecast: bool = False) -> str:
        """Get current weather and optional forecast."""
        temp = 22 if units == "celsius" else 72
        result = f"Current weather in {location}: {temp} degrees {units[0].upper()}"
        if include_forecast:
            result += "\nNext 5 days: Sunny"
        return result
    ```

### 예약된 인수 이름

다음 매개변수 이름은 예약되어 있어 도구 인수로 사용할 수 없습니다. 이 이름을 사용하면 런타임 오류가 발생합니다.

| 매개변수 이름 | 용도 |
|----------------|---------|
| `config` | 내부적으로 도구에 `RunnableConfig`를 전달하기 위해 예약됨 |
| `runtime` | `ToolRuntime` 매개변수(상태, 컨텍스트, 스토어 접근)를 위해 예약됨 |

런타임 정보에 접근하려면 자신의 인수에 `config`나 `runtime`이라는 이름을 붙이지 말고 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime) 매개변수를 사용하세요.

`InjectedState`, `InjectedStore`, `get_runtime()`, `InjectedToolCallId`를 사용한다면 [이전 주입 패턴에서 마이그레이션하기](#tools)를 참고하세요.

## 컨텍스트 접근하기

도구는 대화 이력, 사용자 데이터, 영속 메모리 같은 런타임 정보에 접근할 수 있을 때 가장 강력합니다. 이 절에서는 도구 안에서 이 정보에 접근하고 업데이트하는 방법을 다룹니다.

도구는 다음을 제공하는 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime) 매개변수를 통해 런타임 정보에 접근할 수 있습니다.

| 구성 요소 | 설명 | 사용 사례 |
|-----------|-------------|----------|
| **State** | 단기 메모리. 현재 대화 동안 존재하는 변경 가능한 데이터(메시지, 카운터, 사용자 지정 필드) | 대화 이력 접근, 도구 호출 횟수 추적 |
| **Context** | 호출 시점에 전달되는 변경 불가능한 설정(사용자 ID, 세션 정보) | 사용자 신원에 따라 응답 개인화 |
| **Store** | 장기 메모리. 대화가 끝나도 유지되는 영속 데이터 | 사용자 선호 저장, 지식 베이스 유지 |
| **Stream Writer** | 도구 실행 중 실시간 업데이트 내보내기 | 오래 걸리는 작업의 진행 상황 표시 |
| **Execution Info** | 현재 실행의 식별 정보와 재시도 정보(스레드 ID, 실행 ID, 시도 번호) | 스레드/실행 ID 접근, 재시도 상태에 따라 동작 조정 |
| **Server Info** | LangSmith Agent Server에서 실행할 때의 서버 관련 메타데이터(어시스턴트 ID, 그래프 ID, 인증된 사용자) | 어시스턴트 ID, 그래프 ID, 인증된 사용자 정보 접근 |
| **Config** | 실행의 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) | 콜백, 태그, 메타데이터 접근 |
| **Tool Call ID** | 현재 도구 호출의 고유 식별자 | 로그와 모델 호출에서 도구 호출 연결 |

```mermaid
graph LR
    %% Runtime Context
    subgraph "🔧 Tool Runtime Context"
        A[Tool Call] --> B[ToolRuntime]
        B --> C[State Access]
        B --> D[Context Access]
        B --> E[Store Access]
        B --> F[Stream Writer]
    end

    %% Available Resources
    subgraph "📊 Available Resources"
        C --> G[Messages]
        C --> H[Custom State]
        D --> I[User ID]
        D --> J[Session Info]
        E --> K[Long-term Memory]
        E --> L[User Preferences]
    end

    %% Tool Capabilities
    subgraph "⚡ Enhanced Tool Capabilities"
        M[Context-Aware Tools]
        N[Stateful Tools]
        O[Memory-Enabled Tools]
        P[Streaming Tools]
    end

    %% Connections
    G --> M
    H --> N
    I --> M
    J --> M
    K --> O
    L --> O
    F --> P

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68

    class A trigger
    class B,C,D,E,F process
    class G,H,I,J,K,L neutral
    class M,N,O,P output
```

### 단기 메모리(State)

상태는 대화가 이어지는 동안 존재하는 단기 메모리를 나타냅니다. 메시지 이력과, [그래프 상태](https://docs.langchain.com/oss/python/langgraph/graph-api#state)에 정의한 사용자 지정 필드가 포함됩니다.

#### 상태 접근하기

상태에 접근하려면 도구 시그니처에 `runtime: ToolRuntime`을 추가합니다. 호출 시점에 [`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode)가 값을 자동으로 주입하며, 이 매개변수는 모델에 보내는 도구 스키마에 포함되지 않습니다. `runtime.state`를 사용해 현재 대화 상태를 읽습니다.

```python
from langchain.tools import tool, ToolRuntime
from langchain.messages import HumanMessage

@tool
def get_last_user_message(runtime: ToolRuntime) -> str:
    """Get the most recent message from the user."""
    messages = runtime.state["messages"]

    # Find the last human message
    for message in reversed(messages):
        if isinstance(message, HumanMessage):
            return message.content

    return "No user messages found"

# Access custom state fields
@tool
def get_user_preference(
    pref_name: str,
    runtime: ToolRuntime
) -> str:
    """Get a user preference value."""
    preferences = runtime.state.get("user_preferences", {})
    return preferences.get(pref_name, "Not set")
```

!!! warning

    `runtime` 매개변수는 모델에 보이지 않습니다. 위 예제에서 모델은 도구 스키마에서 `pref_name`만 봅니다.

#### 상태 업데이트하기

[`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 사용해 에이전트의 상태를 업데이트합니다. 사용자 지정 상태 필드를 업데이트해야 하는 도구에 유용합니다.
모델이 도구 호출의 결과를 볼 수 있도록 업데이트에 `ToolMessage`를 포함하세요.

```python
from langchain.agents import AgentState
from langchain.messages import ToolMessage
from langchain.tools import ToolRuntime, tool
from langgraph.types import Command

class CustomState(AgentState):
    user_name: str

@tool
def set_user_name(new_name: str, runtime: ToolRuntime[None, CustomState]) -> Command:
    """Set the user's name in the conversation state."""
    return Command(
        update={
            "user_name": new_name,
            "messages": [
                ToolMessage(
                    content=f"User name set to {new_name}.",
                    tool_call_id=runtime.tool_call_id,
                )
            ],
        }
    )
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/0f8bd246-67e2-4f45-8186-2bfa5879c514/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

!!! tip

    도구가 상태 변수를 업데이트한다면 그 필드에 [리듀서](https://docs.langchain.com/oss/python/langgraph/graph-api#reducers)를 정의하는 것을 고려하세요. LLM은 여러 도구를 병렬로 호출할 수 있으므로, 동시에 실행된 도구 호출이 같은 상태 필드를 업데이트할 때 리듀서가 충돌 해결 방법을 결정합니다.

### 컨텍스트

컨텍스트는 호출 시점에 전달되는 변경 불가능한 설정 데이터를 제공합니다. 사용자 ID, 세션 세부 정보, 대화 중에 바뀌지 않아야 하는 애플리케이션별 설정에 사용하세요.

!!! note

    `config={"configurable": {"thread_id": ...}}`로 전달하는 `thread_id`는 *대화*(메시지 이력과 체크포인트)의 범위를 정하고, `context`는 호출 시점에 도구와 미들웨어가 읽는 *실행별* 데이터를 전달합니다. 지속성에는 [체크포인터](short-term-memory.md)가 필요합니다. 프로덕션에서는 보통 매번 호출할 때 대화별로 안정적인 `thread_id`와 `context` 객체를 모두 전달합니다.

`runtime.context`로 컨텍스트에 접근합니다. 대화가 여러 호출에 걸쳐 유지되도록 [체크포인터](short-term-memory.md)를 설정하고 안정적인 `thread_id`와 함께 `context`를 전달하세요.

```python
from dataclasses import dataclass

from langchain.agents import create_agent
from langchain.tools import tool, ToolRuntime
from langchain_core.utils.uuid import uuid7
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import InMemorySaver

USER_DATABASE = {
    "user123": {
        "name": "Alice Johnson",
        "account_type": "Premium",
        "balance": 5000,
        "email": "alice@example.com",
    },
    "user456": {
        "name": "Bob Smith",
        "account_type": "Standard",
        "balance": 1200,
        "email": "bob@example.com",
    },
}

@dataclass
class UserContext:
    user_id: str

@tool
def get_account_info(runtime: ToolRuntime[UserContext]) -> str:
    """Get the current user's account information."""
    user_id = runtime.context.user_id

    if user_id in USER_DATABASE:
        user = USER_DATABASE[user_id]
        return (
            f"Account holder: {user['name']}\n"
            f"Type: {user['account_type']}\n"
            f"Balance: ${user['balance']}"
        )
    return "User not found"

model = ChatOpenAI(model="gpt-6.1-sol")
agent = create_agent(
    model,
    tools=[get_account_info],
    context_schema=UserContext,
    checkpointer=InMemorySaver(),
    system_prompt="You are a financial assistant.",
)

thread_id = str(uuid7())
config = {"configurable": {"thread_id": thread_id}}
context = UserContext(user_id="user123")

result = agent.invoke(
    {"messages": [{"role": "user", "content": "What's my current balance?"}]},
    config=config,
    context=context,
)
print(result["messages"][-1].content_blocks)

result = agent.invoke(
    {"messages": [{"role": "user", "content": "What was my balance again?"}]},
    config=config,
    context=context,
)
print(result["messages"][-1].content_blocks)
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/9d13add1-c4af-48ad-be27-7d88f70758a4/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

### 장기 메모리(Store)

[`BaseStore`](https://reference.langchain.com/python/langchain-core/stores/BaseStore)는 대화가 끝나도 유지되는 영속 저장소를 제공합니다. 상태(단기 메모리)와 달리 스토어에 저장한 데이터는 이후 세션에서도 사용할 수 있습니다.

`runtime.store`로 스토어에 접근합니다. 스토어는 네임스페이스/키 패턴으로 데이터를 정리합니다.

!!! tip

    프로덕션 배포에서는 `InMemoryStore` 대신 [`PostgresStore`](https://reference.langchain.com/python/langgraph/store/#langgraph.store.postgres.PostgresStore), `MongoDBStore`, `RedisStore` 같은 영속 스토어 구현을 사용하세요. 설정에 대한 자세한 내용은 [메모리 문서](https://docs.langchain.com/oss/python/langgraph/add-memory)를 참고하세요.

```python
from langgraph.store.memory import InMemoryStore
from langchain.agents import create_agent
from langchain.tools import tool, ToolRuntime
from langchain_openai import ChatOpenAI

# Access memory
@tool
def get_user_info(user_id: str, runtime: ToolRuntime) -> str:
    """Look up user info."""
    store = runtime.store
    user_info = store.get(("users",), user_id)
    return str(user_info.value) if user_info else "Unknown user"

# Update memory
@tool
def save_user_info(user_id: str, name: str, age: int, email: str, runtime: ToolRuntime) -> str:
    """Save user info."""
    store = runtime.store
    store.put(("users",), user_id, {"name": name, "age": age, "email": email})
    return "Successfully saved user info."

model = ChatOpenAI(model="gpt-6.1-sol")

store = InMemoryStore()
agent = create_agent(
    model,
    tools=[get_user_info, save_user_info],
    store=store
)

# First session: save user info
agent.invoke({
    "messages": [{"role": "user", "content": "Save the following user: userid: abc123, name: Foo, age: 25, email: foo@langchain.dev"}]
})

# Second session: get user info
agent.invoke({
    "messages": [{"role": "user", "content": "Get user info for user with id 'abc123'"}]
})
# Here is the user info for user with ID "abc123":
# - Name: Foo
# - Age: 25
# - Email: foo@langchain.dev
```

### 스트림 라이터

실행 중에 도구에서 실시간 업데이트를 스트리밍합니다. 오래 걸리는 작업 중에 사용자에게 진행 상황을 알려 주는 데 유용합니다.

`runtime.stream_writer`를 사용해 사용자 지정 업데이트를 내보냅니다.

```python
from langchain.tools import tool, ToolRuntime

@tool
def get_weather(city: str, runtime: ToolRuntime) -> str:
    """Get weather for a given city."""
    writer = runtime.stream_writer

    # Stream custom updates as the tool executes
    writer(f"Looking up data for city: {city}")
    writer(f"Acquired data for city: {city}")

    return f"It's always sunny in {city}!"
```

!!! note

    도구 안에서 `runtime.stream_writer`를 사용한다면 도구는 LangGraph 실행 컨텍스트 안에서 호출되어야 합니다. 자세한 내용은 [스트리밍](streaming.md)을 참고하세요.

### 실행 정보

도구 안에서 `runtime.execution_info`를 통해 스레드 ID, 실행 ID, 재시도 상태에 접근합니다.

```python hl_lines="7"
from langchain.tools import tool, ToolRuntime

@tool
def log_execution_context(runtime: ToolRuntime) -> str:
    """Log execution identity information."""
    info = runtime.execution_info
    print(f"Thread: {info.thread_id}, Run: {info.run_id}")
    print(f"Attempt: {info.node_attempt}")
    return "done"
```

!!! note

    `deepagents>=0.5.0`(또는 `langgraph>=1.1.5`)이 필요합니다.

### 서버 정보

도구가 Agent Server에서 실행될 때 `runtime.server_info`를 통해 어시스턴트 ID, 그래프 ID, 인증된 사용자에 접근합니다.

```python hl_lines="8 10"
from langchain.tools import tool, ToolRuntime

@tool
def get_assistant_scoped_data(runtime: ToolRuntime) -> str:
    """Fetch data scoped to the current assistant."""
    server = runtime.server_info
    if server is not None:
        print(f"Assistant: {server.assistant_id}, Graph: {server.graph_id}")
        if server.user is not None:
            print(f"User: {server.user.identity}")
    return "done"
```

도구가 Agent Server에서 실행되지 않으면(예: 로컬 개발이나 테스트 중) `server_info`는 `None`입니다.

!!! note

    `deepagents>=0.5.0`(또는 `langgraph>=1.1.5`)이 필요합니다.

### 설정

`runtime.config`를 통해 현재 도구 실행의 콜백, 태그, 메타데이터에 접근합니다.

스레드 ID와 실행 ID에는 [`runtime.execution_info`](#execution-info)를 대신 사용하세요.

```python hl_lines="6"
from langchain.tools import tool, ToolRuntime

@tool
def log_run_tags(runtime: ToolRuntime) -> str:
    """Log the tags for the current run."""
    print(runtime.config.get("tags", []))
    return "Tags logged."
```

`log_run_tags`를 에이전트에 등록한 뒤, 호출할 때 `config`에 태그를 전달합니다.

```python
agent.invoke(
    {"messages": [{"role": "user", "content": "Log the run tags."}]},
    config={"tags": ["demo"]},
)
```

??? note "이전 주입 패턴에서 마이그레이션하기"

    이전 예제들은 `InjectedState`, `InjectedStore`, `get_runtime()`, `InjectedToolCallId`를 사용했습니다. 대신 상태, 컨텍스트, 스토어, 실행 메타데이터를 위한 하나의 명시적 인터페이스인 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime)을 사용하세요.

    #### 이전 패턴

    ```python
    from langchain.tools import tool, InjectedState

    @tool
    def summarize(state: InjectedState) -> str:
        """Summarize the conversation."""
        messages = state["messages"]
        return f"Conversation length: {len(messages)} messages."
    ```

    #### 권장 패턴

    ```python
    from langchain.tools import tool, ToolRuntime

    @tool
    def summarize(runtime: ToolRuntime) -> str:
        """Summarize the conversation."""
        messages = runtime.state["messages"]
        return f"Conversation length: {len(messages)} messages."
    ```

    에이전트 수준의 마이그레이션(예: `create_react_agent`와 사용자 지정 상태)은 [LangChain v1 마이그레이션 안내서](migrate/langchain-v1.md)를 참고하세요.

## 도구 실행

LangChain에서 도구는 (예를 들어 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)를 통해) 에이전트가 사용하며, 도구 오류 처리는 [미들웨어](middleware/overview.md)로 설정합니다.

LangGraph 워크플로에서는 [`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode)가 도구 실행을 처리합니다. 도구가 현재 그래프 상태와 실행 범위 컨텍스트에 접근하는 방법을 포함한 Graph API 사용법은 [ToolNode](https://docs.langchain.com/oss/python/langgraph/workflows-agents#toolnode)를 참고하세요.

### 도구 반환값

도구에는 여러 반환값을 선택할 수 있습니다.

- 사람이 읽을 수 있는 결과에는 `string`을 반환합니다.
- 모델이 파싱해야 하는 구조화된 결과에는 `object`를 반환합니다.
- 상태에 써야 하면 선택적 메시지와 함께 `Command`를 반환합니다.

#### 문자열 반환하기

모델이 읽고 다음 응답에 사용할 평범한 텍스트를 도구가 제공해야 할 때 문자열을 반환합니다.

```python
from langchain.tools import tool

@tool
def get_weather(city: str) -> str:
    """Get weather for a city."""
    return f"It is currently sunny in {city}."
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/f9f29a68-9d9f-4daf-8370-a2388a64b77f/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

동작은 다음과 같습니다.

- 반환값이 `ToolMessage`로 변환됩니다.
- 모델이 그 텍스트를 보고 다음에 할 일을 결정합니다.
- 이후에 모델이나 다른 도구가 변경하지 않는 한 에이전트 상태 필드는 바뀌지 않습니다.

결과가 자연스럽게 사람이 읽을 수 있는 텍스트일 때 사용하세요.

#### 객체 반환하기

도구가 모델이 살펴봐야 하는 구조화된 데이터를 만들 때 객체(예: `dict`)를 반환합니다.

```python
from langchain.tools import tool

@tool
def get_weather_data(city: str) -> dict:
    """Get structured weather data for a city."""
    return {
        "city": city,
        "temperature_c": 22,
        "conditions": "sunny",
    }
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/36ded0d3-cb5a-41cc-97a8-686e110e73ab/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

동작은 다음과 같습니다.

- 객체가 직렬화되어 도구 출력으로 되돌아갑니다.
- 모델은 특정 필드를 읽고 이를 바탕으로 추론할 수 있습니다.
- 문자열 반환과 마찬가지로 그래프 상태를 직접 업데이트하지 않습니다.

이후 추론에 자유 형식 텍스트보다 명시적 필드가 유리할 때 사용하세요.

#### 멀티모달 콘텐츠 반환하기

도구는 평범한 텍스트에 국한되지 않습니다. 모델이 멀티모달 도구 결과를 지원하면 도구가 [표준 콘텐츠 블록](messages.md#standard-content-blocks)을 반환해, 모델이 하나의 도구 결과에서 텍스트, 이미지, 기타 미디어를 받게 할 수 있습니다.

```python
from langchain.tools import tool

@tool
def capture_screenshot() -> list[dict]:
    """Capture a screenshot of the current page."""
    return [
        {"type": "text", "text": "Screenshot of the current page:"},
        {"type": "image", "url": "https://example.com/page.png"},
    ]
```

동작은 다음과 같습니다.

- 반환값이 멀티모달 `content`가 있는 `ToolMessage`로 변환됩니다.
- 도구가 실행된 뒤 `message.content_blocks`를 사용해 정규화된 블록 리스트를 읽습니다.
- 모델이 반환하는 모달리티를 지원해야 합니다. 이미지, 오디오, 비디오를 반환하기 전에 [모델의 역량](https://docs.langchain.com/oss/python/integrations/chat)을 확인하세요.

블록 타입과 제공자별 요구 사항은 [멀티모달 메시지](messages.md#multimodal)를 참고하세요.

이미지나 혼합 콘텐츠를 반환하는 MCP 도구도 같은 방식으로 변환됩니다. [멀티모달 콘텐츠](mcp/tools.md#multimodal-content)를 참고하세요.

#### Command 반환하기

도구가 그래프 상태를 업데이트해야 할 때(예: 사용자 선호나 앱 상태 설정) [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환합니다.
`Command`가 현재 그래프를 대상으로 하면, 도구 호출 ID가 현재 도구 호출과 일치하는 `ToolMessage`를 업데이트에 포함하세요.
메시지 이력의 모든 도구 호출에는 대응하는 `ToolMessage`가 있어야 합니다.

`tool_call_id` 매개변수에는 `runtime.tool_call_id`를 사용하세요. `ToolNode`가 이 요구 사항을 강제합니다. 업데이트에 도구 호출과 일치하는 `ToolMessage`가 없으면 `ValueError`를 발생시킵니다.

```python
from langchain.messages import ToolMessage
from langchain.tools import ToolRuntime, tool
from langgraph.types import Command

@tool
def set_language(language: str, runtime: ToolRuntime) -> Command:
    """Set the preferred response language."""
    return Command(
        update={
            "preferred_language": language,
            "messages": [
                ToolMessage(
                    content=f"Language set to {language}.",
                    tool_call_id=runtime.tool_call_id,
                )
            ],
        }
    )
```

동작은 다음과 같습니다.

- 커맨드가 `update`를 사용해 상태를 업데이트합니다.
- 업데이트된 상태는 같은 실행의 이후 단계에서 사용할 수 있습니다.
- 병렬 도구 호출이 업데이트할 수 있는 필드에는 리듀서를 사용하세요.

도구가 데이터만 반환하는 것이 아니라 에이전트 상태도 변경할 때 사용하세요.

#### 도구에서 직접 반환하기

도구에 return direct를 설정하면 에이전트 루프를 단축합니다. 에이전트는 추가 처리를 위해 모델로 돌려보내지 않고 도구의 출력을 호출자에게 즉시 반환합니다.

```python
from langchain.agents import create_agent
from langchain.tools import tool
from langchain_openai import ChatOpenAI

@tool(return_direct=True)
def fetch_order_status(order_id: str) -> str:
    """Fetch the current status of a customer order."""
    # In production, query your order management system here
    return f"Order {order_id} is shipped and will arrive in 2 days."

agent = create_agent(
    ChatOpenAI(model="gpt-5.4-mini"),
    tools=[fetch_order_status],
)

result = agent.invoke({
    "messages": [{"role": "user", "content": "What is the status of order #12345?"}]
})
# The agent returns the tool output directly without another LLM call:
# "Order 12345 is shipped and will arrive in 2 days."
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/50a0b563-b620-4375-b80b-3ed67734bf8f/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.

동작은 다음과 같습니다.

- 도구는 정상적으로 실행되고 출력은 `ToolMessage`로 감싸집니다.
- 에이전트는 루프를 멈추고 추가 모델 호출 없이 도구의 출력을 최종 응답으로 반환합니다.
- **여러 병렬 도구 호출:** 모델이 한 단계에서 여러 도구를 호출하면 먼저 모두 실행됩니다. 모든 도구가 끝난 뒤, 그 배치의 **모든** 도구에 `return_direct=True`가 있을 때만 에이전트가 `END`로 라우팅합니다. 최종 응답에는 그 단계에서 호출된 모든 도구의 `ToolMessage` 출력이 포함됩니다.

다음의 경우에 사용하세요.

- 도구의 출력이 사용자에게 바로 보여 줄 수 있는 완전한 답일 때(예: 바로 표시할 수 있는 결과를 반환하는 조회).
- 추가 추론이 필요 없을 때 모델 호출을 한 번 줄이고 싶을 때.
- 결정적이고 수정되지 않은 출력이 필요할 때. 모델이 도구 결과를 바꿔 말하거나, 요약하거나, 그에 따라 행동할 수 없습니다.

!!! warning

    모델이 도구의 출력을 처리하지 않으므로, 결과에 추가 추론, 요약, 다른 도구 호출과의 연결이 필요한 도구에는 `return_direct=True`가 적합하지 않습니다.

!!! warning

    **섞인 병렬 호출:** 모델이 `return_direct=True`인 도구를 그렇지 않은 도구와 함께 호출하면, 에이전트는 그 단계 뒤에 종료하지 **않습니다**. 모델이 모든 결과를 바탕으로 추론할 수 있도록 배치의 모든 `ToolMessage`와 함께 모델로 다시 라우팅합니다. `return_direct`는 그 단계의 모든 도구 호출에 `return_direct=True`가 있을 때만 루프를 단축합니다.

#### return_direct와 함께 Command 반환하기

`return_direct=True`인 도구도 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환해 에이전트가 종료하기 전에 그래프 상태를 업데이트할 수 있습니다. 일반 반환값과 달리 `Command`는 `ToolMessage`로 자동 변환되지 않습니다. `Command`가 현재 그래프를 대상으로 하면(`graph`가 설정되지 않았거나 `None`), 도구 호출의 `tool_call_id`와 일치하는 `ToolMessage`를 `Command.update`에 포함하세요. 메시지 이력에서 모든 `AIMessage` 도구 호출에는 대응하는 `ToolMessage`가 있어야 하므로, 생략하면 `ToolNode`가 `ValueError`를 발생시킵니다.

```python
from langchain.messages import ToolMessage
from langchain.tools import ToolRuntime, tool
from langgraph.types import Command

@tool(return_direct=True)
def fetch_and_store_order(order_id: str, runtime: ToolRuntime) -> Command:
    """Fetch order status and store it in state."""
    status = f"Order {order_id} is shipped and will arrive in 2 days."
    return Command(
        update={
            "last_order_status": status,
            # Must include a ToolMessage so the message history stays valid
            "messages": [
                ToolMessage(
                    content=status,
                    tool_call_id=runtime.tool_call_id,
                )
            ],
        }
    )
```

대신 부모 그래프에 쓰려면 `graph=Command.PARENT`를 설정하세요. 이 경우 실행이 현재 그래프를 완전히 벗어나므로 `ToolMessage` 요구 사항이 적용되지 않습니다.

### 오류 처리

실패한 도구 호출을 재시도하거나 사용자 지정 오류 메시지를 반환하려면 LangChain 에이전트 [미들웨어](middleware/overview.md)로 도구 오류를 처리하세요.

=== "Google"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="google_genai:gemini-4-hydrogen",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "OpenAI"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "Anthropic"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="anthropic:claude-sonnet-5",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "OpenRouter"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="openrouter:z-ai/glm-5.2",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "Fireworks"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/glm-5p2",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "Baseten"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "Ollama"

    ```python
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model="ollama:north-mini-code-1.0",
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

=== "Vercel AI Gateway"

    ```python
    import os

    from langchain_openai import ChatOpenAI
    from collections.abc import Callable

    from langchain.agents import create_agent
    from langchain.agents.middleware import wrap_tool_call
    from langchain.messages import ToolMessage
    from langchain.tools.tool_node import ToolCallRequest

    gateway_model = ChatOpenAI(
        model="anthropic/claude-sonnet-5",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )

    @wrap_tool_call
    def handle_tool_errors(
        request: ToolCallRequest,
        handler: Callable[[ToolCallRequest], ToolMessage],
    ) -> ToolMessage:
        """Convert tool exceptions into ToolMessages the model can handle."""
        try:
            return handler(request)
        except Exception as e:
            return ToolMessage(
                content=f"Tool error: Please check your input and try again. ({e})",
                tool_call_id=request.tool_call["id"],
            )

    agent = create_agent(
        model=gateway_model,
        tools=[],
        middleware=[handle_tool_errors],
    )
    ```

### 상태 주입

도구는 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime)을 통해 그래프 상태에 접근합니다. 상태, 컨텍스트, 스토어, 스트리밍 API는 [컨텍스트 접근하기](#access-context)를 참고하세요.

```python
from langchain.tools import tool, ToolRuntime

@tool
def get_message_count(runtime: ToolRuntime) -> str:
    """Get the number of messages in the conversation."""
    messages = runtime.state["messages"]
    return f"There are {len(messages)} messages."
```

도구에서 상태, 컨텍스트, 장기 메모리에 접근하는 방법에 대한 자세한 내용은 [컨텍스트 접근하기](#access-context)를 참고하세요.

## 동적 도구 선택

동적 도구를 사용하면 에이전트가 사용할 수 있는 도구 집합이 처음에 모두 정의되지 않고 런타임에 수정됩니다. 모든 도구가 모든 상황에 적절한 것은 아닙니다. 도구가 너무 많으면 모델에 부담을 주고(컨텍스트 과부하) 오류가 늘어날 수 있으며, 너무 적으면 역량이 제한됩니다. 동적 도구 선택을 사용하면 인증 상태, 사용자 권한, 기능 플래그, 대화 단계에 따라 사용할 수 있는 도구 집합을 조정할 수 있습니다.

도구를 미리 알 수 있는지에 따라 두 가지 접근법이 있습니다.

=== "미리 등록한 도구 필터링"

    에이전트를 만드는 시점에 가능한 모든 도구를 알고 있다면, 미리 등록해 두고 상태, 권한, 컨텍스트에 따라 모델에 노출할 도구를 동적으로 필터링할 수 있습니다.

    === "상태"

        특정 대화 단계에 도달한 뒤에만 고급 도구를 활성화합니다.

        ```python
        from langchain.agents import create_agent
        from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
        from typing import Callable

        @wrap_model_call
        def state_based_tools(
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse]
        ) -> ModelResponse:
            """Filter tools based on conversation State."""
            # Read from State: check if user has authenticated
            state = request.state
            is_authenticated = state.get("authenticated", False)
            message_count = len(state["messages"])

            # Only enable sensitive tools after authentication
            if not is_authenticated:
                tools = [t for t in request.tools if t.name.startswith("public_")]
                request = request.override(tools=tools)
            elif message_count < 5:
                # Limit tools early in conversation
                tools = [t for t in request.tools if t.name != "advanced_search"]
                request = request.override(tools=tools)

            return handler(request)

        agent = create_agent(
            model="gpt-6.1-sol",
            tools=[public_search, private_search, advanced_search],
            middleware=[state_based_tools]
        )
        ```

    === "스토어"

        Store에 있는 사용자 선호나 기능 플래그에 따라 도구를 필터링합니다.

        ```python
        from dataclasses import dataclass
        from langchain.agents import create_agent
        from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse
        from typing import Callable
        from langgraph.store.memory import InMemoryStore

        @dataclass
        class Context:
            user_id: str

        @wrap_model_call
        def store_based_tools(
            request: ModelRequest,
            handler: Callable[[ModelRequest], ModelResponse]
        ) -> ModelResponse:
            """Filter tools based on Store preferences."""
            user_id = request.runtime.context.user_id

            # Read from Store: get user's enabled features
            store = request.runtime.store
            feature_flags = store.get(("features",), user_id)

            if feature_flags:
                enabled_features = feature_flags.value.get("enabled_tools", [])
                # Only include tools that are enabled for this user
                tools = [t for t in request.tools if t.name in enabled_features]
                request = request.override(tools=tools)

            return handler(request)

        agent = create_agent(
            model="gpt-6.1-sol",
            tools=[search_tool, analysis_tool, export_tool],
            middleware=[store_based_tools],
            context_schema=Context,
            store=InMemoryStore()
        )
        ```

    === "런타임 컨텍스트"

        Runtime Context의 사용자 권한에 따라 도구를 필터링합니다.

        `user_role`은 LangChain의 내장 필드가 아니라 `Context` 데이터클래스의 필드입니다.

        !!! note

            `ModelRequest[Context]`에는 `langchain>=1.2.9`가 필요합니다.

        ```python
        from collections.abc import Callable
        from dataclasses import dataclass

        from langchain.agents import create_agent
        from langchain.agents.middleware import ModelRequest, ModelResponse, wrap_model_call

        @dataclass
        class Context:
            user_role: str

        @wrap_model_call
        def context_based_tools(
            request: ModelRequest[Context],
            handler: Callable[[ModelRequest[Context]], ModelResponse]
        ) -> ModelResponse:
            """Filter tools based on Runtime Context permissions."""
            # Read from Runtime Context: get user role
            if request.runtime is None or request.runtime.context is None:
                # If no context provided, default to viewer (most restrictive)
                user_role = "viewer"
            else:
                user_role = request.runtime.context.user_role

            if user_role == "admin":
                # Admins get all tools
                pass
            elif user_role == "editor":
                # Editors can't delete
                tools = [t for t in request.tools if t.name != "delete_data"]
                request = request.override(tools=tools)
            else:
                # Viewers get read-only tools
                tools = [t for t in request.tools if t.name.startswith("read_")]
                request = request.override(tools=tools)

            return handler(request)

        agent = create_agent(
            model="gpt-6.1-sol",
            tools=[read_data, write_data, delete_data],
            middleware=[context_based_tools],
            context_schema=Context
        )

        # Invoke with runtime context
        result = agent.invoke(
            {"messages": [{"role": "user", "content": "Delete the records"}]},
            context=Context(user_role="viewer")
        )
        ```

    이 접근법은 다음의 경우에 가장 좋습니다.

    - 컴파일/시작 시점에 가능한 모든 도구를 알고 있을 때
    - 권한, 기능 플래그, 대화 상태에 따라 필터링하고 싶을 때
    - 도구는 정적이지만 사용 가능 여부가 동적일 때

    더 많은 예제는 [도구 동적으로 선택하기](middleware/custom.md#dynamically-selecting-tools)를 참고하세요.

=== "런타임 도구 등록"

    도구가 런타임에 발견되거나 만들어진다면(예: MCP 서버에서 불러오거나, 사용자 데이터에 따라 생성하거나, 원격 레지스트리에서 가져옴), 도구 등록과 실행 처리를 모두 동적으로 해야 합니다.

    런타임에 도구를 등록하려면 두 가지 미들웨어 훅을 사용합니다.

    1. `wrap_model_call`에서 모델 요청에 도구를 추가합니다.
    2. `wrap_tool_call`에서 도구 구현을 제공합니다.

    ```python
    from langchain.tools import tool
    from langchain.agents import create_agent
    from langchain.agents.middleware import AgentMiddleware, ModelRequest, ToolCallRequest

    # A tool that will be added dynamically at runtime
    @tool
    def calculate_tip(bill_amount: float, tip_percentage: float = 20.0) -> str:
        """Calculate the tip amount for a bill."""
        tip = bill_amount * (tip_percentage / 100)
        return f"Tip: ${tip:.2f}, Total: ${bill_amount + tip:.2f}"

    class DynamicToolMiddleware(AgentMiddleware):
        """Middleware that registers and handles dynamic tools."""

        def wrap_model_call(self, request: ModelRequest, handler):
            # Add dynamic tool to the request
            # This could be loaded from an MCP server, database, etc.
            updated = request.override(tools=[*request.tools, calculate_tip])
            return handler(updated)

        def wrap_tool_call(self, request: ToolCallRequest, handler):
            # Handle execution of the dynamic tool
            if request.tool_call["name"] == "calculate_tip":
                return handler(request.override(tool=calculate_tip))
            return handler(request)

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[get_weather],  # Only static tools registered here
        middleware=[DynamicToolMiddleware()],
    )

    # The agent can now use both get_weather AND calculate_tip
    result = agent.invoke({
        "messages": [{"role": "user", "content": "Calculate a 20% tip on $85"}]
    })
    ```

    이 접근법은 다음의 경우에 가장 좋습니다.

    - 도구가 런타임에 발견될 때(예: MCP 서버에서)
    - 사용자 데이터나 설정에 따라 도구가 동적으로 생성될 때
    - 외부 도구 레지스트리와 통합할 때

    에이전트는 런타임에 등록된 도구를 구현 없이 실행할 수 없으므로 도구 호출 훅이 필요합니다.

## 헤드리스 도구

어떤 도구는 프로세스 안이 아니라 **사용자의 앱이 실행되는 곳**(보통 브라우저)에서 실행되어야 합니다. **헤드리스 도구**(headless tool)는 이름, 설명, 인수 스키마를 담은 도구 정의로, **서버**에서 에이전트에 등록합니다. **구현**은 **클라이언트**에만 등록되며, 짧은 인터럽트/재개 핸드셰이크 뒤에 실행됩니다.

이는 함수 본문이 서버에서 실행되는 일반 도구와 다르고, 모델 제공자가 내장 도구를 원격으로 실행하는 [서버 측 도구 사용](#server-side-tool-use)과도 다릅니다.

### 헤드리스 도구를 사용할 시점

작업이 클라이언트에만 존재하는 **환경, 장치, UI**에 의존할 때 사용하세요. 예를 들면 다음과 같습니다.

- **브라우저 API:** Geolocation, IndexedDB, Clipboard, Canvas 2D, 파일 선택기, Battery API 등.
- **프라이버시와 지역성:** 데이터가 장치에 머무릅니다(예: IndexedDB의 로컬 "메모리").
- **지연 시간:** 순수한 로컬 작업에 서버 왕복이 추가되지 않습니다.
- **구조화되고 안전한 효과:** 임의의 코드를 `eval`에 보내는 대신 작고 타입이 지정된 도구를 여러 개 두는 편이 좋습니다(예: 캔버스 기본 요소마다 도구 하나).

### 패턴의 작동 방식

두 런타임 모두에서 모델에는 호출할 수 있는 일반 도구로 보이지만, 실제 실행은 서버 프로세스 바깥에서 일어납니다.

1. `langchain.tools`의 `tool(name=..., description=..., args_schema=...)`로 헤드리스 도구를 **정의합니다**. 헤드리스 도구는 스키마만 있고 프로세스 내 구현이 없습니다.
2. 모델이 평소처럼 호출할 수 있도록 그 도구를 `create_agent`나 LangGraph 그래프에 **등록합니다**.
3. 도구가 호출되면 인터럽트 페이로드를 **처리합니다**. 그래프는 로컬에서 실행하는 대신 `{"type": "tool", "tool_call": {"id", "name", "args"}}` 형태의 페이로드와 함께 일시 정지합니다.
4. 앱, 다른 서비스, 사람이 작업을 수행한 뒤 그래프를 **재개합니다**. 브라우저 기반 흐름에서는 프런트엔드에 같은 스키마를 두고 거기에 `.implement(...)`를 연결할 수 있습니다.

!!! info

    Python에서 `name`, `description`, `args_schema`만으로 `tool(...)`을 호출하면 LangChain은 `HeadlessTool`을 반환합니다. Python 쪽에는 `.implement()` API가 없습니다.

모델이 이런 도구를 호출하면 실행은 도구를 로컬에서 실행하지 않고 **중단**됩니다. 앱은 페이로드를 살펴보고, 알맞은 환경(예: 브라우저, 다른 서비스, 사람의 검토 단계)에서 작업을 수행한 다음, 도구 결과로 그래프를 **재개**할 수 있습니다. 지원되는 JS SDK 훅을 사용하면 훅이 헤드리스 도구 인터럽트를 감지하고, 일치하는 클라이언트 구현을 실행하고, 재개 커맨드를 제출해 줍니다.

선택적 **`onTool`** 콜백을 사용하면 스피너나 토스트 같은 UI 피드백을 위해 수명 주기 이벤트(`start`, `success`, `error`)를 관찰할 수 있습니다.

- **[헤드리스 도구 프런트엔드 패턴](frontend/headless-tools.md)**

    `useStream`으로 클라이언트에서 실행되는 스키마 전용 도구의 처음부터 끝까지의 예제를 확인하세요.

## 미리 만들어진 도구

LangChain은 웹 검색, 코드 해석, 데이터베이스 접근 등 흔한 작업을 위한 미리 만들어진 도구와 툴킷을 폭넓게 제공합니다. 바로 사용할 수 있는 이 도구들은 사용자 지정 코드를 작성하지 않고 에이전트에 직접 통합할 수 있습니다.

범주별로 정리된 사용 가능한 도구의 전체 목록은 [도구와 툴킷](https://docs.langchain.com/oss/python/integrations/tools) 통합 페이지를 참고하세요.

## MCP 서버의 도구

[Model Context Protocol(MCP)](https://modelcontextprotocol.io)은 애플리케이션이 언어 모델에 도구를 제공하는 방식을 표준화한 개방형 프로토콜입니다. 도구를 직접 작성하는 대신 MCP 서버에 연결하고, 서버가 알리는 도구를 다른 도구처럼 에이전트에 바로 전달할 수 있는 LangChain 도구로 변환합니다.

[`MCPAdapter`](https://reference.langchain.com/python/langchain/mcp/adapter/MCPAdapter)는 서버의 도구를 발견해 LangChain 도구로 변환합니다. 어댑터를 열고 `list_tools()`를 호출한 다음 결과를 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달하세요.

```python
from langchain.agents import create_agent
from langchain.mcp import MCPAdapter

async with MCPAdapter("https://example.com/mcp") as adapter:
    tools = await adapter.list_tools()
    agent = create_agent("claude-sonnet-4-6", tools)
```

!!! note

    `langchain.mcp` 네임스페이스에는 `langchain[mcp]>=1.4.0`이 필요하며 베타입니다. API가 변경될 수 있습니다.

전송 방식, 인증, 여러 서버, 도구 결과 처리는 [Model Context Protocol(MCP)](mcp/index.md)을 참고하세요.

## 서버 측 도구 사용

일부 채팅 모델에는 모델 제공자가 서버 측에서 실행하는 내장 도구가 있습니다. 도구 로직을 정의하거나 호스팅할 필요가 없는 웹 검색과 코드 인터프리터 같은 기능이 여기에 포함됩니다.

이러한 내장 도구를 활성화하고 사용하는 방법은 개별 [채팅 모델 통합 페이지](https://docs.langchain.com/oss/python/integrations/providers)와 [도구 호출 문서](models.md#server-side-tool-use)를 참고하세요.
