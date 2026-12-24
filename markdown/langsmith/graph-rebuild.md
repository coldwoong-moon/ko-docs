<!-- 원문: https://docs.langchain.com/langsmith/graph-rebuild | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임에 그래프 다시 빌드하기

ServerRuntime을 사용해 실행마다 다른 구성으로 그래프를 다시 빌드합니다.

새 실행을 위해 다른 구성으로 그래프를 다시 빌드해야 할 수 있습니다. 예를 들어 사용자의 자격 증명에 따라 다른 도구를 로드하고 싶을 수 있습니다. 이 안내에서는 `ServerRuntime`으로 이를 수행하는 방법을 설명합니다.

!!! note

    대부분의 경우 전체 그래프 구조를 동적으로 바꾸기보다 개별 노드 안에서 config에 따라 조건을 나누는 것이 사용자 지정에 가장 적합합니다. 이렇게 하면 테스트하고 관리하기가 더 쉽습니다.

## 사전 준비 사항

- 먼저 배포용 앱을 설정하는 [이 안내](setup-app-requirements-txt.md)를 확인하세요.
- `ServerRuntime`에는 `langgraph-api >= 0.7.31`과 `langgraph-sdk >= 0.3.5`가 필요합니다. 그 이전에는 그래프 팩토리가 `config: RunnableConfig` 인자 하나만 받았습니다.

## 그래프 정의하기

LLM을 호출해 응답을 사용자에게 반환하는 간단한 그래프가 있는 앱이 있다고 가정합시다. 앱의 파일 디렉터리는 다음과 같습니다.

```
my-app/
|-- langgraph.json
|-- my_project/
|   |-- __init__.py
|   |-- agents.py     # code for your graph
|-- pyproject.toml
```

그래프는 `agents.py`에 정의되어 있습니다.

### 다시 빌드하지 않는 경우

Agent Server를 배포하는 가장 일반적인 방법은 파일의 최상위 수준에 정의된 컴파일된 그래프 인스턴스를 참조하는 것입니다. 예시는 다음과 같습니다.

```python
# my_project/agents.py
from langgraph.graph import StateGraph, MessagesState, START

async def model(state: MessagesState):
    return {"messages": [{"role": "assistant", "content": "Hi, there!"}]}

graph_workflow = StateGraph(MessagesState)
graph_workflow.add_node("model", model)
graph_workflow.add_edge(START, "model")
agent = graph_workflow.compile()
```

