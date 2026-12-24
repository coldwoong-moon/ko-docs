<!-- 원문: https://docs.langchain.com/langsmith/evaluate-graph | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 그래프를 평가하는 방법

!!! info

    [langgraph](https://docs.langchain.com/oss/python/langgraph/overview)

`langgraph`는 LLM으로 상태를 저장하는 다중 행위자 애플리케이션을 만드는 라이브러리로, 에이전트와 다중 에이전트 워크플로를 만드는 데 사용됩니다. 한 번의 호출에 많은 LLM 호출이 포함될 수 있고 어떤 LLM 호출이 이루어지는지가 앞선 호출의 출력에 따라 달라질 수 있으므로 `langgraph` 그래프를 평가하는 것은 어려울 수 있습니다. 이 안내에서는 그래프와 그래프 노드를 `evaluate()` / `aevaluate()`에 전달하는 방법에 집중합니다. 에이전트를 만들 때의 평가 기법과 모범 사례는 [LangSmith 평가 문서](evaluation.md)를 참고하세요.

## 엔드투엔드 평가

가장 일반적인 평가 유형은 각 예제 입력에 대한 최종 그래프 출력을 평가하는 엔드투엔드 평가입니다.

### 그래프 정의하기

먼저 간단한 ReACT 에이전트를 만들어 보겠습니다.

```python
from typing import Annotated, Literal, TypedDict
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langgraph.prebuilt import ToolNode
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages

class State(TypedDict):
    # Messages have the type "list". The 'add_messages' function
    # in the annotation defines how this state key should be updated
    # (in this case, it appends messages to the list, rather than overwriting them)
    messages: Annotated[list, add_messages]

# Define the tools for the agent to use
@tool
def search(query: str) -> str:
    """Call to surf the web."""
    # This is a placeholder, but don't tell the LLM that...
    if "sf" in query.lower() or "san francisco" in query.lower():
        return "It's 60 degrees and foggy."
    return "It's 90 degrees and sunny."

tools = [search]
tool_node = ToolNode(tools)
model = init_chat_model("claude-sonnet-4-6").bind_tools(tools)

# Define the function that determines whether to continue or not
def should_continue(state: State) -> Literal["tools", END]:
    messages = state['messages']
    last_message = messages[-1]

    # If the LLM makes a tool call, then we route to the "tools" node
    if last_message.tool_calls:
        return "tools"

    # Otherwise, we stop (reply to the user)
    return END

# Define the function that calls the model
def call_model(state: State):
    messages = state['messages']
    response = model.invoke(messages)

    # We return a list, because this will get added to the existing list
    return {"messages": [response]}

# Define a new graph
workflow = StateGraph(State)

# Define the two nodes we will cycle between
workflow.add_node("agent", call_model)
workflow.add_node("tools", tool_node)

# Set the entrypoint as 'agent'
# This means that this node is the first one called
workflow.add_edge(START, "agent")

# We now add a conditional edge
workflow.add_conditional_edges(
    # First, we define the start node. We use 'agent'.
    # This means these are the edges taken after the 'agent' node is called.
    "agent",
    # Next, we pass in the function that will determine which node is called next.
    should_continue,
)

# We now add a normal edge from 'tools' to 'agent'.
# This means that after 'tools' is called, 'agent' node is called next.
workflow.add_edge("tools", 'agent')

# Finally, we compile it!
# This compiles it into a LangChain Runnable,
# meaning you can use it as you would any other runnable.
# Note that we're (optionally) passing the memory when compiling the graph
app = workflow.compile()
```

### 데이터셋 만들기

질문과 예상 응답으로 구성된 간단한 데이터셋을 만들어 보겠습니다.

```python
from langsmith import Client

questions = [
    "what's the weather in sf",
    "what's the weather in san fran",
    "what's the weather in tangier"
]

answers = [
    "It's 60 degrees and foggy.",
    "It's 60 degrees and foggy.",
    "It's 90 degrees and sunny.",
]

ls_client = Client()
dataset = ls_client.create_dataset("weather agent")
ls_client.create_examples(
    inputs=[{"question": q} for q in questions],
    outputs=[{"answer": a} for a in answers],
    dataset_id=dataset.id,
)
```

### 평가자 만들기

그리고 간단한 평가자를 만듭니다.

`langsmith>=0.2.0`이 필요합니다.

```python
judge_llm = init_chat_model("gpt-6.1-sol")

async def correct(outputs: dict, reference_outputs: dict) -> bool:
    instructions = (
        "Given an actual answer and an expected answer, determine whether"
        " the actual answer contains all of the information in the"
        " expected answer. Respond with 'CORRECT' if the actual answer"
        " does contain all of the expected information and 'INCORRECT'"
        " otherwise. Do not include anything else in your response."
    )
    # Our graph outputs a State dictionary, which in this case means
    # we'll have a 'messages' key and the final message should
    # be our actual answer.
    actual_answer = outputs["messages"][-1].content
    expected_answer = reference_outputs["answer"]
    user_msg = (
        f"ACTUAL ANSWER: {actual_answer}"
        f"\n\nEXPECTED ANSWER: {expected_answer}"
    )
    response = await judge_llm.ainvoke(
        [
            {"role": "system", "content": instructions},
            {"role": "user", "content": user_msg}
        ]
    )
    return response.content.upper() == "CORRECT"
```

### 평가 실행하기

이제 평가를 실행하고 결과를 살펴볼 수 있습니다. 예제에 저장된 형식의 입력을 받을 수 있도록 그래프 함수를 감싸기만 하면 됩니다.

!!! note

    모든 그래프 노드가 동기 함수로 정의되어 있다면 `evaluate`나 `aevaluate`를 사용할 수 있습니다. 비동기로 정의된 노드가 하나라도 있으면 `aevaluate`를 사용해야 합니다

`langsmith>=0.2.0`이 필요합니다.

```python
import asyncio
from langsmith import aevaluate

def example_to_state(inputs: dict) -> dict:
  return {"messages": [{"role": "user", "content": inputs['question']}]}

# We use LCEL declarative syntax here.
# Remember that langgraph graphs are also langchain runnables.
target = example_to_state | app

async def main():
    experiment_results = await aevaluate(
        target,
        data="weather agent",
        evaluators=[correct],
        max_concurrency=4,  # optional
        experiment_prefix="claude-sonnet-4-6-baseline",  # optional
        metadata={  # optional, used to populate model/prompt/tool columns in UI
            "models": "anthropic:claude-sonnet-4-6",
            "tools": [{"name": "search", "description": "Call to surf the web."}],
        },
    )
    print(experiment_results)

asyncio.run(main())
```

## 중간 단계 평가하기

에이전트의 최종 출력뿐 아니라 거쳐 간 중간 단계를 평가하는 것도 유용한 경우가 많습니다. `langgraph`의 장점은 그래프의 출력이 상태 객체이고, 거쳐 간 중간 단계에 대한 정보를 이미 담고 있는 경우가 많다는 것입니다. 보통 상태의 메시지를 보는 것만으로 관심 있는 것을 평가할 수 있습니다. 예를 들어 메시지를 보고 모델이 첫 단계로 'search' 도구를 호출했는지 단언할 수 있습니다.

`langsmith>=0.2.0`이 필요합니다.

```python
def right_tool(outputs: dict) -> bool:
    tool_calls = outputs["messages"][1].tool_calls
    return bool(tool_calls and tool_calls[0]["name"] == "search")

async def main():
    experiment_results = await aevaluate(
        target,
        data="weather agent",
        evaluators=[correct, right_tool],
        max_concurrency=4,  # optional
        experiment_prefix="claude-sonnet-4-6-baseline",  # optional
        metadata={  # optional, used to populate model/prompt/tool columns in UI
            "models": "anthropic:claude-sonnet-4-6",
            "tools": [{"name": "search", "description": "Call to surf the web."}],
        },
    )
    print(experiment_results)
```

상태에 없는 중간 단계 정보에 접근해야 한다면 Run 객체를 살펴볼 수 있습니다. 이 객체에는 모든 노드 입력과 출력의 전체 트레이스가 들어 있습니다.

!!! note

    사용자 지정 평가자에 전달할 수 있는 인수에 대한 자세한 내용은 이 [사용 안내](code-evaluator-sdk.md)를 참고하세요.

```python
from langsmith.schemas import Run, Example

def find_run(run: Run, name: str) -> Run | None:
    # Node runs are nested a few levels below the root run
    # (target -> RunnableSequence -> LangGraph -> node), so search the whole tree
    if run.name == name:
        return run
    for child in run.child_runs or []:
        if (found := find_run(child, name)) is not None:
            return found
    return None

def right_tool_from_run(run: Run, example: Example) -> dict:
    # Get the first run of the "agent" node
    first_model_run = find_run(run, "agent")
    tool_calls = first_model_run.outputs["messages"][-1].tool_calls
    right_tool = bool(tool_calls and tool_calls[0]["name"] == "search")
    return {"key": "right_tool", "score": right_tool}

async def main():
    experiment_results = await aevaluate(
        target,
        data="weather agent",
        evaluators=[correct, right_tool_from_run],
        max_concurrency=4,  # optional
        experiment_prefix="claude-sonnet-4-6-baseline",  # optional
        metadata={  # optional, used to populate model/prompt/tool columns in UI
            "models": "anthropic:claude-sonnet-4-6",
            "tools": [{"name": "search", "description": "Call to surf the web."}],
        },
    )
    print(experiment_results)
```

## 개별 노드 실행과 평가하기

시간과 비용을 절약하기 위해 단일 노드를 직접 평가하고 싶을 때가 있습니다. `langgraph`에서는 이를 쉽게 할 수 있습니다. 각 노드의 기반 runnable은 `app.nodes[name].bound`에서 사용할 수 있습니다. 노드의 출력이 모델의 첫 응답이므로 출력에서 도구 호출을 직접 확인할 수 있습니다.

```python
def right_tool_from_node(outputs: dict) -> bool:
    tool_calls = outputs["messages"][-1].tool_calls
    return bool(tool_calls and tool_calls[0]["name"] == "search")

node_target = example_to_state | app.nodes["agent"].bound

async def main():
    node_experiment_results = await aevaluate(
        node_target,
        data="weather agent",
        evaluators=[right_tool_from_node],
        max_concurrency=4,  # optional
        experiment_prefix="claude-sonnet-4-6-model-node",  # optional
        metadata={  # optional, used to populate model/prompt/tool columns in UI
            "models": "anthropic:claude-sonnet-4-6",
            "tools": [{"name": "search", "description": "Call to surf the web."}],
        },
    )
    print(node_experiment_results)
```

## 관련 문서

* [`langgraph` 평가 문서](evaluation.md)

## 참고 코드

??? note "클릭해 전체 코드 조각 보기"

    ```python
    import asyncio
    from typing import Annotated, Literal, TypedDict
    from langchain.chat_models import init_chat_model
    from langchain.tools import tool
    from langgraph.prebuilt import ToolNode
    from langgraph.graph import END, START, StateGraph
    from langgraph.graph.message import add_messages
    from langsmith import Client, aevaluate

    # Define a graph
    class State(TypedDict):
        # Messages have the type "list". The 'add_messages' function
        # in the annotation defines how this state key should be updated
        # (in this case, it appends messages to the list, rather than overwriting them)
        messages: Annotated[list, add_messages]

    # Define the tools for the agent to use
    @tool
    def search(query: str) -> str:
        """Call to surf the web."""
        # This is a placeholder, but don't tell the LLM that...
        if "sf" in query.lower() or "san francisco" in query.lower():
            return "It's 60 degrees and foggy."
        return "It's 90 degrees and sunny."

    tools = [search]
    tool_node = ToolNode(tools)
    model = init_chat_model("claude-sonnet-4-6").bind_tools(tools)

    # Define the function that determines whether to continue or not
    def should_continue(state: State) -> Literal["tools", END]:
        messages = state['messages']
        last_message = messages[-1]

        # If the LLM makes a tool call, then we route to the "tools" node
        if last_message.tool_calls:
            return "tools"

        # Otherwise, we stop (reply to the user)
        return END

    # Define the function that calls the model
    def call_model(state: State):
        messages = state['messages']
        response = model.invoke(messages)
        # We return a list, because this will get added to the existing list
        return {"messages": [response]}

    # Define a new graph
    workflow = StateGraph(State)

    # Define the two nodes we will cycle between
    workflow.add_node("agent", call_model)
    workflow.add_node("tools", tool_node)

    # Set the entrypoint as 'agent'
    # This means that this node is the first one called
    workflow.add_edge(START, "agent")

    # We now add a conditional edge
    workflow.add_conditional_edges(
        # First, we define the start node. We use 'agent'.
        # This means these are the edges taken after the 'agent' node is called.
        "agent",
        # Next, we pass in the function that will determine which node is called next.
        should_continue,
    )

    # We now add a normal edge from 'tools' to 'agent'.
    # This means that after 'tools' is called, 'agent' node is called next.
    workflow.add_edge("tools", 'agent')

    # Finally, we compile it!
    # This compiles it into a LangChain Runnable,
    # meaning you can use it as you would any other runnable.
    # Note that we're (optionally) passing the memory when compiling the graph
    app = workflow.compile()

    questions = [
        "what's the weather in sf",
        "what's the weather in san fran",
        "what's the weather in tangier"
    ]

    answers = [
        "It's 60 degrees and foggy.",
        "It's 60 degrees and foggy.",
        "It's 90 degrees and sunny.",
    ]

    # Create a dataset
    ls_client = Client()
    dataset = ls_client.create_dataset("weather agent")
    ls_client.create_examples(
        inputs=[{"question": q} for q in questions],
        outputs=[{"answer": a} for a in answers],
        dataset_id=dataset.id,
    )

    # Define evaluators

    judge_llm = init_chat_model("gpt-6.1-sol")

    async def correct(outputs: dict, reference_outputs: dict) -> bool:
        instructions = (
            "Given an actual answer and an expected answer, determine whether"
            " the actual answer contains all of the information in the"
            " expected answer. Respond with 'CORRECT' if the actual answer"
            " does contain all of the expected information and 'INCORRECT'"
            " otherwise. Do not include anything else in your response."
        )
        # Our graph outputs a State dictionary, which in this case means
        # we'll have a 'messages' key and the final message should
        # be our actual answer.
        actual_answer = outputs["messages"][-1].content
        expected_answer = reference_outputs["answer"]
        user_msg = (
            f"ACTUAL ANSWER: {actual_answer}"
            f"\n\nEXPECTED ANSWER: {expected_answer}"
        )
        response = await judge_llm.ainvoke(
            [
                {"role": "system", "content": instructions},
                {"role": "user", "content": user_msg}
            ]
        )
        return response.content.upper() == "CORRECT"

    def right_tool(outputs: dict) -> bool:
        tool_calls = outputs["messages"][1].tool_calls
        return bool(tool_calls and tool_calls[0]["name"] == "search")

    def example_to_state(inputs: dict) -> dict:
      return {"messages": [{"role": "user", "content": inputs['question']}]}

    # We use LCEL declarative syntax here.
    # Remember that langgraph graphs are also langchain runnables.
    target = example_to_state | app

    # Run evaluation
    async def main():
        experiment_results = await aevaluate(
            target,
            data="weather agent",
            evaluators=[correct, right_tool],
            max_concurrency=4,  # optional
            experiment_prefix="claude-sonnet-4-6-baseline",  # optional
            metadata={  # optional, used to populate model/prompt/tool columns in UI
                "models": "anthropic:claude-sonnet-4-6",
                "tools": [{"name": "search", "description": "Call to surf the web."}],
            },
        )
        print(experiment_results)

    asyncio.run(main())
    ```
