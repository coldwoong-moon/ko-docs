<!-- 원문: https://docs.langchain.com/oss/python/langgraph/workflows-agents | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 워크플로와 에이전트

이 안내서에서는 흔히 쓰이는 워크플로 및 에이전트 패턴을 살펴봅니다.

- 워크플로는 미리 정해진 코드 경로를 가지며 특정 순서로 작동하도록 설계됩니다.
- 에이전트는 동적이며 자신의 프로세스와 도구 사용을 스스로 정합니다.

![에이전트 워크플로](../../langgraph/img/agent_workflow.png.webp)

LangGraph는 에이전트와 워크플로를 만들 때 [지속성](persistence.md), [스트리밍](streaming.md), 디버깅 지원, [배포](deploy.md) 등 여러 이점을 제공합니다.

!!! tip

    [LangSmith](https://smith.langchain.com)로 이 워크플로 패턴들을 추적하고 비교하세요. [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langgraph)을 따라 하면 각 단계에서 데이터가 어떻게 흐르는지 볼 수 있습니다. 트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하는 것을 권장합니다.

## 준비

워크플로나 에이전트를 만들려면 구조화된 출력과 도구 호출을 지원하는 [모든 채팅 모델](https://docs.langchain.com/oss/python/integrations/chat)을 사용할 수 있습니다. 다음 예제는 Anthropic을 사용합니다.

1. 의존성을 설치합니다.

```bash
pip install langchain_core langchain-anthropic langgraph
```

2. LLM을 초기화합니다.

```python
import os
import getpass

from langchain_anthropic import ChatAnthropic

def _set_env(var: str):
    if not os.environ.get(var):
        os.environ[var] = getpass.getpass(f"{var}: ")

_set_env("ANTHROPIC_API_KEY")

llm = ChatAnthropic(model="claude-sonnet-4-6")
```

## LLM과 증강

워크플로와 에이전트 시스템은 LLM과 거기에 추가하는 다양한 증강 기능을 기반으로 합니다. [도구 호출](https://docs.langchain.com/oss/python/langchain/tools), [구조화된 출력](https://docs.langchain.com/oss/python/langchain/structured-output), [단기 메모리](https://docs.langchain.com/oss/python/langchain/short-term-memory)는 LLM을 요구에 맞게 조정하는 몇 가지 방법입니다.

![LLM 증강](../../langgraph/img/augmented_llm.png.webp)

```python
# Schema for structured output
from pydantic import BaseModel, Field

class SearchQuery(BaseModel):
    search_query: str | None = Field(
        default=None, description="Query that is optimized web search."
    )
    justification: str | None = Field(
        default=None, description="Why this query is relevant to the user's request."
    )

# Augment the LLM with schema for structured output
structured_llm = llm.with_structured_output(SearchQuery)

# Invoke the augmented LLM
output = structured_llm.invoke("How does Calcium CT score relate to high cholesterol?")
print(output)  # The model returns an instance of SearchQuery.

# Define a tool
def multiply(a: int, b: int) -> int:
    return a * b

# Augment the LLM with tools
llm_with_tools = llm.bind_tools([multiply])

# Invoke the LLM with input that triggers the tool call
msg = llm_with_tools.invoke("What is 2 times 3?")
print(msg.tool_calls)  # The model returns a request to call the tool.
```

## 프롬프트 체이닝

프롬프트 체이닝(prompt chaining)은 각 LLM 호출이 이전 호출의 출력을 처리하는 방식입니다. 더 작고 검증 가능한 단계로 나눌 수 있는 잘 정의된 작업에 자주 사용합니다. 예를 들면 다음과 같습니다.

- 문서를 여러 언어로 번역하기
- 생성된 콘텐츠의 일관성 검증하기

![프롬프트 체이닝](../../langgraph/img/prompt_chain.png.webp)

```python
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from IPython.display import Image, display

# Graph state
class State(TypedDict):
    topic: str
    joke: str
    improved_joke: str
    final_joke: str

# Nodes
def generate_joke(state: State):
    """First LLM call to generate initial joke"""

    msg = llm.invoke(f"Write a short joke about {state['topic']}")
    return {"joke": msg.content}

def check_punchline(state: State):
    """Gate function to check if the joke has a punchline"""

    # Simple check - does the joke contain "?" or "!"
    if "?" in state["joke"] or "!" in state["joke"]:
        return "Pass"
    return "Fail"

def improve_joke(state: State):
    """Second LLM call to improve the joke"""

    msg = llm.invoke(f"Make this joke funnier by adding wordplay: {state['joke']}")
    return {"improved_joke": msg.content}

def polish_joke(state: State):
    """Third LLM call for final polish"""
    msg = llm.invoke(f"Add a surprising twist to this joke: {state['improved_joke']}")
    return {"final_joke": msg.content}

# Build workflow
workflow = StateGraph(State)

# Add nodes
workflow.add_node("generate_joke", generate_joke)
workflow.add_node("improve_joke", improve_joke)
workflow.add_node("polish_joke", polish_joke)

# Add edges to connect nodes
workflow.add_edge(START, "generate_joke")
workflow.add_conditional_edges(
    "generate_joke", check_punchline, {"Fail": "improve_joke", "Pass": END}
)
workflow.add_edge("improve_joke", "polish_joke")
workflow.add_edge("polish_joke", END)

# Compile
chain = workflow.compile()

# Show workflow
display(Image(chain.get_graph().draw_mermaid_png()))

# Invoke
state = chain.invoke({"topic": "cats"})
print("Initial joke:")
print(state["joke"])
print("\n--- --- ---\n")
if "improved_joke" in state:
    print("Improved joke:")
    print(state["improved_joke"])
    print("\n--- --- ---\n")

    print("Final joke:")
    print(state["final_joke"])
else:
    print("Final joke:")
    print(state["joke"])
```

## 병렬화

병렬화에서는 여러 LLM이 동시에 작업을 수행합니다. 독립적인 하위 작업 여러 개를 동시에 실행하거나, 같은 작업을 여러 번 실행해 서로 다른 출력을 확인하는 방식입니다. 병렬화는 흔히 다음 용도로 사용합니다.

- 하위 작업을 나누어 병렬로 실행해 속도를 높입니다
- 작업을 여러 번 실행해 서로 다른 출력을 확인함으로써 신뢰도를 높입니다

예를 들면 다음과 같습니다.

- 문서의 키워드를 처리하는 하위 작업과 서식 오류를 확인하는 두 번째 하위 작업을 함께 실행하기
- 인용 수, 사용한 출처 수, 출처의 품질 등 서로 다른 기준으로 문서의 정확성을 채점하는 작업을 여러 번 실행하기

![parallelization.png](../../langgraph/img/parallelization.png.webp)

```python
# Graph state
class State(TypedDict):
    topic: str
    joke: str
    story: str
    poem: str
    combined_output: str

# Nodes
def call_llm_1(state: State):
    """First LLM call to generate initial joke"""

    msg = llm.invoke(f"Write a joke about {state['topic']}")
    return {"joke": msg.content}

def call_llm_2(state: State):
    """Second LLM call to generate story"""

    msg = llm.invoke(f"Write a story about {state['topic']}")
    return {"story": msg.content}

def call_llm_3(state: State):
    """Third LLM call to generate poem"""

    msg = llm.invoke(f"Write a poem about {state['topic']}")
    return {"poem": msg.content}

def aggregator(state: State):
    """Combine the joke, story and poem into a single output"""

    combined = f"Here's a story, joke, and poem about {state['topic']}!\n\n"
    combined += f"STORY:\n{state['story']}\n\n"
    combined += f"JOKE:\n{state['joke']}\n\n"
    combined += f"POEM:\n{state['poem']}"
    return {"combined_output": combined}

# Build workflow
parallel_builder = StateGraph(State)

# Add nodes
parallel_builder.add_node("call_llm_1", call_llm_1)
parallel_builder.add_node("call_llm_2", call_llm_2)
parallel_builder.add_node("call_llm_3", call_llm_3)
parallel_builder.add_node("aggregator", aggregator)

# Add edges to connect nodes
parallel_builder.add_edge(START, "call_llm_1")
parallel_builder.add_edge(START, "call_llm_2")
parallel_builder.add_edge(START, "call_llm_3")
parallel_builder.add_edge("call_llm_1", "aggregator")
parallel_builder.add_edge("call_llm_2", "aggregator")
parallel_builder.add_edge("call_llm_3", "aggregator")
parallel_builder.add_edge("aggregator", END)
parallel_workflow = parallel_builder.compile()

# Show workflow
display(Image(parallel_workflow.get_graph().draw_mermaid_png()))

# Invoke
state = parallel_workflow.invoke({"topic": "cats"})
print(state["combined_output"])
```

## 라우팅

라우팅 워크플로는 입력을 처리한 다음 맥락에 맞는 작업으로 보냅니다. 이를 통해 복잡한 작업에 특화된 흐름을 정의할 수 있습니다. 예를 들어 제품 관련 질문에 답하는 워크플로는 먼저 질문의 유형을 처리한 다음 가격, 환불, 반품 등 특정 프로세스로 요청을 라우팅할 수 있습니다.

![routing.png](../../langgraph/img/routing.png.webp)

```python
from typing_extensions import Literal
from langchain.messages import HumanMessage, SystemMessage

# Schema for structured output to use as routing logic
class Route(BaseModel):
    step: Literal["poem", "story", "joke"] = Field(
        None, description="The next step in the routing process"
    )

# Augment the LLM with schema for structured output
router = llm.with_structured_output(Route)

# State
class State(TypedDict):
    input: str
    decision: str
    output: str

# Nodes
def llm_call_1(state: State):
    """Write a story"""

    result = llm.invoke(state["input"])
    return {"output": result.content}

def llm_call_2(state: State):
    """Write a joke"""

    result = llm.invoke(state["input"])
    return {"output": result.content}

def llm_call_3(state: State):
    """Write a poem"""

    result = llm.invoke(state["input"])
    return {"output": result.content}

def llm_call_router(state: State):
    """Route the input to the appropriate node"""

    # Run the augmented LLM with structured output to serve as routing logic
    decision = router.invoke(
        [
            SystemMessage(
                content="Route the input to story, joke, or poem based on the user's request."
            ),
            HumanMessage(content=state["input"]),
        ]
    )

    return {"decision": decision.step}

# Conditional edge function to route to the appropriate node
def route_decision(state: State):
    # Return the node name you want to visit next
    if state["decision"] == "story":
        return "llm_call_1"
    elif state["decision"] == "joke":
        return "llm_call_2"
    elif state["decision"] == "poem":
        return "llm_call_3"

# Build workflow
router_builder = StateGraph(State)

# Add nodes
router_builder.add_node("llm_call_1", llm_call_1)
router_builder.add_node("llm_call_2", llm_call_2)
router_builder.add_node("llm_call_3", llm_call_3)
router_builder.add_node("llm_call_router", llm_call_router)

# Add edges to connect nodes
router_builder.add_edge(START, "llm_call_router")
router_builder.add_conditional_edges(
    "llm_call_router",
    route_decision,
    {  # Name returned by route_decision : Name of next node to visit
        "llm_call_1": "llm_call_1",
        "llm_call_2": "llm_call_2",
        "llm_call_3": "llm_call_3",
    },
)
router_builder.add_edge("llm_call_1", END)
router_builder.add_edge("llm_call_2", END)
router_builder.add_edge("llm_call_3", END)

# Compile workflow
router_workflow = router_builder.compile()

# Show the workflow
display(Image(router_workflow.get_graph().draw_mermaid_png()))

# Invoke
state = router_workflow.invoke({"input": "Write me a joke about cats"})
print(state["output"])
```

## 오케스트레이터-워커

오케스트레이터-워커 구성에서 오케스트레이터는 다음을 수행합니다.

- 작업을 하위 작업으로 나눕니다
- 하위 작업을 워커에 위임합니다
- 워커의 출력을 최종 결과로 종합합니다

![worker.png](../../langgraph/img/worker.png.webp)

오케스트레이터-워커 워크플로는 더 유연하며, [병렬화](#parallelization)처럼 하위 작업을 미리 정의할 수 없을 때 자주 사용합니다. 코드를 작성하거나 여러 파일의 내용을 업데이트해야 하는 워크플로에서 흔합니다. 예를 들어 개수를 알 수 없는 문서들에서 여러 Python 라이브러리의 설치 안내를 업데이트해야 하는 워크플로가 이 패턴을 사용할 수 있습니다.

```python
from typing import Annotated, List
import operator

# Schema for structured output to use in planning
class Section(BaseModel):
    name: str = Field(
        description="Name for this section of the report.",
    )
    description: str = Field(
        description="Brief overview of the main topics and concepts to be covered in this section.",
    )

class Sections(BaseModel):
    sections: List[Section] = Field(
        description="Sections of the report.",
    )

# Augment the LLM with schema for structured output
planner = llm.with_structured_output(Sections)
```

### LangGraph에서 워커 만들기

오케스트레이터-워커 워크플로는 흔하며 LangGraph는 이를 기본으로 지원합니다. `Send` API를 사용하면 워커 노드를 동적으로 만들고 특정 입력을 보낼 수 있습니다. 각 워커는 자체 상태를 가지며, 모든 워커의 출력은 오케스트레이터 그래프가 접근할 수 있는 공유 상태 키에 기록됩니다. 따라서 오케스트레이터는 모든 워커의 출력에 접근해 최종 출력으로 종합할 수 있습니다. 아래 예제는 섹션 목록을 순회하며 `Send` API로 각 워커에 섹션을 하나씩 보냅니다.

```python
from langgraph.types import Send

# Graph state
class State(TypedDict):
    topic: str  # Report topic
    sections: list[Section]  # List of report sections
    completed_sections: Annotated[
        list, operator.add
    ]  # All workers write to this key in parallel
    final_report: str  # Final report

# Worker state
class WorkerState(TypedDict):
    section: Section
    completed_sections: Annotated[list, operator.add]

# Nodes
def orchestrator(state: State):
    """Orchestrator that generates a plan for the report"""

    # Generate queries
    report_sections = planner.invoke(
        [
            SystemMessage(content="Generate a plan for the report."),
            HumanMessage(content=f"Here is the report topic: {state['topic']}"),
        ]
    )

    return {"sections": report_sections.sections}

def llm_call(state: WorkerState):
    """Worker writes a section of the report"""

    # Generate section
    section = llm.invoke(
        [
            SystemMessage(
                content="Write a report section following the provided name and description. Include no preamble for each section. Use markdown formatting."
            ),
            HumanMessage(
                content=f"Here is the section name: {state['section'].name} and description: {state['section'].description}"
            ),
        ]
    )

    # Write the updated section to completed sections
    return {"completed_sections": [section.content]}

def synthesizer(state: State):
    """Synthesize full report from sections"""

    # List of completed sections
    completed_sections = state["completed_sections"]

    # Format completed section to str to use as context for final sections
    completed_report_sections = "\n\n---\n\n".join(completed_sections)

    return {"final_report": completed_report_sections}

# Conditional edge function to create llm_call workers that each write a section of the report
def assign_workers(state: State):
    """Assign a worker to each section in the plan"""

    # Kick off section writing in parallel via Send() API
    return [Send("llm_call", {"section": s}) for s in state["sections"]]

# Build workflow
orchestrator_worker_builder = StateGraph(State)

# Add the nodes
orchestrator_worker_builder.add_node("orchestrator", orchestrator)
orchestrator_worker_builder.add_node("llm_call", llm_call)
orchestrator_worker_builder.add_node("synthesizer", synthesizer)

# Add edges to connect nodes
orchestrator_worker_builder.add_edge(START, "orchestrator")
orchestrator_worker_builder.add_conditional_edges(
    "orchestrator", assign_workers, ["llm_call"]
)
orchestrator_worker_builder.add_edge("llm_call", "synthesizer")
orchestrator_worker_builder.add_edge("synthesizer", END)

# Compile the workflow
orchestrator_worker = orchestrator_worker_builder.compile()

# Show the workflow
display(Image(orchestrator_worker.get_graph().draw_mermaid_png()))

# Invoke
state = orchestrator_worker.invoke({"topic": "Create a report on LLM scaling laws"})

from IPython.display import Markdown
Markdown(state["final_report"])
```

## 평가자-최적화자

평가자-최적화자 워크플로에서는 한 LLM 호출이 응답을 만들고 다른 호출이 그 응답을 평가합니다. 평가자나 [휴먼 인 더 루프](interrupts.md)가 응답을 개선해야 한다고 판단하면 피드백을 제공하고 응답을 다시 만듭니다. 받아들일 수 있는 응답이 생성될 때까지 이 루프가 계속됩니다.

평가자-최적화자 워크플로는 작업에 특정한 성공 기준이 있지만 그 기준을 충족하려면 반복이 필요할 때 흔히 사용합니다. 예를 들어 두 언어 사이에서 텍스트를 번역할 때 항상 완벽하게 대응하는 표현이 있는 것은 아닙니다. 두 언어에서 같은 의미를 갖는 번역을 만들려면 몇 번의 반복이 필요할 수 있습니다.

![evaluator_optimizer.png](../../langgraph/img/evaluator_optimizer.png.webp)

```python
# Graph state
class State(TypedDict):
    joke: str
    topic: str
    feedback: str
    funny_or_not: str

# Schema for structured output to use in evaluation
class Feedback(BaseModel):
    grade: Literal["funny", "not funny"] = Field(
        description="Decide if the joke is funny or not.",
    )
    feedback: str = Field(
        description="If the joke is not funny, provide feedback on how to improve it.",
    )

# Augment the LLM with schema for structured output
evaluator = llm.with_structured_output(Feedback)

# Nodes
def llm_call_generator(state: State):
    """LLM generates a joke"""

    if state.get("feedback"):
        msg = llm.invoke(
            f"Write a joke about {state['topic']} but take into account the feedback: {state['feedback']}"
        )
    else:
        msg = llm.invoke(f"Write a joke about {state['topic']}")
    return {"joke": msg.content}

def llm_call_evaluator(state: State):
    """LLM evaluates the joke"""

    grade = evaluator.invoke(f"Grade the joke {state['joke']}")
    return {"funny_or_not": grade.grade, "feedback": grade.feedback}

# Conditional edge function to route back to joke generator or end based upon feedback from the evaluator
def route_joke(state: State):
    """Route back to joke generator or end based upon feedback from the evaluator"""

    if state["funny_or_not"] == "funny":
        return "Accepted"
    elif state["funny_or_not"] == "not funny":
        return "Rejected + Feedback"

# Build workflow
optimizer_builder = StateGraph(State)

# Add the nodes
optimizer_builder.add_node("llm_call_generator", llm_call_generator)
optimizer_builder.add_node("llm_call_evaluator", llm_call_evaluator)

# Add edges to connect nodes
optimizer_builder.add_edge(START, "llm_call_generator")
optimizer_builder.add_edge("llm_call_generator", "llm_call_evaluator")
optimizer_builder.add_conditional_edges(
    "llm_call_evaluator",
    route_joke,
    {  # Name returned by route_joke : Name of next node to visit
        "Accepted": END,
        "Rejected + Feedback": "llm_call_generator",
    },
)

# Compile the workflow
optimizer_workflow = optimizer_builder.compile()

# Show the workflow
display(Image(optimizer_workflow.get_graph().draw_mermaid_png()))

# Invoke
state = optimizer_workflow.invoke({"topic": "Cats"})
print(state["joke"])
```

## 에이전트

에이전트는 일반적으로 [도구](https://docs.langchain.com/oss/python/langchain/tools)를 사용해 작업을 수행하는 LLM으로 구현됩니다. 지속적인 피드백 루프로 작동하며, 문제와 해결책을 예측할 수 없는 상황에서 사용합니다. 에이전트는 워크플로보다 자율성이 크며, 사용할 도구와 문제 해결 방법을 스스로 결정할 수 있습니다. 그래도 사용할 수 있는 도구 집합과 에이전트의 행동 지침은 직접 정의할 수 있습니다.

![agent.png](../../langgraph/img/agent.png.webp)

!!! note

    에이전트를 시작하려면 [빠른 시작](https://docs.langchain.com/oss/python/langchain/quickstart)을 참고하거나 LangChain에서 [작동 방식](https://docs.langchain.com/oss/python/langchain/agents)을 읽어 보세요.

```python title="Using tools"
from langchain.tools import tool

# Define tools
@tool
def multiply(a: int, b: int) -> int:
    """Multiply `a` and `b`.

    Args:
        a: First int
        b: Second int
    """
    return a * b

@tool
def add(a: int, b: int) -> int:
    """Adds `a` and `b`.

    Args:
        a: First int
        b: Second int
    """
    return a + b

@tool
def divide(a: int, b: int) -> float:
    """Divide `a` and `b`.

    Args:
        a: First int
        b: Second int
    """
    return a / b

# Augment the LLM with tools
tools = [add, multiply, divide]
tools_by_name = {tool.name: tool for tool in tools}
llm_with_tools = llm.bind_tools(tools)
```

```python
from langgraph.graph import MessagesState
from langchain.messages import SystemMessage, HumanMessage, ToolMessage

# Nodes
def llm_call(state: MessagesState):
    """LLM decides whether to call a tool or not"""

    return {
        "messages": [
            llm_with_tools.invoke(
                [
                    SystemMessage(
                        content="You are a helpful assistant tasked with performing arithmetic on a set of inputs."
                    )
                ]
                + state["messages"]
            )
        ]
    }

def tool_node(state: MessagesState):
    """Performs the tool call"""

    result = []
    for tool_call in state["messages"][-1].tool_calls:
        tool = tools_by_name[tool_call["name"]]
        observation = tool.invoke(tool_call["args"])
        result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
    return {"messages": result}

# Conditional edge function to route to the tool node or end based upon whether the LLM made a tool call
def should_continue(state: MessagesState) -> Literal["tool_node", END]:
    """Decide if we should continue the loop or stop based upon whether the LLM made a tool call"""

    messages = state["messages"]
    last_message = messages[-1]

    # If the LLM makes a tool call, then perform an action
    if last_message.tool_calls:
        return "tool_node"

    # Otherwise, we stop (reply to the user)
    return END

# Build workflow
agent_builder = StateGraph(MessagesState)

# Add nodes
agent_builder.add_node("llm_call", llm_call)
agent_builder.add_node("tool_node", tool_node)

# Add edges to connect nodes
agent_builder.add_edge(START, "llm_call")
agent_builder.add_conditional_edges(
    "llm_call",
    should_continue,
    ["tool_node", END]
)
agent_builder.add_edge("tool_node", "llm_call")

# Compile the agent
agent = agent_builder.compile()

# Show the agent
display(Image(agent.get_graph(xray=True).draw_mermaid_png()))

# Invoke
messages = [HumanMessage(content="Add 3 and 4.")]
messages = agent.invoke({"messages": messages})
for m in messages["messages"]:
    m.pretty_print()
```

### ToolNode

[`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode)는 LangGraph 워크플로에서 도구를 실행하는 미리 만들어진 노드입니다. 병렬 도구 실행, 오류 처리, 상태 주입을 자동으로 처리합니다.

그래프가 도구를 실행하는 방식을 세밀하게 제어해야 할 때 [`ToolNode`](https://reference.langchain.com/python/langgraph/agents/#langgraph.prebuilt.tool_node.ToolNode)를 사용하세요. 많은 LangGraph 에이전트 패턴에서 도구 실행을 담당하는 구성 요소입니다.

```python
from langchain.tools import tool
from langgraph.prebuilt import ToolNode
from langgraph.graph import MessagesState, StateGraph

@tool
def search(query: str) -> str:
    """Search for information."""
    return f"Results for: {query}"

@tool
def calculator(expression: str) -> str:
    """Evaluate a math expression."""
    return str(eval(expression))

builder = StateGraph(MessagesState)
builder.add_node("tools", ToolNode([search, calculator]))
# ... add other nodes and edges
graph = builder.compile()
```

#### 도구에서 그래프 상태와 컨텍스트에 접근하기

`ToolNode`가 실행하는 도구는 모델이 생성한 인수를 첫 번째 인수로 받습니다. 모델이 생성하지 않은 그래프 쪽 데이터를 읽으려면 다음 방법 중 하나를 사용하세요.

- Python에서는 주입된 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime) 인수에서 상태와 실행 범위 컨텍스트를 읽습니다.
- JavaScript에서는 [`ToolRuntime`](https://reference.langchain.com/python/langchain/tools/#langchain.tools.ToolRuntime) 타입인 도구의 두 번째 인수에서 상태와 실행 범위 컨텍스트를 읽습니다.

!!! note

    도구는 `ToolNode`에 전달된 상태 값에만 접근할 수 있습니다. `ToolNode`를 `StateGraph` 노드로 직접 추가하면 그 입력은 현재 그래프 상태입니다. 다른 노드에서 `ToolNode`를 직접 호출하는 경우, 도구에 사용자 지정 상태 필드가 필요하면 전체 상태를 전달하세요. 예를 들어 `tool_node.invoke(state)`나 `toolNode.invoke(state, config)`는 전체 상태를 노출하지만, `{"messages": state["messages"]}`나 `{ messages: state.messages }`만 전달하면 `messages`만 노출됩니다.

```python
from dataclasses import dataclass

from langchain.messages import AIMessage
from langchain.tools import ToolRuntime, tool
from langgraph.graph import MessagesState, START, StateGraph
from langgraph.prebuilt import ToolNode

class State(MessagesState):
    user_id: str

@dataclass
class Context:
    organization_id: str

@tool
def get_user_info(runtime: ToolRuntime[Context, State]) -> str:
    """Look up user information."""
    # Read the current graph state passed to the ToolNode.
    user_id = runtime.state["user_id"]

    # Read explicit per-run values that are not part of graph state.
    organization_id = runtime.context.organization_id

    return f"User {user_id} in organization {organization_id}"

builder = StateGraph(State, context_schema=Context)
builder.add_node("tools", ToolNode([get_user_info]))
builder.add_edge(START, "tools")
graph = builder.compile()

result = graph.invoke(
    {
        "messages": [
            AIMessage(
                content="",
                tool_calls=[
                    {
                        "name": "get_user_info",
                        "args": {},
                        "id": "call_user_info",
                    }
                ],
            )
        ],
        "user_id": "user_123",
    },
    context=Context(organization_id="org_456"),
)
```

- **[예제 트레이스 보기](https://smith.langchain.com/public/bc978b59-5068-4924-b5c8-26f58ec6743d/r)**

    이 예제의 공개 LangSmith 실행을 엽니다.
