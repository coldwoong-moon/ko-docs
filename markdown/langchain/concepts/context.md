<!-- 원문: https://docs.langchain.com/oss/python/concepts/context | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 컨텍스트 개요

**컨텍스트 엔지니어링**은 AI 애플리케이션이 작업을 수행할 수 있도록 알맞은 정보와 도구를 알맞은 형식으로 제공하는 동적 시스템을 만드는 실천 방법입니다. 컨텍스트는 두 가지 핵심 차원으로 특징지을 수 있습니다.

1. **변경 가능성** 기준:

    * **정적 컨텍스트**: 실행 중에 바뀌지 않는 불변 데이터(예: 사용자 메타데이터, 데이터베이스 연결, 도구)
    * **동적 컨텍스트**: 애플리케이션이 실행되면서 변화하는 변경 가능한 데이터(예: 대화 이력, 중간 결과, 도구 호출 관찰 결과)

2. **수명** 기준:

    * **런타임 컨텍스트**: 단일 실행이나 호출로 범위가 한정된 데이터
    * **대화 간 컨텍스트**: 여러 대화나 세션에 걸쳐 유지되는 데이터

!!! tip

    런타임 컨텍스트는 코드를 실행하는 데 필요한 데이터와 의존성인 로컬 컨텍스트를 가리킵니다. 다음을 가리키는 것이 **아닙니다**.

    * LLM의 프롬프트에 전달되는 데이터인 LLM 컨텍스트.
    * LLM에 전달할 수 있는 최대 토큰 수인 "컨텍스트 윈도".

    런타임 컨텍스트는 의존성 주입의 한 형태이며 LLM 컨텍스트를 최적화하는 데 사용할 수 있습니다. 데이터베이스 연결, 사용자 ID, API 클라이언트 같은 의존성을 하드코딩하지 않고 런타임에 도구와 노드에 제공할 수 있습니다. 예를 들어 런타임 컨텍스트의 사용자 메타데이터를 사용해 사용자 선호를 가져와 컨텍스트 윈도에 넣을 수 있습니다.

LangGraph는 변경 가능성과 수명 차원을 결합해 컨텍스트를 관리하는 세 가지 방법을 제공합니다.

