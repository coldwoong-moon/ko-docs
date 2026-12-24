<!-- 원문: https://docs.langchain.com/oss/python/langgraph/checkpointers | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 체크포인터

LangGraph 체크포인터는 각 단계의 그래프 상태를 체크포인트로 저장해 지속성, 휴먼 인 더 루프, 내결함성 있는 실행을 가능하게 합니다.

체크포인터(checkpointer)는 슈퍼스텝(super-step)마다 그래프 상태의 스냅숏을 저장하며, 이를 **스레드(thread)** 단위로 구성합니다. 체크포인터를 지정해 그래프를 컴파일하면 휴먼 인 더 루프 워크플로, 타임 트래블 디버깅, 내결함성 있는 실행, 대화 메모리를 사용할 수 있습니다.

![체크포인트](../../langgraph/img/checkpoints.jpg.webp)

!!! info

    **Agent Server는 체크포인트 저장을 자동으로 처리합니다**
    [Agent Server](https://docs.langchain.com/langsmith/agent-server)를 사용할 때는 체크포인터를 직접 구현하거나 설정할 필요가 없습니다. 서버가 모든 지속성 인프라를 내부에서 처리합니다.

!!! tip

    [LangSmith](https://smith.langchain.com)로 체크포인트에 저장된 상태를 추적하고 에이전트가 세션을 넘어 재개되는 방식을 디버깅하세요. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langgraph)을 따르세요.

## 체크포인터를 사용하는 이유

다음 기능에는 체크포인터가 필요합니다.

- **휴먼 인 더 루프**: 체크포인터는 사람이 그래프 단계를 살펴보고, 중단하고, 승인할 수 있게 하여 [휴먼 인 더 루프 워크플로](interrupts.md)를 지원합니다. 사람은 언제든 그래프의 상태를 볼 수 있어야 하고, 사람이 상태를 업데이트한 뒤에 그래프가 실행을 재개할 수 있어야 하므로 이런 워크플로에는 체크포인터가 필요합니다. 예제는 [인터럽트](interrupts.md)를 참고하세요.
- **메모리**: 체크포인터는 상호작용 사이의 ["메모리"](https://docs.langchain.com/oss/python/concepts/memory)를 가능하게 합니다. 대화처럼 사람과 반복해서 상호작용할 때 이어지는 메시지를 그 스레드로 보내면, 스레드가 이전 메시지의 기억을 유지합니다. 체크포인터로 대화 메모리를 추가하고 관리하는 방법은 [메모리 추가하기](add-memory.md)를 참고하세요.
- **타임 트래블**: 체크포인터는 ["타임 트래블"](use-time-travel.md)을 가능하게 하여, 사용자가 이전 그래프 실행을 재생해 특정 그래프 단계를 검토하거나 디버깅할 수 있습니다. 또한 임의의 체크포인트에서 그래프 상태를 포크해 다른 경로를 탐색할 수 있습니다.
- **내결함성**: 체크포인트 저장은 내결함성과 오류 복구를 제공합니다. 특정 슈퍼스텝에서 하나 이상의 노드가 실패하면 마지막으로 성공한 단계에서 그래프를 다시 시작할 수 있습니다.

<a id="pending-writes"></a>

- **대기 중인 쓰기**: 특정 [슈퍼스텝](#super-steps)에서 그래프 노드가 실행 도중 실패하면, LangGraph는 그 슈퍼스텝에서 성공적으로 완료된 다른 노드들의 대기 중인 체크포인트 쓰기를 저장합니다. 그 슈퍼스텝에서 그래프 실행을 재개할 때 성공한 노드는 다시 실행하지 않습니다.

## 핵심 개념

### 스레드

스레드는 체크포인터가 저장하는 각 체크포인트에 할당되는 고유 ID 또는 스레드 식별자입니다. 일련의 [실행(run)](https://docs.langchain.com/langsmith/runs)에서 누적된 상태를 담습니다. 실행이 수행되면 어시스턴트의 기반 그래프 [상태](graph-api.md#state)가 스레드에 저장됩니다.

체크포인터가 있는 그래프를 호출할 때는 설정의 `configurable` 부분에 `thread_id`를 **반드시** 지정해야 합니다.

```python
{"configurable": {"thread_id": "1"}}
```

스레드의 현재 상태와 과거 상태를 조회할 수 있습니다. 상태를 저장하려면 실행을 수행하기 전에 스레드가 만들어져 있어야 합니다. LangSmith API는 스레드와 스레드 상태를 만들고 관리하는 여러 엔드포인트를 제공합니다. 자세한 내용은 [API 레퍼런스](https://reference.langchain.com/python/langsmith/)를 참고하세요.

체크포인터는 `thread_id`를 체크포인트를 저장하고 조회하는 기본 키로 사용합니다. 저장된 상태를 불러올 때 `thread_id`를 사용하므로, 이것이 없으면 체크포인터가 상태를 저장하거나 [인터럽트](interrupts.md) 뒤에 실행을 재개할 수 없습니다.

#### 스레드를 이어 가는 방법 선택하기

`thread_id`는 저장된 상태를 식별합니다. 호출이 새 작업을 시작할지, 끝나지 않은 작업을 재개할지, 이력을 재생할지는 입력과 `checkpoint_id`가 결정합니다. 스레드 ID를 재사용한다는 것만으로 실행이 재개되지는 않습니다.

체크포인터와 기존 스레드가 있을 때, 목적에 맞는 호출 방법을 선택하세요.

| 목적 | 호출 | 실행 |
| --- | --- | --- |
| 새 입력 제출 | `graph.invoke(input, config)` | 저장된 상태에 입력을 적용하고 진입점에서 시작합니다. |
| 오류 뒤에 계속 | `graph.invoke(None, config)` | 최신 체크포인트를 불러와 끝나지 않은 작업을 재시도합니다. `checkpoint_id`는 생략합니다. |
| `interrupt()`에 응답 | `graph.invoke(Command(resume=answer), config)` | 인터럽트의 반환값을 제공합니다. 중단된 노드는 처음부터 다시 시작합니다. |
| 이력 재생 | `graph.invoke(None, snapshot.config)` | `get_state_history()`에서 얻은 스냅숏을 사용해 그 체크포인트 이후의 노드를 다시 실행합니다. |

새 입력이 스레드를 비우지는 않습니다. LangGraph는 상태의 [리듀서](graph-api.md#reducers)를 사용해 입력을 적용합니다. 빈 상태로 시작하려면 새 `thread_id`를 사용하세요.

최신 체크포인트에 끝나지 않은 작업이 없으면, 재개는 노드를 실행하지 않고 저장된 결과를 반환합니다. 실행할 수 있는 예제는 [인터럽트 재개](interrupts.md#resuming-interrupts)와 [이력 재생](use-time-travel.md#replay)을 참고하세요. 다른 프레임워크를 감쌀 때의 엔트리포인트 재개 규칙은 [Functional API 개요](functional-api.md#run-and-resume)를 참고하세요.

### 체크포인트

특정 시점의 스레드 상태를 체크포인트라고 합니다. 체크포인트는 각 [슈퍼스텝](#super-steps)에서 저장되는 그래프 상태의 스냅숏이며 `StateSnapshot` 객체로 표현됩니다(전체 필드는 [StateSnapshot 필드](#statesnapshot-fields)를 참고하세요).

#### 슈퍼스텝

LangGraph는 각 **슈퍼스텝** 경계에서 체크포인트를 만듭니다. 슈퍼스텝은 그래프의 한 "틱"으로, 그 단계에 예약된 모든 노드가 (병렬일 수도 있게) 실행됩니다. `START -> A -> B -> END` 같은 순차 그래프에서는 입력, 노드 A, 노드 B에 각각 별도의 슈퍼스텝이 있고, 각 슈퍼스텝 뒤에 체크포인트가 만들어집니다. 슈퍼스텝 경계를 이해하는 것은 [타임 트래블](use-time-travel.md)에서 중요합니다. 체크포인트(즉 슈퍼스텝 경계)에서만 실행을 재개할 수 있기 때문입니다.

슈퍼스텝 체크포인트 외에도 LangGraph는 **노드(태스크) 수준**의 쓰기를 저장합니다. 슈퍼스텝 안의 각 노드가 끝나면, 그 출력이 진행 중인 체크포인트에 연결된 태스크 항목으로 체크포인터의 `checkpoint_writes` 테이블에 기록됩니다. 이 태스크별 쓰기 덕분에 [대기 중인 쓰기](#pending-writes) 복구가 가능합니다. 같은 슈퍼스텝의 다른 노드가 실패해도 성공한 노드의 쓰기는 이미 저장되어 있으므로 재개할 때 다시 실행할 필요가 없습니다. 슈퍼스텝이 완료되면 전체 상태 스냅숏이 커밋됩니다.

LangGraph는 슈퍼스텝 안의 개별 노드 실행에서 나온 쓰기도 저장합니다. 이 쓰기는 태스크로 저장되어 내결함성에 사용됩니다. 같은 슈퍼스텝의 다른 노드가 실패하더라도, 재개할 때 성공한 노드의 쓰기를 다시 계산할 필요가 없습니다. 이 태스크 쓰기는 완전한 `StateSnapshot` 체크포인트가 아니므로, 타임 트래블은 슈퍼스텝 경계의 완전한 체크포인트에서 재개합니다.

체크포인트는 영속적으로 저장되며, 나중에 스레드의 상태를 복원하는 데 사용할 수 있습니다.

다음과 같이 간단한 그래프를 호출할 때 어떤 체크포인트가 저장되는지 살펴보겠습니다.

```python
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver
from langchain_core.runnables import RunnableConfig
from typing import Annotated
from typing_extensions import TypedDict
from operator import add

class State(TypedDict):
    foo: str
    bar: Annotated[list[str], add]

def node_a(state: State):
    return {"foo": "a", "bar": ["a"]}

def node_b(state: State):
    return {"foo": "b", "bar": ["b"]}

workflow = StateGraph(State)
workflow.add_node(node_a)
workflow.add_node(node_b)
workflow.add_edge(START, "node_a")
workflow.add_edge("node_a", "node_b")
workflow.add_edge("node_b", END)

checkpointer = InMemorySaver()
graph = workflow.compile(checkpointer=checkpointer)

config: RunnableConfig = {"configurable": {"thread_id": "1"}}
graph.invoke({"foo": "", "bar":[]}, config)
```

그래프를 실행하고 나면 정확히 4개의 체크포인트가 있습니다.

* 다음에 실행할 노드가 [`START`](https://reference.langchain.com/python/langgraph/constants/START)인 빈 체크포인트
* 사용자 입력 `{'foo': '', 'bar': []}`가 있고 다음에 실행할 노드가 `node_a`인 체크포인트
* `node_a`의 출력 `{'foo': 'a', 'bar': ['a']}`가 있고 다음에 실행할 노드가 `node_b`인 체크포인트
* `node_b`의 출력 `{'foo': 'b', 'bar': ['a', 'b']}`가 있고 다음에 실행할 노드가 없는 체크포인트

이 예제에는 `bar` 채널에 리듀서가 있으므로 `bar` 채널 값에 두 노드의 출력이 모두 들어 있다는 점에 유의하세요.

#### 체크포인트 네임스페이스

각 체크포인트에는 어떤 그래프나 서브그래프에 속하는지 나타내는 `checkpoint_ns`(체크포인트 네임스페이스) 필드가 있습니다.

- **`""`**(빈 문자열): 체크포인트가 부모(루트) 그래프에 속합니다.
- **`"node_name:uuid"`**: 체크포인트가 해당 노드로 호출된 서브그래프에 속합니다. 중첩된 서브그래프에서는 네임스페이스가 `|` 구분자로 이어집니다(예: `"outer_node:uuid|inner_node:uuid"`).

노드 안에서 설정을 통해 체크포인트 네임스페이스에 접근할 수 있습니다.

```python
from langchain_core.runnables import RunnableConfig

def my_node(state: State, config: RunnableConfig):
    checkpoint_ns = config["configurable"]["checkpoint_ns"]
    # "" for the parent graph, "node_name:uuid" for a subgraph
```

서브그래프 상태와 체크포인트를 다루는 방법은 [서브그래프](use-subgraphs.md)를 참고하세요.

## 상태 조회와 업데이트

### 상태 조회하기

저장된 그래프 상태를 다룰 때는 [스레드 식별자](#threads)를 **반드시** 지정해야 합니다. `graph.get_state(config)`를 호출하면 그래프의 *최신* 상태를 볼 수 있습니다. 이 호출은 설정에 제공한 스레드 ID와 연결된 최신 체크포인트에 해당하는 `StateSnapshot` 객체를 반환하며, 체크포인트 ID를 제공하면 그 스레드에서 해당 체크포인트 ID와 연결된 체크포인트를 반환합니다.

```python
# get the latest state snapshot
config = {"configurable": {"thread_id": "1"}}
graph.get_state(config)

# get a state snapshot for a specific checkpoint_id
config = {"configurable": {"thread_id": "1", "checkpoint_id": "1ef663ba-28fe-6528-8002-5a559208592c"}}
graph.get_state(config)
```

이 예제에서 `get_state`의 출력은 다음과 같습니다.

```
StateSnapshot(
    values={'foo': 'b', 'bar': ['a', 'b']},
    next=(),
    config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28fe-6528-8002-5a559208592c'}},
    metadata={'source': 'loop', 'step': 2, 'parents': {}},
    created_at='2024-08-29T19:19:38.821749+00:00',
    parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f9-6ec4-8001-31981c2c39f8'}},
    tasks=()
)
```

#### StateSnapshot 필드

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `values` | `dict` | 이 체크포인트의 상태 채널 값. |
| `next` | `tuple[str, ...]` | 다음에 실행할 노드 이름. 비어 있는 `()`는 그래프가 완료되었음을 뜻합니다. |
| `config` | `dict` | `thread_id`, `checkpoint_ns`, `checkpoint_id`를 담습니다. |
| `metadata` | `dict` | 실행 메타데이터. `source`(`"input"`, `"loop"`, `"update"`, `"fork"`), `step`(슈퍼스텝 카운터), `parents`(체크포인트 네임스페이스를 키로 하는 부모 체크포인트 ID)를 담습니다. |
| `created_at` | `str` | 이 체크포인트를 만든 시각의 ISO 8601 타임스탬프. |
| `parent_config` | `dict \| None` | 이전 체크포인트의 설정. 첫 번째 체크포인트에서는 `None`입니다. |
| `tasks` | `tuple[PregelTask, ...]` | 이 단계에서 실행할 태스크. 각 태스크에는 `id`, `name`, `error`, `interrupts`가 있고, 선택적으로 `state`(`subgraphs=True`를 사용할 때의 서브그래프 스냅숏)가 있습니다. |

### 상태 이력 조회하기

[`graph.get_state_history(config)`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state_history)를 호출하면 특정 스레드의 그래프 실행 이력 전체를 얻을 수 있습니다. 설정에 제공한 스레드 ID와 연결된 `StateSnapshot` 객체의 목록을 반환합니다. 체크포인트는 시간순으로 정렬되며, 가장 최근의 체크포인트 / `StateSnapshot`이 목록의 첫 번째라는 점이 중요합니다.

```python
config = {"configurable": {"thread_id": "1"}}
list(graph.get_state_history(config))
```

이 예제에서 [`get_state_history`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.get_state_history)의 출력은 다음과 같습니다.

```
[
    StateSnapshot(
        values={'foo': 'b', 'bar': ['a', 'b']},
        next=(),
        config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28fe-6528-8002-5a559208592c'}},
        metadata={'source': 'loop', 'step': 2, 'parents': {}},
        created_at='2024-08-29T19:19:38.821749+00:00',
        parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f9-6ec4-8001-31981c2c39f8'}},
        tasks=(),
    ),
    StateSnapshot(
        values={'foo': 'a', 'bar': ['a']},
        next=('node_b',),
        config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f9-6ec4-8001-31981c2c39f8'}},
        metadata={'source': 'loop', 'step': 1, 'parents': {}},
        created_at='2024-08-29T19:19:38.819946+00:00',
        parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f4-6b4a-8000-ca575a13d36a'}},
        tasks=(PregelTask(id='6fb7314f-f114-5413-a1f3-d37dfe98ff44', name='node_b', error=None, interrupts=()),),
    ),
    StateSnapshot(
        values={'foo': '', 'bar': []},
        next=('node_a',),
        config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f4-6b4a-8000-ca575a13d36a'}},
        metadata={'source': 'loop', 'step': 0, 'parents': {}},
        created_at='2024-08-29T19:19:38.817813+00:00',
        parent_config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f0-6c66-bfff-6723431e8481'}},
        tasks=(PregelTask(id='f1b14528-5ee5-579c-949b-23ef9bfbed58', name='node_a', error=None, interrupts=()),),
    ),
    StateSnapshot(
        values={'bar': []},
        next=('__start__',),
        config={'configurable': {'thread_id': '1', 'checkpoint_ns': '', 'checkpoint_id': '1ef663ba-28f0-6c66-bfff-6723431e8481'}},
        metadata={'source': 'input', 'step': -1, 'parents': {}},
        created_at='2024-08-29T19:19:38.816205+00:00',
        parent_config=None,
        tasks=(PregelTask(id='6d27aa2e-d72b-5504-a36f-8620e54a76dd', name='__start__', error=None, interrupts=()),),
    )
]
```

![상태](../../langgraph/img/get_state.jpg.webp)

#### 특정 체크포인트 찾기

상태 이력을 필터링해 특정 기준에 맞는 체크포인트를 찾을 수 있습니다.

```python
history = list(graph.get_state_history(config))

# Find the checkpoint before a specific node executed
before_node_b = next(s for s in history if s.next == ("node_b",))

# Find a checkpoint by step number
step_2 = next(s for s in history if s.metadata["step"] == 2)

# Find checkpoints created by update_state
forks = [s for s in history if s.metadata["source"] == "update"]

# Find the checkpoint where an interrupt occurred
interrupted = next(
    s for s in history
    if s.tasks and any(t.interrupts for t in s.tasks)
)
```

#### 모든 스레드 나열하기

관리자용 화면이나 디버깅 화면을 만드는 경우처럼 체크포인터가 상태를 보관하고 있는 모든 스레드를 보려면, 체크포인트를 나열할 때 `thread_id`를 생략합니다.

`graph.get_state_history(config)`는 `config`에 `thread_id`가 필요하고 한 스레드의 이력만 반환합니다. `compile`에 전달한 것과 같은 체크포인터에서 `config=None`으로 `.list`를 호출하세요.

```python
# config=None returns checkpoints across every thread
for checkpoint_tuple in checkpointer.list(None):
    print(checkpoint_tuple.config["configurable"]["thread_id"])
```

`{}`가 아니라 `None`을 전달하세요. [`SqliteSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.sqlite.SqliteSaver)는 `None`이 아닌 설정을 모두 스레드 필터로 취급하고 `thread_id`가 없으면 예외를 발생시킵니다. 비동기 그래프에서는 `.alist(None)`을 대신 사용합니다. 이 방법은 [`InMemorySaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.memory.InMemorySaver), [`SqliteSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.sqlite.SqliteSaver), [`PostgresSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.postgres.PostgresSaver)에서 작동합니다. `.list`는 여전히 스레드당이 아니라 체크포인트당 한 행을 반환하므로, 스레드 목록을 만들려면 `thread_id`로 직접 묶어야 합니다.

### 재생

재생(replay)은 이전 체크포인트부터 단계를 다시 실행합니다. 이전 `checkpoint_id`로 그래프를 호출하면 그 체크포인트 이후의 노드를 다시 실행합니다. 체크포인트 이전의 노드는 건너뜁니다(결과가 이미 저장되어 있음). 체크포인트 이후의 노드는 LLM 호출, API 요청, [인터럽트](interrupts.md)를 포함해 다시 실행되며, 인터럽트는 재생 중에 항상 다시 발생합니다.

과거 실행을 재생하는 자세한 방법과 코드 예제는 [타임 트래블](use-time-travel.md)을 참고하세요.

![재생](../../langgraph/img/re_play.png.webp)

### 상태 업데이트하기

[`update_state`](https://reference.langchain.com/python/langgraph/graphs/#langgraph.graph.state.CompiledStateGraph.update_state)를 사용해 그래프 상태를 수정할 수 있습니다. 이 메서드는 업데이트된 값으로 새 체크포인트를 만들며, 원래 체크포인트를 수정하지 않습니다. 업데이트는 노드 업데이트와 똑같이 처리됩니다. 정의된 경우 값이 [리듀서](graph-api.md#reducers) 함수를 거치므로, 리듀서가 있는 채널은 값을 덮어쓰지 않고 *누적*합니다.

선택적으로 `as_node`를 지정해 업데이트가 어느 노드에서 온 것으로 처리될지 제어할 수 있으며, 이는 다음에 실행될 노드에 영향을 줍니다. 자세한 내용은 [타임 트래블: `as_node`](use-time-travel.md#from-a-specific-node)를 참고하세요.

![업데이트](../../langgraph/img/checkpoints_full_story.jpg.webp)

## 내구성 모드

LangGraph는 성능과 데이터 일관성 사이의 균형을 맞출 수 있는 세 가지 내구성 모드(durability mode)를 지원합니다. 모든 그래프 실행 메서드를 호출할 때 내구성 모드를 지정할 수 있습니다.

```python
graph.stream(
    {"input": "test"},
    durability="sync"
)
```

내구성이 낮은 것부터 높은 것 순으로 다음과 같습니다.

* `"exit"`: LangGraph는 성공, 오류, 휴먼 인 더 루프 인터럽트 등으로 그래프 실행이 끝날 때만 변경 사항을 저장합니다. 오래 실행되는 그래프에서 성능이 가장 좋지만, 중간 상태가 저장되지 않으므로 실행 도중의 시스템 장애(프로세스 비정상 종료 등)에서 복구할 수 없습니다.
* `"async"`: LangGraph는 다음 단계가 실행되는 동안 변경 사항을 비동기로 저장합니다. 성능과 내구성이 모두 좋지만, 실행 중에 프로세스가 비정상 종료되면 체크포인트가 기록되지 않을 작은 위험이 있습니다.

* `"sync"`: LangGraph는 다음 단계를 시작하기 전에 변경 사항을 동기로 저장합니다. 실행을 계속하기 전에 모든 체크포인트가 기록되도록 보장하므로, 약간의 성능 부담을 대가로 높은 내구성을 제공합니다.

### 새 스레드의 첫 번째 영속 체크포인트

새 스레드에서는 첫 번째 사용자 노드가 실행되기 전에 어떤 체크포인트가 커밋되는지도 내구성 모드가 결정합니다. 내부 `__start__` 슈퍼스텝이 먼저 실행되며, 단계 `0`은 그 슈퍼스텝 뒤에 기록되는 루프 체크포인트입니다.

* `"exit"`: 실행이 끝날 때까지 체크포인트가 없습니다. 실행 도중 비정상 종료되면 스레드의 기록이 남지 않습니다.
* `"async"`: LangGraph는 첫 번째 사용자 노드가 실행되기 전에 입력 체크포인트를 쓰기 시작하지만 쓰기가 끝나기를 기다리지 않습니다. 체크포인트가 커밋되기 전에 첫 번째 사용자 노드가 실행될 수 있습니다.

* `"sync"`: LangGraph는 첫 번째 사용자 노드가 실행되기 전에 입력 체크포인트(단계 `-1`)와 단계 `0` 체크포인트를 커밋합니다.

!!! warning

    어떤 모드에서든 첫 번째 체크포인트가 영속화되기 전에 비정상 종료되면, 그 스레드는 한 번도 호출되지 않은 스레드와 구별할 수 없습니다. 두 경우 모두 `get_tuple()`은 `None`을 반환하고 `invoke(None, config)`는 `EmptyInputError`를 발생시킵니다. "접수된 적 없음"과 "접수되었지만 유실됨"을 구별해야 한다면 체크포인터 바깥에 접수 사실을 기록하세요. 예를 들어 `invoke`를 호출하기 전에 자체 저장소에 아웃박스(outbox) 행을 커밋합니다.

## 체크포인트 저장 공간 최적화하기

기본적으로 LangGraph 체크포인트는 슈퍼스텝마다 모든 상태 채널의 전체 값을 기록합니다. 여러 턴의 대화처럼 많은 데이터가 누적되는 오래 실행되는 스레드에서는 시간이 지나면서 저장 공간이 크게 늘어날 수 있습니다.

[`DeltaChannel`](https://reference.langchain.com/python/langgraph/channels/delta/DeltaChannel)은 누적된 전체 값 대신 증분 델타만 저장해, 추가가 많은 채널의 체크포인트 크기를 크게 줄입니다. 사용법과 저장 공간 대 지연 시간의 절충은 [DeltaChannel](pregel.md#deltachannel)을 참고하세요.

!!! warning

    `DeltaChannel`에는 `langgraph>=1.2`가 필요하며 현재 베타입니다. API는 이후 릴리스에서 바뀔 수 있습니다.

## 체크포인터 라이브러리

내부적으로 체크포인트 저장은 [`BaseCheckpointSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver) 인터페이스를 따르는 체크포인터 객체가 담당합니다. LangGraph는 여러 체크포인터 구현을 제공하며, 모두 독립적으로 설치할 수 있는 라이브러리로 구현되어 있습니다.

!!! note

    사용할 수 있는 제공자는 [체크포인터 통합](https://docs.langchain.com/oss/python/integrations/checkpointers/index)을 참고하세요.

* `langgraph-checkpoint`: 체크포인터 저장기의 기본 인터페이스([`BaseCheckpointSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver))와 직렬화/역직렬화 인터페이스([`SerializerProtocol`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.base.SerializerProtocol))입니다. 실험용 인메모리 체크포인터 구현([`InMemorySaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.memory.InMemorySaver))이 들어 있습니다. LangGraph에는 `langgraph-checkpoint`가 포함되어 있습니다.
* `langgraph-checkpoint-sqlite`: SQLite 데이터베이스를 사용하는 LangGraph 체크포인터 구현([`SqliteSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.sqlite.SqliteSaver) / [`AsyncSqliteSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.sqlite.aio.AsyncSqliteSaver))입니다. 실험과 로컬 워크플로에 적합합니다. 별도로 설치해야 합니다.
* `langgraph-checkpoint-postgres`: Postgres 데이터베이스를 사용하는 고급 체크포인터([`PostgresSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.postgres.PostgresSaver) / [`AsyncPostgresSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.postgres.aio.AsyncPostgresSaver))로, LangSmith에서 사용합니다. 프로덕션에 적합합니다. 별도로 설치해야 합니다.
* `langgraph-checkpoint-mongodb`: MongoDB를 사용하는 고급 체크포인터(`MongoDBSaver` / `AsyncMongoDBSaver`)입니다. 프로덕션에 적합합니다. 별도로 설치해야 합니다.
* `langchain-azure-cosmosdb`: Azure Cosmos DB for NoSQL을 사용하는 LangGraph 체크포인터 구현([`CosmosDBSaverSync`](https://reference.langchain.com/python/langchain-azure-cosmosdb/) / [`CosmosDBSaver`](https://reference.langchain.com/python/langchain-azure-cosmosdb/))입니다. Azure를 쓰는 프로덕션에 적합합니다. 동기와 비동기 작업을 모두 지원하며 Microsoft Entra ID 인증을 사용할 수 있습니다. 별도로 설치해야 합니다.

### 체크포인터 인터페이스

각 체크포인터는 [`BaseCheckpointSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver) 인터페이스를 따르며 다음 메서드를 구현합니다.

* `.put` - 설정 및 메타데이터와 함께 체크포인트를 저장합니다.
* `.put_writes` - 체크포인트에 연결된 중간 쓰기(즉 [대기 중인 쓰기](#pending-writes))를 저장합니다.
* `.get_tuple` - 주어진 설정(`thread_id`와 `checkpoint_id`)의 체크포인트 튜플을 가져옵니다. `graph.get_state()`에서 `StateSnapshot`을 채우는 데 사용됩니다.
* `.list` - 주어진 설정과 필터 기준에 맞는 체크포인트를 나열합니다. `graph.get_state_history()`에서 상태 이력을 채우는 데 사용됩니다. 모든 스레드의 체크포인트를 나열하려면 `config=None`을 전달합니다. [모든 스레드 나열하기](#list-every-thread)를 참고하세요.

체크포인터를 비동기 그래프 실행(즉 `.ainvoke`, `.astream`, `.abatch`로 그래프 실행)에 사용하면 위 메서드의 비동기 버전(`.aput`, `.aput_writes`, `.aget_tuple`, `.alist`)이 사용됩니다.

!!! note

    그래프를 비동기로 실행하려면 [`InMemorySaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.memory.InMemorySaver)나, Sqlite/Postgres 체크포인터의 비동기 버전인 [`AsyncSqliteSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.sqlite.aio.AsyncSqliteSaver) / [`AsyncPostgresSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.postgres.aio.AsyncPostgresSaver)를 사용할 수 있습니다.

### 직렬화기

체크포인터가 그래프 상태를 저장할 때는 상태의 채널 값을 직렬화해야 합니다. 이 작업은 직렬화기(serializer) 객체가 수행합니다.

`langgraph_checkpoint`는 직렬화기를 구현하기 위한 [프로토콜](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.base.SerializerProtocol)을 정의하고, LangChain과 LangGraph의 기본 타입, datetime, enum 등 다양한 타입을 처리하는 기본 구현([`JsonPlusSerializer`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.jsonplus.JsonPlusSerializer))을 제공합니다.

#### `pickle`로 직렬화하기

기본 직렬화기인 [`JsonPlusSerializer`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.jsonplus.JsonPlusSerializer)는 내부적으로 ormsgpack과 JSON을 사용하며, 이는 모든 타입의 객체에 적합하지는 않습니다.

Pandas 데이터프레임처럼 msgpack 인코더가 현재 지원하지 않는 객체에 대해 pickle로 대체하고 싶다면 [`JsonPlusSerializer`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.jsonplus.JsonPlusSerializer)의 `pickle_fallback` 인수를 사용할 수 있습니다.

```python
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.checkpoint.serde.jsonplus import JsonPlusSerializer

# ... Define the graph ...
graph.compile(
    checkpointer=InMemorySaver(serde=JsonPlusSerializer(pickle_fallback=True))
)
```

#### 암호화

체크포인터는 저장하는 모든 상태를 선택적으로 암호화할 수 있습니다. 활성화하려면 [`BaseCheckpointSaver`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver) 구현의 `serde` 인수에 [`EncryptedSerializer`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.encrypted.EncryptedSerializer)의 인스턴스를 전달합니다. 암호화된 직렬화기를 만드는 가장 쉬운 방법은 `LANGGRAPH_AES_KEY` 환경 변수에서 AES 키를 읽는(또는 `key` 인수를 받는) [`from_pycryptodome_aes`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.encrypted.EncryptedSerializer.from_pycryptodome_aes)를 사용하는 것입니다.

```python
import sqlite3

from langgraph.checkpoint.serde.encrypted import EncryptedSerializer
from langgraph.checkpoint.sqlite import SqliteSaver

serde = EncryptedSerializer.from_pycryptodome_aes()  # reads LANGGRAPH_AES_KEY
checkpointer = SqliteSaver(sqlite3.connect("checkpoint.db"), serde=serde)
```

```python
from langgraph.checkpoint.serde.encrypted import EncryptedSerializer
from langgraph.checkpoint.postgres import PostgresSaver

serde = EncryptedSerializer.from_pycryptodome_aes()
checkpointer = PostgresSaver.from_conn_string("postgresql://...", serde=serde)
checkpointer.setup()
```

LangSmith에서 실행할 때는 `LANGGRAPH_AES_KEY`가 있으면 암호화가 자동으로 활성화되므로 환경 변수만 제공하면 됩니다. [`CipherProtocol`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.base.CipherProtocol)을 구현해 [`EncryptedSerializer`](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.serde.encrypted.EncryptedSerializer)에 제공하면 다른 암호화 방식을 사용할 수 있습니다.

## 사용자 지정 체크포인터 만들기

!!! tip

    구현하면서 [적합성 테스트 모음](#testing-with-the-conformance-suite)으로 검증하세요. 다섯 가지 기본 메서드 전부와 델타 채널을 포함한 확장 기능을 다룹니다. 출시하기 전에 CI에서 실행하세요.

이 절에서는 사용자 지정 저장소 백엔드를 위해 `BaseCheckpointSaver`를 처음부터 구현하는 방법을 다룹니다. 이미 작동하는 체크포인터가 있고 델타 채널 지원만 추가하면 된다면 [델타 채널 지원](#delta-channel-support)으로 건너뛰세요.

### 개요

LangGraph의 지속성 계층은 두 가지 저장 추상화를 기반으로 합니다.

- **체크포인트 테이블**: 슈퍼스텝당 한 행. 직렬화된 그래프 상태(`channel_values`, `channel_versions`, `versions_seen`)를 저장하고 부모 체크포인트에 연결됩니다.
- **쓰기 테이블**: 슈퍼스텝 안의 노드 출력당 한 행. 체크포인트에 연결된 `(task_id, channel, value)` 튜플을 저장합니다.

체크포인터는 두 테이블을 모두 관리합니다. `put`은 체크포인트 행을 쓰고, `put_writes`는 노드 출력 행을 쓰며, `get_tuple`은 둘 다 다시 읽어 `CheckpointTuple`로 만듭니다.

### 기본 계약

`BaseCheckpointSaver`의 서브클래스를 만들고 다음 다섯 메서드를 구현합니다. 모두 필수이며, 기본 메서드가 빠지면 런타임에 `NotImplementedError`가 발생합니다.

```python
from collections.abc import AsyncIterator, Iterator, Sequence
from typing import Any
from langchain_core.runnables import RunnableConfig
from langgraph.checkpoint.base import (
    BaseCheckpointSaver,
    ChannelVersions,
    Checkpoint,
    CheckpointMetadata,
    CheckpointTuple,
)

class MyCheckpointer(BaseCheckpointSaver):
    async def aput(
        self,
        config: RunnableConfig,
        checkpoint: Checkpoint,
        metadata: CheckpointMetadata,
        new_versions: ChannelVersions,
    ) -> RunnableConfig:
        ...

    async def aput_writes(
        self,
        config: RunnableConfig,
        writes: Sequence[tuple[str, Any]],
        task_id: str,
        task_path: str = "",
    ) -> None:
        ...

    async def aget_tuple(self, config: RunnableConfig) -> CheckpointTuple | None:
        ...

    async def alist(
        self,
        config: RunnableConfig | None,
        *,
        filter: dict[str, Any] | None = None,
        before: RunnableConfig | None = None,
        limit: int | None = None,
    ) -> AsyncIterator[CheckpointTuple]:
        ...
        yield  # make this an async generator

    async def adelete_thread(self, thread_id: str) -> None:
        ...
```

#### put / aput

체크포인트 행 하나를 저장합니다. 저장된 `checkpoint_id`가 담긴 업데이트된 설정을 반환합니다.

주요 요구 사항은 다음과 같습니다.

- `self.serde.dumps_typed(checkpoint)`로 체크포인트를 직렬화합니다. 델타 채널이 사용하는 `_DeltaSnapshot` 블롭을 포함해 모든 LangGraph 고유 타입을 처리합니다.
- `metadata`를 전부 저장합니다. 알 수 없는 키를 제거하지 마세요. LangGraph는 마이너 릴리스에서 새 메타데이터 필드(델타 채널용 `counters_since_delta_snapshot` 등)를 추가하며, 이를 버리면 기능이 조용히 깨집니다.
- `config["configurable"].get("checkpoint_id")`를 부모 체크포인트 ID로 저장해 `get_tuple`이 `parent_config`를 채울 수 있게 합니다.

```python
async def aput(self, config, checkpoint, metadata, new_versions):
    thread_id = config["configurable"]["thread_id"]
    checkpoint_ns = config["configurable"]["checkpoint_ns"]
    checkpoint_id = checkpoint["id"]
    parent_id = config["configurable"].get("checkpoint_id")

    type_, blob = self.serde.dumps_typed(checkpoint)
    serialized_metadata = self.serde.dumps_typed(metadata)

    await self.db.execute(
        "INSERT INTO checkpoints (...) VALUES (...)",
        thread_id, checkpoint_ns, checkpoint_id, parent_id,
        type_, blob, *serialized_metadata,
    )
    return {
        "configurable": {
            "thread_id": thread_id,
            "checkpoint_ns": checkpoint_ns,
            "checkpoint_id": checkpoint_id,
        }
    }
```

#### put_writes / aput_writes

현재 슈퍼스텝 안의 태스크 하나에 대한 노드 출력 행을 저장합니다. 이 행들은 `(thread_id, checkpoint_ns, checkpoint_id)`로 체크포인트에 연결됩니다.

```python
async def aput_writes(self, config, writes, task_id, task_path=""):
    thread_id = config["configurable"]["thread_id"]
    checkpoint_ns = config["configurable"]["checkpoint_ns"]
    checkpoint_id = config["configurable"]["checkpoint_id"]

    rows = []
    for idx, (channel, value) in enumerate(writes):
        type_, blob = self.serde.dumps_typed(value)
        final_idx = WRITES_IDX_MAP.get(channel, idx)
        rows.append((thread_id, checkpoint_ns, checkpoint_id,
                      task_id, task_path, final_idx, channel, type_, blob))

    await self.db.executemany("INSERT INTO writes (...) VALUES (...)", rows)
```

`langgraph.checkpoint.base`에서 `WRITES_IDX_MAP`을 임포트합니다. 특수 채널(`__error__`, `__interrupt__` 등)을 예약된 음수 인덱스에 매핑해 일반 쓰기 인덱스와 충돌하지 않게 합니다.

#### get_tuple / aget_tuple

체크포인트를 조회합니다. 설정에는 다음이 들어 있을 수 있습니다.

- **`checkpoint_id` 없음**: 해당 스레드 + 네임스페이스의 최신 체크포인트를 반환합니다.
- **특정 `checkpoint_id`**: 정확히 그 체크포인트를 반환합니다.

**두 경로 모두 올바르게 작동해야 합니다.** 특정 ID 경로는 타임 트래블에 사용되며, 더 중요하게는 그래프를 호출할 때마다 델타 채널 상태를 재구성하는 데 사용됩니다([델타 채널 지원](#delta-channel-support) 참고). 특정 ID 조회가 잘못되면 델타 채널 상태가 조용히 손상됩니다.

```python
async def aget_tuple(self, config):
    thread_id = config["configurable"]["thread_id"]
    checkpoint_ns = config["configurable"].get("checkpoint_ns", "")
    checkpoint_id = config["configurable"].get("checkpoint_id")

    if checkpoint_id:
        row = await self.db.fetchone(
            "SELECT * FROM checkpoints "
            "WHERE thread_id=? AND checkpoint_ns=? AND checkpoint_id=?",
            thread_id, checkpoint_ns, checkpoint_id,
        )
    else:
        row = await self.db.fetchone(
            "SELECT * FROM checkpoints "
            "WHERE thread_id=? AND checkpoint_ns=? "
            "ORDER BY checkpoint_id DESC LIMIT 1",
            thread_id, checkpoint_ns,
        )

    if row is None:
        return None

    writes = await self.db.fetchall(
        "SELECT task_id, channel, type, value FROM writes "
        "WHERE thread_id=? AND checkpoint_ns=? AND checkpoint_id=? "
        "ORDER BY task_id, idx",
        thread_id, checkpoint_ns, row["checkpoint_id"],
    )
    pending_writes = [
        (w["task_id"], w["channel"], self.serde.loads_typed((w["type"], w["value"])))
        for w in writes
    ]

    checkpoint = self.serde.loads_typed((row["type"], row["blob"]))
    metadata = self.serde.loads_typed((row["metadata_type"], row["metadata"]))

    parent_config = None
    if row["parent_checkpoint_id"]:
        parent_config = {
            "configurable": {
                "thread_id": thread_id,
                "checkpoint_ns": checkpoint_ns,
                "checkpoint_id": row["parent_checkpoint_id"],
            }
        }

    return CheckpointTuple(
        config={
            "configurable": {
                "thread_id": thread_id,
                "checkpoint_ns": checkpoint_ns,
                "checkpoint_id": row["checkpoint_id"],
            }
        },
        checkpoint=checkpoint,
        metadata=metadata,
        parent_config=parent_config,
        pending_writes=pending_writes,
    )
```

!!! warning

    **특정 ID 조회에는 행 키 / 인덱스 설계가 중요합니다.** 저장소가 `checkpoint_id`를 포함하지 않는 시간순 키(예: 뒤집은 타임스탬프)를 사용하면 ID로 행을 직접 읽을 수 없습니다. 행 키에 `checkpoint_id`를 인코딩하거나 보조 인덱스를 만들어야 합니다. 조회할 때마다 값 필터로 스캔하는 방법도 작동은 하지만 확장되지 않습니다.

#### list / alist

스레드의 체크포인트를 최신순으로 반환합니다. `before`(그 설정의 `checkpoint_id`보다 오래된 체크포인트만 반환)와 `limit`를 따릅니다.

#### delete_thread / adelete_thread

스레드의 모든 체크포인트와 쓰기를 삭제합니다. 체크포인트 행과 쓰기 행을 모두 삭제해야 합니다.

### 행 키 / 인덱스 설계

체크포인트를 저장하고 인덱싱하는 방식은 정확성과 성능에 직접 영향을 줍니다.

**권장 스키마(SQL):**

```sql
CREATE TABLE checkpoints (
    thread_id          TEXT NOT NULL,
    checkpoint_ns      TEXT NOT NULL DEFAULT '',
    checkpoint_id      TEXT NOT NULL,   -- ULID, lexicographically sortable newest-last
    parent_checkpoint_id TEXT,
    type               TEXT,
    checkpoint         BYTEA,
    metadata           JSONB,
    PRIMARY KEY (thread_id, checkpoint_ns, checkpoint_id)
);

CREATE TABLE writes (
    thread_id     TEXT NOT NULL,
    checkpoint_ns TEXT NOT NULL DEFAULT '',
    checkpoint_id TEXT NOT NULL,
    task_id       TEXT NOT NULL,
    task_path     TEXT NOT NULL DEFAULT '',
    idx           INTEGER NOT NULL,
    channel       TEXT NOT NULL,
    type          TEXT,
    value         BYTEA,
    PRIMARY KEY (thread_id, checkpoint_ns, checkpoint_id, task_id, task_path, idx)
);
```

`checkpoint_id`는 ULID이므로 사전순으로 정렬되며, 값이 클수록 최신입니다. "최신 조회"는 `ORDER BY checkpoint_id DESC LIMIT 1`이고, "ID로 조회"는 기본 키의 동등 조회입니다.

**SQL이 아닌 저장소의 경우:** 같은 원칙이 적용됩니다. 어떤 키 체계를 쓰든 `(thread_id, checkpoint_ns, checkpoint_id)`로 직접 조회하는 작업은 O(1)이거나 그에 가까워야 합니다. ID로 체크포인트를 찾는 유일한 방법이 스레드의 모든 행을 스캔하는 것뿐인 설계는 피하세요.

### 직렬화

체크포인트, 쓰기, 메타데이터에는 항상 `self.serde`(`BaseCheckpointSaver`에서 상속하며 기본값은 `JsonPlusSerializer`)를 사용하세요. 메타데이터에 `pickle`을 직접 사용하지 마세요. 작동은 하지만 `JsonPlusSerializer`가 사람이 읽을 수 있는 출력을 만들고 버전 관리를 더 잘 처리합니다.

`JsonPlusSerializer`는 다음을 포함한 모든 LangGraph 고유 타입을 자동으로 처리합니다.

- `_DeltaSnapshot`: 델타 채널이 사용하는 센티널 블롭(msgpack 확장 코드 7)
- Pydantic v2 모델, 데이터클래스, numpy 배열, datetime, enum 등

사용자 지정 직렬화기를 작성한다면 `langgraph.checkpoint.serde.types`의 `_DeltaSnapshot`을 왕복 변환할 수 있는지 확인하세요.

### 확장 기능

다음 메서드는 선택 사항이지만 구현하면 Agent Server의 추가 기능을 사용할 수 있습니다. 저장소 백엔드가 효율적으로 지원할 수 있다면 구현하세요.

| 메서드 | 가능해지는 기능 |
|---|---|
| `adelete_for_runs` | 롤백 멀티태스크 전략 |
| `acopy_thread` | 효율적인 스레드 포크 |
| `aprune` | 스레드 이력 정리 |
| `aget_delta_channel_history` | 효율적인 델타 채널 상태 재구성(아래 참고) |

Agent Server는 시작할 때 체크포인터가 구현한 기능을 자동으로 감지하고 해당 기능을 활성화합니다.

### 델타 채널 지원

!!! info

    **DeltaChannel은 베타입니다.** 설계가 안정화되는 동안 API와 디스크 표현이 바뀔 수 있습니다.

`DeltaChannel`은 체크포인트 블롭에 전체 채널 값 대신 센티널(`MISSING`)만 저장하는 리듀서 채널입니다. 상태는 조상의 쓰기를 리듀서로 재생해 재구성합니다. 이렇게 하면 `messages`처럼 시간이 지나며 누적되는 채널에서 체크포인트 블롭이 단계마다 O(N)이 아니라 O(1)이 됩니다.

#### 런타임에 필요한 것

`channel_values`에 델타 채널이 없는 체크포인트를 불러올 때 LangGraph는 `saver.get_delta_channel_history(config=config, channels=[...])`를 호출합니다. 이 호출은 각 채널에 대해 다음을 반환합니다.

- **`writes`**: 가장 가까운 스냅숏까지의 조상 체인에서 그 채널에 대한 모든 쓰기(오래된 것부터).
- **`seed`**(선택): 스냅숏이 있는 가장 가까운 조상에 저장된 `_DeltaSnapshot` 블롭. 스냅숏을 찾지 못하고 루트에 도달하면 없습니다.

그런 다음 런타임은 `channel.from_checkpoint(seed)`와 `channel.replay_writes(writes)`를 호출해 실제 값을 재구성합니다.

#### 기본 구현

`BaseCheckpointSaver`는 올바른 `get_tuple` 구현이라면 무엇과도 작동하는 기본 `get_delta_channel_history`를 제공합니다.

```python
# Simplified from BaseCheckpointSaver
def get_delta_channel_history(self, *, config, channels):
    target = self.get_tuple(config)          # load the head checkpoint
    cursor = target.parent_config            # walk from its parent
    collected = {ch: [] for ch in channels}
    seed = {}
    remaining = set(channels)

    while cursor and remaining:
        tup = self.get_tuple(cursor)         # ← requires correct by-id lookup
        if tup is None:
            break
        for write in reversed(tup.pending_writes or []):
            if write[1] in remaining:
                collected[write[1]].append(write)
        for ch in list(remaining):
            if ch in tup.checkpoint["channel_values"]:
                seed[ch] = tup.checkpoint["channel_values"][ch]
                remaining.discard(ch)
        cursor = tup.parent_config

    return {
        ch: {"writes": list(reversed(collected[ch])), **({"seed": seed[ch]} if ch in seed else {})}
        for ch in channels
    }
```

**핵심 의존성:** `get_tuple(cursor)`는 항상 특정 `checkpoint_id`(부모의 ID)로 호출됩니다. 그 조회가 `None`을 반환하면 탐색이 즉시 멈추고 모든 델타 채널이 오류 없이 조용히 빈 값으로 재구성됩니다. 그래서 `get_tuple`의 특정 ID 경로가 올바라야 합니다.

#### 성능을 위한 재정의

기본 탐색은 조상 체크포인트마다 `get_tuple`을 한 번씩 호출합니다. 쿼리 지원이 좋은 백엔드에서는 `get_delta_channel_history`(와 그 비동기 버전)를 재정의해 두 번의 쿼리로 조상 체인과 쓰기를 조회하세요.

```python
async def aget_delta_channel_history(self, *, config, channels):
    if not channels:
        return {}

    thread_id = config["configurable"]["thread_id"]
    checkpoint_ns = config["configurable"].get("checkpoint_ns", "")
    checkpoint_id = config["configurable"]["checkpoint_id"]

    # Stage 1: stream ancestors newest-first until every channel has a seed
    ancestors = await self.db.fetchall(
        "SELECT checkpoint_id, parent_checkpoint_id, type, checkpoint "
        "FROM checkpoints "
        "WHERE thread_id=? AND checkpoint_ns=? AND checkpoint_id < ? "
        "ORDER BY checkpoint_id DESC",
        thread_id, checkpoint_ns, checkpoint_id,
    )

    chain_by_ch: dict[str, list[str]] = {ch: [] for ch in channels}
    seed_by_ch: dict[str, Any] = {}
    remaining = set(channels)
    cur_id = config["configurable"]["checkpoint_id"]

    for row in ancestors:
        if not remaining:
            break
        parent_id = row["parent_checkpoint_id"]
        ckpt = self.serde.loads_typed((row["type"], row["checkpoint"]))
        cv = ckpt.get("channel_values") or {}
        for ch in list(remaining):
            chain_by_ch[ch].append(row["checkpoint_id"])
            if ch in cv:
                seed_by_ch[ch] = cv[ch]
                remaining.discard(ch)
        cur_id = parent_id

    # Stage 2: fetch writes for each channel's ancestor chain in one query
    result: dict[str, DeltaChannelHistory] = {}
    for ch in channels:
        chain = chain_by_ch[ch]
        if not chain:
            entry: DeltaChannelHistory = {"writes": []}
            if ch in seed_by_ch:
                entry["seed"] = seed_by_ch[ch]
            result[ch] = entry
            continue

        write_rows = await self.db.fetchall(
            f"SELECT checkpoint_id, task_id, idx, type, value FROM writes "
            f"WHERE thread_id=? AND checkpoint_ns=? AND channel=? "
            f"AND checkpoint_id IN ({','.join('?' * len(chain))})"
            f"ORDER BY checkpoint_id, task_id, idx",
            thread_id, checkpoint_ns, ch, *chain,
        )
        writes_by_cid: dict[str, list[PendingWrite]] = {}
        for row in write_rows:
            cid = row["checkpoint_id"]
            value = self.serde.loads_typed((row["type"], row["value"]))
            writes_by_cid.setdefault(cid, []).append((row["task_id"], ch, value))

        # chain is newest-first; iterate oldest-first to get correct replay order
        collected: list[PendingWrite] = []
        for cid in reversed(chain):
            collected.extend(writes_by_cid.get(cid, []))

        entry = {"writes": collected}
        if ch in seed_by_ch:
            entry["seed"] = seed_by_ch[ch]
        result[ch] = entry

    return result
```

#### 델타 채널이 있을 때의 정리

`DeltaChannel` 상태는 체크포인트 하나에 온전히 담겨 있지 않고, 가장 가까운 `_DeltaSnapshot`까지의 조상 쓰기 체인에 의존합니다. `prune`이나 `delete_for_runs`를 구현한다면, 남아 있는 체크포인트의 델타 채널이 의존하는 쓰기 행을 삭제해서는 안 됩니다.

안전한 방법은 다음과 같습니다.

1. **정리하기 전에 탐색하기**: 유지하려는 각 체크포인트에 대해 조상 체인을 따라가며 가장 가까운 `_DeltaSnapshot`까지의 모든 쓰기 행을 삭제 불가로 표시합니다.
2. **정리하기 전에 스냅숏 강제하기**: 유지할 체크포인트에 `channel_values[ch] = _DeltaSnapshot(reconstructed_value)`를 다시 기록한 다음 조상을 자유롭게 삭제합니다.
3. **델타 채널 스레드는 정리하지 않기**: 아직 정리가 필요하지 않다면 단기적으로 가장 안전한 방법입니다.

#### 델타 채널이 있는 스레드 복사하기

`copy_thread`를 구현할 때는 맨 앞의 체크포인트만이 아니라 전체 조상 체인을 복사하세요. 대상 스레드에는 모든 델타 채널에 대해 최소 하나의 `_DeltaSnapshot`까지 거슬러 올라가는 쓰기 행이 있어야 합니다. 그렇지 않으면 복사 뒤에 그 채널들이 빈 값으로 재구성됩니다.

### 적합성 테스트 모음으로 테스트하기

`langgraph-checkpoint-conformance`는 델타 채널 이력을 포함한 전체 계약에 대해 구현을 검증합니다.

```python
pip install langgraph-checkpoint-conformance
```

```python
import asyncio
from langgraph.checkpoint.conformance import checkpointer_test, validate

@checkpointer_test(name="MyCheckpointer")
async def my_checkpointer():
    async with MyCheckpointer.create() as saver:
        yield saver

async def main():
    report = await validate(my_checkpointer)
    report.print_report()
    # Fails the process if any base capability is missing or broken
    if not report.passed_all_base():
        raise RuntimeError("Checkpointer failed conformance suite")

asyncio.run(main())
```

이 테스트 모음은 체크포인터가 구현한 확장 기능(`aget_delta_channel_history` 포함)을 자동으로 감지하고 각각에 해당하는 테스트를 실행합니다. 출시하기 전에 CI의 일부로 실행하세요.