서버가 그래프를 인식하게 하려면 LangGraph API 구성(`langgraph.json`)에서 [`CompiledStateGraph`](https://reference.langchain.com/python/langgraph/graph/state/CompiledStateGraph) 인스턴스가 들어 있는 변수의 경로를 지정해야 합니다. 예를 들면 다음과 같습니다.

```json
{
    "$schema": "https://langgra.ph/schema.json",
    "dependencies": ["."],
    "graphs": {
        "chat_agent": "my_project.agents:agent",
    }
}
```

### 다시 빌드하는 경우

새 실행마다 그래프를 다시 빌드하려면 그래프를 반환(또는 yield)하는 **팩토리 함수**를 제공합니다. 팩토리는 선택적으로 `ServerRuntime` 매개변수나 `RunnableConfig`를 받을 수 있습니다. 서버는 함수의 타입 어노테이션을 검사해 어떤 인자를 주입할지 결정하므로 올바른 타입 힌트를 포함해야 합니다. 서버의 큐 워커는 실행을 처리해야 할 때마다 팩토리 함수를 호출합니다. 이 함수는 상태를 업데이트하거나 읽거나 어시스턴트 스키마를 가져오는 일부 다른 엔드포인트에서도 호출됩니다. `ServerRuntime`은 어떤 컨텍스트에서 호출되었는지 알려 줍니다.

!!! note

    `ServerRuntime`은 [베타](https://docs.langchain.com/langsmith/release-stages) 단계이며 이후 릴리스에서 바뀔 수 있습니다.

#### 단순 팩토리

가장 단순한 형태는 컴파일된 그래프를 반환하는 일반 `async def`입니다.

```python
from langchain_openai import ChatOpenAI
from langgraph.graph import START, StateGraph
from langchain_core.runnables import RunnableConfig
from langgraph_sdk.runtime import ServerRuntime

from my_agent.utils.state import AgentState

model = ChatOpenAI(model="gpt-6.1-sol")

def make_graph_for_user(user_id: str):
    """Build a graph customized per user."""
    graph_workflow = StateGraph(AgentState)

    async def call_model(state):
        return {"messages": [await model.ainvoke(state["messages"])]}

    graph_workflow.add_node("agent", call_model)
    graph_workflow.add_edge(START, "agent")
    return graph_workflow.compile()

async def make_graph(config: RunnableConfig, runtime: ServerRuntime):
    user = runtime.ensure_user()
    return make_graph_for_user(user.identity)
```

#### 컨텍스트 관리자 팩토리

리소스를 설정하고 정리해야 한다면(데이터베이스 연결, MCP 도구 로드 등) 비동기 컨텍스트 관리자를 사용합니다. `runtime.execution_runtime`으로 그래프가 실제 실행을 위해 호출되는지, 아니면 인트로스펙션(스키마, 시각화)만을 위해 호출되는지 확인합니다.

```python
import contextlib

from langchain_openai import ChatOpenAI
from langgraph.graph import START, StateGraph
from langchain_core.runnables import RunnableConfig
from langgraph_sdk.runtime import ServerRuntime

from my_agent.utils.state import AgentState

model = ChatOpenAI(model="gpt-6.1-sol")

def make_agent_graph(tools: list):
    """Make a simple LLM agent."""
    graph_workflow = StateGraph(AgentState)
    bound = model.bind_tools(tools)

    async def call_model(state):
        return {"messages": [await bound.ainvoke(state["messages"])]}

    graph_workflow.add_node("agent", call_model)
    graph_workflow.add_edge(START, "agent")
    return graph_workflow.compile()

@contextlib.asynccontextmanager
async def make_graph(runtime: ServerRuntime):
    if ert := runtime.execution_runtime:
        # Only set up expensive resources during actual execution.
        # Introspection calls (get_schema, get_graph, ...) skip this.
        mcp_tools = await connect_mcp(ert.ensure_user())  # your setup logic
        yield make_agent_graph(tools=mcp_tools)
        await disconnect_mcp()  # your teardown logic
    else:
        # For schema/state reads, return a graph with the same
        # topology but no expensive resource setup.
        yield make_agent_graph(tools=[])
```

마지막으로 `langgraph.json`에 팩토리의 경로를 지정합니다.

```json
{
    "$schema": "https://langgra.ph/schema.json",
    "dependencies": ["."],
    "graphs": {
        "chat_agent": "my_project.agents:make_graph",
    }
}
```

## ServerRuntime 레퍼런스

팩토리 함수는 다음 속성을 가진 `ServerRuntime` 인스턴스를 받습니다.

| 속성 | 타입 | 설명 |
|---|---|---|
| `access_context` | `str` | 팩토리가 호출된 이유: `"threads.create_run"`, `"threads.update"`, `"threads.read"`, `"assistants.read"` 중 하나입니다. |
| `user` | `BaseUser \| None` | 인증된 사용자이며, [사용자 지정 인증](custom-auth.md)이 구성되지 않았으면 `None`입니다. |
| `store` | `BaseStore` | 지속성과 메모리를 위한 저장소 인스턴스입니다. |

**메서드:**

| 메서드 | 설명 |
|---|---|
| `ensure_user()` | 인증된 사용자를 반환합니다. 사용자가 제공되지 않으면 `PermissionError`를 발생시킵니다. |
| `execution_runtime` | `access_context`가 `"threads.create_run"`이면 실행 런타임을 반환하고, 그렇지 않으면 `None`을 반환합니다. 실행 중에만 비용이 큰 리소스를 조건부로 설정할 때 사용합니다. |

### 접근 컨텍스트

서버는 실행을 처리할 때뿐 아니라 여러 컨텍스트에서 팩토리를 호출합니다. 모든 컨텍스트에서 반환되는 그래프는 **같은 토폴로지**(노드, 엣지, 상태 스키마)를 가져야 합니다. 쓰기 컨텍스트(`threads.create_run`, `threads.update`)에서 토폴로지가 일치하지 않으면 상태가 잘못 업데이트될 수 있습니다. 읽기 컨텍스트(`threads.read`, `assistants.read`)에서 일치하지 않으면 보고되는 대기 중인 태스크, 스키마, 시각화에 영향을 주지만 데이터가 손상되지는 않습니다. 그래프 구조를 바꾸지 않고 비용이 큰 리소스를 조건부로 설정하려면 `execution_runtime`을 사용하세요.

| 컨텍스트 | 설명 |
|---|---|
| `threads.create_run` | 전체 그래프 실행입니다. `execution_runtime`을 사용할 수 있습니다. |
| `threads.update` | `aupdate_state`를 통한 상태 업데이트입니다. 노드 함수를 실행하지는 않지만 대기 중인 태스크를 바꿀 수 있습니다. |
| `threads.read` | `aget_state` / `aget_state_history`를 통한 상태 읽기입니다. |
| `assistants.read` | 시각화, MCP, A2A 등을 위한 스키마 및 그래프 인트로스펙션입니다. |

## 그래프별로 트레이싱 사용자 지정하기

팩토리 함수를 사용해 특정 그래프의 트레이싱을 사용자 지정하거나 비활성화할 수 있습니다. 예제는 [조건부 트레이싱: 배포된 에이전트의 트레이싱 사용자 지정하기](conditional-tracing.md#customize-tracing-in-deployed-agents)를 참고하세요.

자세한 내용은 [LangGraph API 구성 파일](cli.md#configuration-file)을 참고하세요.