| 컨텍스트 종류                                                                                | 설명                                            | 변경 가능성 | 수명           | 접근 방법                           |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------- | ------------------ | --------------------------------------- |
| [**정적 런타임 컨텍스트**](#static-runtime-context)                                       | 시작할 때 전달되는 사용자 메타데이터, 도구, DB 연결 | 정적     | 단일 실행         | `invoke`/`stream`의 `context` 인수 |
| [**동적 런타임 컨텍스트(상태)**](#dynamic-runtime-context)                             | 단일 실행 중에 변화하는 변경 가능한 데이터          | 동적    | 단일 실행         | LangGraph 상태 객체                  |
| [**동적 대화 간 컨텍스트(스토어)**](#dynamic-cross-conversation-context)       | 여러 대화가 공유하는 영속 데이터            | 동적    | 대화 간 | LangGraph 스토어                         |

## 정적 런타임 컨텍스트

**정적 런타임 컨텍스트**는 실행을 시작할 때 `invoke`/`stream`의 `context` 인수로 애플리케이션에 전달되는 사용자 메타데이터, 도구, 데이터베이스 연결 같은 불변 데이터를 나타냅니다. 이 데이터는 실행 중에 바뀌지 않습니다.

```python hl_lines="7"
@dataclass
class ContextSchema:
    user_name: str

graph.invoke(
    {"messages": [{"role": "user", "content": "hi!"}]},
    context={"user_name": "John Smith"}
)
```

=== "에이전트 프롬프트"

    ```python hl_lines="10 11 24"
    from dataclasses import dataclass
    from langchain.agents import create_agent
    from langchain.agents.middleware import dynamic_prompt, ModelRequest

    @dataclass
    class ContextSchema:
        user_name: str

    @dynamic_prompt
    def personalized_prompt(request: ModelRequest) -> str:
        user_name = request.runtime.context.user_name
        return f"You are a helpful assistant. Address the user as {user_name}."

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[get_weather],
        middleware=[personalized_prompt],
        context_schema=ContextSchema
    )

    agent.invoke(
        {"messages": [{"role": "user", "content": "what is the weather in sf"}]},
        context=ContextSchema(user_name="John Smith")
    )
    ```

    자세한 내용은 [에이전트](../agents.md)를 참고하세요.

=== "워크플로 노드"

    ```python hl_lines="3"
    from langgraph.runtime import Runtime

    def node(state: State, runtime: Runtime[ContextSchema]):
        user_name = runtime.context.user_name
        ...
    ```

    * 자세한 내용은 [Graph API](https://docs.langchain.com/oss/python/langgraph/graph-api-nodes#add-runtime-configuration)를 참고하세요.

=== "도구에서"

    ```python hl_lines="7"
    from langchain.tools import tool, ToolRuntime

    @tool
    def get_user_email(runtime: ToolRuntime[ContextSchema]) -> str:
        """Retrieve user information based on user ID."""
        # simulate fetching user info from a database
        email = get_user_email_from_db(runtime.context.user_name)
        return email
    ```

    자세한 내용은 [도구 호출 안내서](../tools.md#context)를 참고하세요.

!!! tip

    `Runtime` 객체를 사용해 정적 컨텍스트와 활성 스토어, 스트림 라이터 같은 기타 유틸리티에 접근할 수 있습니다.
    자세한 내용은 [`Runtime`](https://reference.langchain.com/python/langgraph/runtime/Runtime) 문서를 참고하세요.

## 동적 런타임 컨텍스트

**동적 런타임 컨텍스트**는 단일 실행 중에 변화할 수 있고 LangGraph 상태 객체로 관리되는 변경 가능한 데이터를 나타냅니다. 대화 이력, 중간 결과, 도구나 LLM 출력에서 도출된 값이 포함됩니다. LangGraph에서 상태 객체는 실행 중에 [단기 메모리](memory.md) 역할을 합니다.

=== "에이전트에서"

    다음 예제는 상태를 에이전트 **프롬프트**에 통합하는 방법을 보여 줍니다.

    에이전트의 **도구**도 상태에 접근할 수 있으며, 필요에 따라 상태를 읽거나 업데이트할 수 있습니다. 자세한 내용은 [도구 호출 안내서](../tools.md#short-term-memory-state)를 참고하세요.

    ```python hl_lines="6 9 10 17 18"
    from langchain.agents import create_agent
    from langchain.agents.middleware import dynamic_prompt, ModelRequest
    from langchain.agents import AgentState

    class CustomState(AgentState):
        user_name: str

    @dynamic_prompt
    def personalized_prompt(request: ModelRequest) -> str:
        user_name = request.state.get("user_name", "User")
        return f"You are a helpful assistant. User's name is {user_name}"

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[...],
        state_schema=CustomState,
        middleware=[personalized_prompt],
    )

    agent.invoke({
        "messages": "hi!",
        "user_name": "John Smith"
    })
    ```

=== "워크플로에서"

    ```python hl_lines="5 9 12 13"
    from typing_extensions import TypedDict
    from langchain.messages import AnyMessage
    from langgraph.graph import StateGraph

    class CustomState(TypedDict):
        messages: list[AnyMessage]
        extra_field: int

    def node(state: CustomState):
        messages = state["messages"]
        ...
        return {
            "extra_field": state["extra_field"] + 1
        }

    builder = StateGraph(State)
    builder.add_node(node)
    builder.set_entry_point("node")
    graph = builder.compile()
    ```

!!! tip

    **메모리 켜기**
    메모리를 활성화하는 방법에 대한 자세한 내용은 [메모리 안내서](https://docs.langchain.com/oss/python/langgraph/add-memory)를 참고하세요. 에이전트의 상태를 여러 호출에 걸쳐 유지할 수 있는 강력한 기능입니다. 활성화하지 않으면 상태의 범위는 단일 실행으로 한정됩니다.

## 동적 대화 간 컨텍스트

**동적 대화 간 컨텍스트**는 여러 대화나 세션에 걸쳐 있고 LangGraph 스토어로 관리되는 영속적이고 변경 가능한 데이터를 나타냅니다. 사용자 프로필, 선호, 과거 상호작용이 포함됩니다. LangGraph 스토어는 여러 실행에 걸쳐 [장기 메모리](memory.md#long-term-memory) 역할을 합니다. 영속적인 사실(예: 사용자 프로필, 선호, 이전 상호작용)을 읽거나 업데이트하는 데 사용할 수 있습니다.

## 더 알아보기

- [메모리 개념 개요](memory.md)
- [LangChain의 단기 메모리](../short-term-memory.md)
- [LangGraph의 메모리](https://docs.langchain.com/oss/python/langgraph/add-memory)
