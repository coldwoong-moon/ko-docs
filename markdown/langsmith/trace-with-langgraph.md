<!-- 원문: https://docs.langchain.com/langsmith/trace-with-langgraph | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph 에이전트 추적하기

LangSmith는 LangGraph(Python 및 JS)와 매끄럽게 통합되어, LangChain 모듈을 사용하든 다른 SDK를 사용하든 에이전트를 추적하도록 돕습니다.

!!! note

    트레이스를 보내기 전에 한 번 [에이전트를 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)으로 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 LangGraph 애플리케이션에 LangSmith 추적을 추가하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## LangChain과 함께 사용하기

LangGraph 안에서 LangChain 모듈을 사용한다면 환경 변수 몇 개만 설정하면 추적이 활성화됩니다.

이 안내는 기본 예제를 살펴봅니다. 설정에 대한 더 자세한 정보는 [LangChain 추적하기](trace-with-langchain.md) 안내를 참고하세요.

### 1. 설치

Python과 JS용 LangGraph 라이브러리와 OpenAI 통합을 설치합니다(아래 코드 조각에서 OpenAI 통합을 사용합니다).

사용할 수 있는 패키지의 전체 목록은 [LangChain Python 문서](https://docs.langchain.com/oss/python/integrations/providers/overview)와 [LangChain JS 문서](https://docs.langchain.com/oss/javascript/integrations/providers/overview)를 참고하세요.

=== "pip"

    ```bash
    pip install langchain_openai langgraph
    ```

### 2. 환경 설정하기

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
# This example uses OpenAI, but you can use any LLM provider of choice
export OPENAI_API_KEY=<your-openai-api-key>
# For LangSmith API keys linked to multiple workspaces, set the LANGSMITH_WORKSPACE_ID environment variable to specify which workspace to use.
export LANGSMITH_WORKSPACE_ID=<your-workspace-id>
```

!!! note

    계정이 US(기본값)가 아닌 다른 리전에 있다면 `LANGSMITH_ENDPOINT`도 해당 리전의 API URL로 설정하세요. 설정하지 않으면 API 키가 인식되지 않아 요청 인증에 실패합니다.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |
    | Azure US | `https://azure.api.smith.langchain.com` |

    예를 들어 EU 계정은 `export LANGSMITH_ENDPOINT="https://eu.api.smith.langchain.com"`을 사용합니다.

!!! info

    서버리스가 아닌 환경에서 LangChain.js와 LangSmith를 함께 사용한다면 지연 시간을 줄이기 위해 다음도 명시적으로 설정하는 것이 좋습니다.

    `export LANGCHAIN_CALLBACKS_BACKGROUND=true`

    서버리스 환경이라면 함수가 끝나기 전에 추적이 완료되도록 반대로 설정하는 것이 좋습니다.

    `export LANGCHAIN_CALLBACKS_BACKGROUND=false`

    자세한 내용은 이 [LangChain.js 안내](trace-with-langchain.md#ensure-all-traces-are-submitted-before-exiting)를 참고하세요.

### 3. 트레이스 기록하기

환경을 설정한 뒤에는 평소처럼 LangChain 러너블을 호출할 수 있습니다. LangSmith가 알맞은 추적 설정을 추론합니다.

=== "Python"

    ```python
    from typing import Literal

    from langchain.messages import HumanMessage
    from langchain.tools import tool
    from langchain_openai import ChatOpenAI
    from langgraph.graph import MessagesState, StateGraph
    from langgraph.prebuilt import ToolNode

    @tool
    def search(query: str):
        """Call to surf the web."""
        if "sf" in query.lower() or "san francisco" in query.lower():
            return "It's 60 degrees and foggy."
        return "It's 90 degrees and sunny."

    tools = [search]
    tool_node = ToolNode(tools)

    model = ChatOpenAI(model="gpt-6-luna").bind_tools(tools)

    def should_continue(state: MessagesState) -> Literal["tools", "__end__"]:
        messages = state["messages"]
        last_message = messages[-1]
        if last_message.tool_calls:
            return "tools"
        return "__end__"

    def call_model(state: MessagesState):
        messages = state["messages"]
        # Invoking `model` will automatically infer the correct tracing context
        response = model.invoke(messages)
        return {"messages": [response]}

    workflow = StateGraph(MessagesState)
    workflow.add_node("agent", call_model)
    workflow.add_node("tools", tool_node)
    workflow.add_edge("__start__", "agent")
    workflow.add_conditional_edges(
        "agent",
        should_continue,
    )
    workflow.add_edge("tools", "agent")

    app = workflow.compile()

    final_state = app.invoke(
        {"messages": [HumanMessage(content="what is the weather in sf")]},
        config={"configurable": {"thread_id": 42}},
    )

    print(final_state["messages"][-1].content)
    ```

### 트레이스 보기

[LangSmith](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동한 다음 환경을 선택합니다. 테이블에서 실행을 클릭해 측면 패널을 엽니다. 자세한 내용은 [트레이스 보기](view-traces.md)를 참고하세요.

**Details 보기**

측면 패널 위쪽에서 **Details**로 전환하면(또는 `D`를 누르면) 실행 트리, 입력, 출력, 소요 시간, 메타데이터를 살펴볼 수 있습니다.

**Trajectory 보기**

**Trajectory**로 전환하면(또는 `T`를 누르면) 대화를 사용자 메시지, 모델 응답, 도구 호출 순으로 볼 수 있습니다.

## LangChain 없이 사용하기

LangGraph 안에서 다른 SDK나 사용자 지정 함수를 사용한다면 [적절하게 감싸거나 데코레이트해야](annotate-code.md#use-traceable-traceable) 합니다(Python에서는 `@traceable` 데코레이터, JS에서는 `traceable` 함수, SDK에는 `wrap_openai` 같은 것을 사용). 그러면 LangSmith가 감싼 메서드의 트레이스를 자동으로 중첩합니다.

다음은 예제입니다. 자세한 내용은 이 페이지도 참고할 수 있습니다.

### 1. 설치

Python과 JS용 LangGraph 라이브러리와 OpenAI SDK를 설치합니다(아래 코드 조각에서 OpenAI 통합을 사용합니다).

=== "pip"

    ```bash
    pip install openai langsmith langgraph
    ```

### 2. 환경 설정하기

```bash
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=<your-api-key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
# This example uses OpenAI, but you can use any LLM provider of choice
export OPENAI_API_KEY=<your-openai-api-key>
```

!!! note

    계정이 US(기본값)가 아닌 다른 리전에 있다면 `LANGSMITH_ENDPOINT`도 해당 리전의 API URL로 설정하세요. 설정하지 않으면 API 키가 인식되지 않아 요청 인증에 실패합니다.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |
    | Azure US | `https://azure.api.smith.langchain.com` |

    예를 들어 EU 계정은 `export LANGSMITH_ENDPOINT="https://eu.api.smith.langchain.com"`을 사용합니다.

!!! info

    서버리스가 아닌 환경에서 LangChain.js와 LangSmith를 함께 사용한다면 지연 시간을 줄이기 위해 다음도 명시적으로 설정하는 것이 좋습니다.

    `export LANGCHAIN_CALLBACKS_BACKGROUND=true`

    서버리스 환경이라면 함수가 끝나기 전에 추적이 완료되도록 반대로 설정하는 것이 좋습니다.

    `export LANGCHAIN_CALLBACKS_BACKGROUND=false`

    자세한 내용은 이 [LangChain.js 안내](trace-with-langchain.md#ensure-all-traces-are-submitted-before-exiting)를 참고하세요.

### 3. 트레이스 기록하기

TypeScript 예제에는 `langsmith>=0.1.39`와 `@langchain/langgraph>=0.0.31`이 필요합니다.

환경을 설정한 뒤 추적하려는 [사용자 지정 함수/SDK를 감싸거나 데코레이트하세요](annotate-code.md#use-traceable-traceable). 그러면 LangSmith가 알맞은 추적 설정을 추론합니다.

=== "Python"

    ```python
    import json
    import operator
    from typing import Annotated, Literal, TypedDict

    import openai
    from langgraph.graph import StateGraph
    from langsmith.wrappers import wrap_openai

    from langsmith import traceable

    class State(TypedDict):
        messages: Annotated[list, operator.add]

    tool_schema = {
        "type": "function",
        "function": {
            "name": "search",
            "description": "Call to surf the web.",
            "parameters": {
                "type": "object",
                "properties": {"query": {"type": "string"}},
                "required": ["query"],
            },
        },
    }

    # Decorating the tool function will automatically trace it with the correct context
    @traceable(run_type="tool", name="Search Tool")
    def search(query: str):
        """Call to surf the web."""
        if "sf" in query.lower() or "san francisco" in query.lower():
            return "It's 60 degrees and foggy."
        return "It's 90 degrees and sunny."

    tools = [search]

    def call_tools(state):
        function_name_to_function = {"search": search}
        messages = state["messages"]
        tool_call = messages[-1]["tool_calls"][0]
        function_name = tool_call["function"]["name"]
        function_arguments = tool_call["function"]["arguments"]
        arguments = json.loads(function_arguments)
        function_response = function_name_to_function[function_name](**arguments)
        tool_message = {
            "tool_call_id": tool_call["id"],
            "role": "tool",
            "name": function_name,
            "content": function_response,
        }
        return {"messages": [tool_message]}

    wrapped_client = wrap_openai(openai.Client())

    def should_continue(state: State) -> Literal["tools", "__end__"]:
        messages = state["messages"]
        last_message = messages[-1]
        if last_message["tool_calls"]:
            return "tools"
        return "__end__"

    def call_model(state: State):
        messages = state["messages"]
        # Calling the wrapped client will automatically infer the correct tracing context
        response = wrapped_client.chat.completions.create(
            # GPT-6 models reject function tools on chat completions unless reasoning is disabled.
            messages=messages,
            model="gpt-6-luna",
            tools=[tool_schema],
            reasoning_effort="none",
        )
        raw_tool_calls = response.choices[0].message.tool_calls
        tool_calls = (
            [tool_call.to_dict() for tool_call in raw_tool_calls] if raw_tool_calls else []
        )
        response_message = {
            "role": "assistant",
            "content": response.choices[0].message.content,
            "tool_calls": tool_calls,
        }
        return {"messages": [response_message]}

    workflow = StateGraph(State)
    workflow.add_node("agent", call_model)
    workflow.add_node("tools", call_tools)
    workflow.add_edge("__start__", "agent")
    workflow.add_conditional_edges(
        "agent",
        should_continue,
    )
    workflow.add_edge("tools", "agent")

    app = workflow.compile()

    final_state = app.invoke(
        {"messages": [{"role": "user", "content": "what is the weather in sf"}]}
    )

    final_state["messages"][-1]["content"]
    ```

### 트레이스 보기

[LangSmith](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동한 다음 환경을 선택합니다. 테이블에서 실행을 클릭해 측면 패널을 엽니다. 자세한 내용은 [트레이스 보기](view-traces.md)를 참고하세요.

**Details 보기**

측면 패널 위쪽에서 **Details**로 전환하면(또는 `D`를 누르면) 실행 트리, 입력, 출력, 소요 시간, 메타데이터를 살펴볼 수 있습니다.

**Trajectory 보기**

**Trajectory**로 전환하면(또는 `T`를 누르면) 대화를 사용자 메시지, 모델 응답, 도구 호출 순으로 볼 수 있습니다.
