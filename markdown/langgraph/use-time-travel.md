<!-- 원문: https://docs.langchain.com/oss/python/langgraph/use-time-travel | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 타임 트래블 사용하기

LangGraph에서 과거 실행을 재생하고 포크해 다른 경로를 탐색합니다

## 개요

LangGraph는 [체크포인트](checkpointers.md#checkpoints)를 통해 타임 트래블을 지원합니다.

- **[재생](#replay)**: 이전 체크포인트부터 다시 시도합니다.
- **[포크](#fork)**: 수정한 상태로 이전 체크포인트에서 분기해 다른 경로를 탐색합니다.

둘 다 이전 체크포인트에서 재개하는 방식으로 작동합니다. 체크포인트 이전의 노드는 다시 실행되지 않습니다(결과가 이미 저장되어 있음). 체크포인트 이후의 노드는 LLM 호출, API 요청, [인터럽트](interrupts.md)를 포함해 다시 실행됩니다(다른 결과가 나올 수 있음).

## 재생

이전 체크포인트의 설정으로 그래프를 호출해 그 지점부터 재생합니다.

!!! warning

    재생은 단순히 캐시에서 읽는 것이 아니라 노드를 다시 실행합니다. LLM 호출, API 요청, [인터럽트](interrupts.md)가 다시 발생하며 다른 결과를 반환할 수 있습니다. 마지막 체크포인트(`next` 노드가 없음)에서 재생하면 아무 일도 일어나지 않습니다.

![재생](../../langgraph/img/re_play.png.webp)

[`get_state_history`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state_history)로 재생을 시작할 체크포인트를 찾은 다음, 그 체크포인트의 설정으로 [`invoke`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.invoke)를 호출합니다.

```python
from langgraph.graph import StateGraph, START
from langgraph.checkpoint.memory import InMemorySaver
from typing_extensions import TypedDict, NotRequired
from langchain_core.utils.uuid import uuid7

class State(TypedDict):
    topic: NotRequired[str]
    joke: NotRequired[str]

def generate_topic(state: State):
    return {"topic": "socks in the dryer"}

def write_joke(state: State):
    return {"joke": f"Why do {state['topic']} disappear? They elope!"}

checkpointer = InMemorySaver()
graph = (
    StateGraph(State)
    .add_node("generate_topic", generate_topic)
    .add_node("write_joke", write_joke)
    .add_edge(START, "generate_topic")
    .add_edge("generate_topic", "write_joke")
    .compile(checkpointer=checkpointer)
)

# Step 1: Run the graph
config = {"configurable": {"thread_id": str(uuid7())}}
result = graph.invoke({}, config)

# Step 2: Find a checkpoint to replay from
history = list(graph.get_state_history(config))
# History is in reverse chronological order
for state in history:
    print(f"next={state.next}, checkpoint_id={state.config['configurable']['checkpoint_id']}")

# Step 3: Replay from a specific checkpoint
# Find the checkpoint before write_joke
before_joke = next(s for s in history if s.next == ("write_joke",))
replay_result = graph.invoke(None, before_joke.config)
# write_joke re-executes (runs again), generate_topic does not
```

## 포크

포크(fork)는 상태를 수정해 과거 체크포인트에서 새 분기를 만듭니다. 이전 체크포인트에서 [`update_state`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.update_state)를 호출해 포크를 만든 다음, `None`으로 [`invoke`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.invoke)를 호출해 실행을 계속합니다.

![포크](../../langgraph/img/checkpoints_full_story.jpg.webp)

!!! warning

    `update_state`는 스레드를 되돌리지 **않습니다**. 지정한 지점에서 분기하는 새 체크포인트를 만듭니다. 원래 실행 이력은 그대로 남습니다.

```python
# Find checkpoint before write_joke
history = list(graph.get_state_history(config))
before_joke = next(s for s in history if s.next == ("write_joke",))

# Fork: update state to change the topic
fork_config = graph.update_state(
    before_joke.config,
    values={"topic": "chickens"},
)

# Resume from the fork — write_joke re-executes with the new topic
fork_result = graph.invoke(None, fork_config)
print(fork_result["joke"])  # A joke about chickens, not socks
```

### 특정 노드에서

[`update_state`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.update_state)를 호출하면 지정한 노드의 작성기([리듀서](graph-api.md#reducers) 포함)를 사용해 값이 적용됩니다. 체크포인트는 그 노드가 업데이트를 만든 것으로 기록하며, 실행은 그 노드의 후속 노드에서 재개됩니다.

기본적으로 LangGraph는 체크포인트의 버전 이력에서 `as_node`를 추론합니다. 특정 체크포인트에서 포크할 때 이 추론은 거의 항상 정확합니다.

다음과 같은 경우 `as_node`를 명시적으로 지정하세요.

- **병렬 분기**: 같은 단계에서 여러 노드가 상태를 업데이트했고, LangGraph가 어느 것이 마지막인지 결정할 수 없는 경우(`InvalidUpdateError`).
- **실행 이력 없음**: 새 스레드에 상태를 설정하는 경우([테스트](test.md)에서 흔함).
- **노드 건너뛰기**: 그래프가 어떤 노드가 이미 실행되었다고 여기도록 `as_node`를 더 뒤의 노드로 설정하는 경우.

```python
# graph: generate_topic -> write_joke

# Treat this update as if generate_topic produced it.
# Execution resumes at write_joke (the successor of generate_topic).
fork_config = graph.update_state(
    before_joke.config,
    values={"topic": "chickens"},
    as_node="generate_topic",
)
```

## 인터럽트

그래프가 [휴먼 인 더 루프](interrupts.md) 워크플로에 [`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt)를 사용하면, 타임 트래블 중에 인터럽트가 항상 다시 발생합니다. 인터럽트가 있는 노드가 다시 실행되고, `interrupt()`는 새로운 `Command(resume=...)`를 기다리며 일시 정지합니다.

```python
from langgraph.types import interrupt, Command

class State(TypedDict):
    value: list[str]

def ask_human(state: State):
    answer = interrupt("What is your name?")
    return {"value": [f"Hello, {answer}!"]}

def final_step(state: State):
    return {"value": ["Done"]}

graph = (
    StateGraph(State)
    .add_node("ask_human", ask_human)
    .add_node("final_step", final_step)
    .add_edge(START, "ask_human")
    .add_edge("ask_human", "final_step")
    .compile(checkpointer=InMemorySaver())
)

config = {"configurable": {"thread_id": "1"}}

# First run: hits interrupt
graph.invoke({"value": []}, config)
# Resume with answer
graph.invoke(Command(resume="Alice"), config)

# Replay from before ask_human
history = list(graph.get_state_history(config))
before_ask = [s for s in history if s.next == ("ask_human",)][-1]

replay_result = graph.invoke(None, before_ask.config)
# Pauses at interrupt — waiting for new Command(resume=...)

# Fork from before ask_human
fork_config = graph.update_state(before_ask.config, {"value": ["forked"]})
fork_result = graph.invoke(None, fork_config)
# Pauses at interrupt — waiting for new Command(resume=...)

# Resume the forked interrupt with a different answer
graph.invoke(Command(resume="Bob"), fork_config)
# Result: {"value": ["forked", "Hello, Bob!", "Done"]}
```

### 여러 인터럽트

그래프가 여러 지점에서 입력을 받는다면(예: 여러 단계로 된 양식), 인터럽트 사이에서 포크해 앞의 질문을 다시 묻지 않고 뒤의 답변을 바꿀 수 있습니다.

```python
def ask_name(state):
    name = interrupt("What is your name?")
    return {"value": [f"name:{name}"]}

def ask_age(state):
    age = interrupt("How old are you?")
    return {"value": [f"age:{age}"]}

# Graph: ask_name -> ask_age -> final
# After completing both interrupts:

# Fork from BETWEEN the two interrupts (after ask_name, before ask_age)
history = list(graph.get_state_history(config))
between = [s for s in history if s.next == ("ask_age",)][-1]

fork_config = graph.update_state(between.config, {"value": ["modified"]})
result = graph.invoke(None, fork_config)
# ask_name result preserved ("name:Alice")
# ask_age pauses at interrupt — waiting for new answer
```

## 서브그래프

[서브그래프](use-subgraphs.md)에서의 타임 트래블은 서브그래프에 자체 체크포인터가 있는지에 따라 달라집니다. 이것이 타임 트래블을 시작할 수 있는 체크포인트의 세밀함을 결정합니다.

=== "상속된 체크포인터(기본값)"

    기본적으로 서브그래프는 부모의 체크포인터를 상속합니다. 부모는 서브그래프 전체를 **하나의 슈퍼스텝**으로 취급하므로, 서브그래프 실행 전체에 대해 부모 수준의 체크포인트가 하나만 있습니다. 서브그래프 이전으로 타임 트래블하면 서브그래프가 처음부터 다시 실행됩니다.

    기본 서브그래프에서는 노드 *사이의* 지점으로 타임 트래블할 수 없으며, 부모 수준에서만 타임 트래블할 수 있습니다.

    ```python
    # Subgraph without its own checkpointer (default)
    subgraph = (
        StateGraph(State)
        .add_node("step_a", step_a)       # Has interrupt()
        .add_node("step_b", step_b)       # Has interrupt()
        .add_edge(START, "step_a")
        .add_edge("step_a", "step_b")
        .compile()  # No checkpointer — inherits from parent
    )

    graph = (
        StateGraph(State)
        .add_node("subgraph_node", subgraph)
        .add_edge(START, "subgraph_node")
        .compile(checkpointer=InMemorySaver())
    )

    config = {"configurable": {"thread_id": "1"}}

    # Complete both interrupts
    graph.invoke({"value": []}, config)            # Hits step_a interrupt
    graph.invoke(Command(resume="Alice"), config)  # Hits step_b interrupt
    graph.invoke(Command(resume="30"), config)     # Completes

    # Time travel from before the subgraph
    history = list(graph.get_state_history(config))
    before_sub = [s for s in history if s.next == ("subgraph_node",)][-1]

    fork_config = graph.update_state(before_sub.config, {"value": ["forked"]})
    result = graph.invoke(None, fork_config)
    # The entire subgraph re-executes from scratch
    # You cannot time travel to a point between step_a and step_b
    ```

=== "서브그래프 체크포인터"

    서브그래프에 자체 체크포인트 이력을 주려면 서브그래프에 `checkpointer=True`를 설정합니다. 그러면 서브그래프 **안의** 각 단계에서 체크포인트가 만들어져, 두 인터럽트 사이처럼 내부의 특정 지점에서 타임 트래블할 수 있습니다.

    `subgraphs=True`로 [`get_state`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state)를 호출해 서브그래프 자체의 체크포인트 설정에 접근한 다음 거기서 포크합니다.

    ```python
    # Subgraph with its own checkpointer
    subgraph = (
        StateGraph(State)
        .add_node("step_a", step_a)       # Has interrupt()
        .add_node("step_b", step_b)       # Has interrupt()
        .add_edge(START, "step_a")
        .add_edge("step_a", "step_b")
        .compile(checkpointer=True)  # Own checkpoint history
    )

    graph = (
        StateGraph(State)
        .add_node("subgraph_node", subgraph)
        .add_edge(START, "subgraph_node")
        .compile(checkpointer=InMemorySaver())
    )

    config = {"configurable": {"thread_id": "1"}}

    # Run until step_a interrupt
    graph.invoke({"value": []}, config)

    # Resume step_a -> hits step_b interrupt
    graph.invoke(Command(resume="Alice"), config)

    # Get the subgraph's own checkpoint (between step_a and step_b)
    parent_state = graph.get_state(config, subgraphs=True)
    sub_config = parent_state.tasks[0].state.config

    # Fork from the subgraph checkpoint
    fork_config = graph.update_state(sub_config, {"value": ["forked"]})
    result = graph.invoke(None, fork_config)
    # step_b re-executes, step_a's result is preserved
    ```

서브그래프 체크포인터 설정에 대한 자세한 내용은 [서브그래프 지속성](use-subgraphs.md#subgraph-persistence)을 참고하세요.
