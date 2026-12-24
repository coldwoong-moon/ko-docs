<!-- 원문: https://docs.langchain.com/oss/python/langgraph/pregel | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph 런타임

[`Pregel`](https://reference.langchain.com/python/langgraph/pregel/main/Pregel)은 LangGraph 애플리케이션의 실행을 관리하는 LangGraph 런타임을 구현합니다.

[StateGraph](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)를 컴파일하거나 [`@entrypoint`](https://reference.langchain.com/python/langgraph/func/entrypoint)를 만들면 입력으로 호출할 수 있는 [`Pregel`](https://reference.langchain.com/python/langgraph/pregel/main/Pregel) 인스턴스가 만들어집니다.

이 안내서는 런타임을 개괄적으로 설명하고 Pregel로 직접 애플리케이션을 구현하는 방법을 안내합니다.

> **참고:** [`Pregel`](https://reference.langchain.com/python/langgraph/pregel/main/Pregel) 런타임의 이름은 그래프를 사용한 대규모 병렬 계산의 효율적인 방법을 기술한 [Google의 Pregel 알고리즘](https://research.google/pubs/pub37252/)에서 따왔습니다.

## 개요

LangGraph에서 Pregel은 [**액터**](https://en.wikipedia.org/wiki/Actor_model)와 **채널**을 하나의 애플리케이션으로 결합합니다. **액터**는 채널에서 데이터를 읽고 채널에 데이터를 씁니다. Pregel은 **Pregel 알고리즘**/**벌크 동기 병렬**(Bulk Synchronous Parallel) 모델에 따라 애플리케이션의 실행을 여러 단계로 구성합니다.

각 단계는 세 국면으로 이루어집니다.

* **계획**: 이 단계에서 실행할 **액터**를 결정합니다. 예를 들어 첫 단계에서는 특별한 **입력** 채널을 구독하는 **액터**를 선택하고, 이후 단계에서는 이전 단계에서 업데이트된 채널을 구독하는 **액터**를 선택합니다.
* **실행**: 모두 완료되거나, 하나가 실패하거나, 타임아웃에 도달할 때까지 선택된 모든 **액터**를 병렬로 실행합니다. 이 국면에서 채널 업데이트는 다음 단계까지 액터에게 보이지 않습니다.
* **업데이트**: 이 단계에서 **액터**가 쓴 값으로 채널을 업데이트합니다.

실행할 **액터**가 더 이상 선택되지 않거나 최대 단계 수에 도달할 때까지 반복합니다.

## 액터

**액터**(actor)는 `PregelNode`입니다. 채널을 구독하고, 채널에서 데이터를 읽고, 채널에 데이터를 씁니다. Pregel 알고리즘의 **액터**라고 생각할 수 있습니다. `PregelNodes`는 LangChain의 Runnable 인터페이스를 구현합니다.

## 채널

채널(channel)은 액터(PregelNode) 사이의 통신에 사용됩니다. 각 채널에는 값 타입, 업데이트 타입, 업데이트 함수가 있습니다. 업데이트 함수는 일련의 업데이트를 받아 저장된 값을 수정합니다. 채널은 한 체인에서 다른 체인으로 데이터를 보내거나, 체인이 이후 단계의 자기 자신에게 데이터를 보내는 데 사용할 수 있습니다.

### LastValue

[`LastValue`](https://reference.langchain.com/python/langgraph/channels/last_value/LastValue)는 기본 채널 타입입니다. 이전 값을 덮어쓰고 마지막으로 쓴 값을 저장합니다. 입력 값과 출력 값, 또는 한 단계에서 다음 단계로 데이터를 전달하는 데 사용하세요.

```python
from langgraph.channels import LastValue

channel: LastValue[int] = LastValue(int)
```

### Topic

[`Topic`](https://reference.langchain.com/python/langgraph/channels/topic/Topic)은 액터 사이에서 여러 값을 보내거나 단계에 걸쳐 출력을 누적하는 데 유용한 설정 가능한 PubSub 채널입니다. 값의 중복을 제거하거나 실행 중에 쓴 모든 값을 누적하도록 설정할 수 있습니다.

```python
from langgraph.channels import Topic

# Accumulate all values written across steps
channel: Topic[str] = Topic(str, accumulate=True)
```

### BinaryOperatorAggregate

[`BinaryOperatorAggregate`](https://reference.langchain.com/python/langgraph/channels/binop/BinaryOperatorAggregate)는 현재 값과 새 업데이트 각각에 이항 연산자를 적용해 업데이트되는 영속 값을 저장합니다. 단계에 걸친 누적 집계를 계산하는 데 사용하세요.

```python
import operator
from langgraph.channels import BinaryOperatorAggregate

# Running total: each write adds to the current value
total = BinaryOperatorAggregate(int, operator.add)
```

### DeltaChannel

!!! warning

    `DeltaChannel`은 `langgraph>=1.2`가 필요하며 현재 **베타**입니다. 이후 릴리스에서 API가 변경될 수 있습니다.

[`DeltaChannel`](https://reference.langchain.com/python/langgraph/channels/delta/DeltaChannel)은 누적된 전체 값이 아니라 각 단계의 증분 델타만 저장합니다. 자주 쓰이고 시간이 지나며 큰 값이 누적되는 채널, 예를 들어 오래 실행되는 스레드의 대화 메시지 리스트에 가장 유용합니다. 델타 저장이 없으면 모든 체크포인트에 전체 리스트가 다시 직렬화됩니다. `DeltaChannel`을 사용하면 각 단계에서 쓴 새 메시지만 저장됩니다.

!!! tip

    채널에 자주 쓰면서 시간이 지나며 크기도 커진다면 `DeltaChannel`을 고려하세요. 좋은 신호는 특정 채널의 체크포인트 크기가 스레드 길이에 비례해 커지는 것입니다. 그렇다면 `DeltaChannel`이 잘 맞을 가능성이 높습니다.

일반 리듀서를 사용할 때와 같은 방식으로 `Annotated` 타입 어노테이션에 `DeltaChannel`을 사용합니다.

```python
from typing import Annotated, Sequence
from typing_extensions import TypedDict
from langgraph.channels import DeltaChannel

def my_reducer(state: list[str], writes: Sequence[list[str]]) -> list[str]:
    result = list(state)
    for write in writes:
        result.extend(write)
    return result

class State(TypedDict):
    messages: Annotated[list[str], DeltaChannel(my_reducer)]
```

#### 벌크 리듀서 요구 사항

`DeltaChannel`에 전달하는 `reducer`는 **벌크 리듀서**입니다. 표준 리듀서처럼 쌍 단위로 받는 것이 아니라, 현재 상태와 현재 단계의 모든 쓰기로 이루어진 *시퀀스*를 한 번의 호출로 받습니다. 업데이트마다 리듀서가 한 번씩 호출되는, `StateGraph`에서 `Annotated`와 함께 쓰는 키별 리듀서와는 다릅니다.

!!! warning

    벌크 리듀서는 **결합 법칙을 만족해야 합니다**(배치 방식에 대해 불변).

    ```
    reducer(reducer(state, [xs]), [ys]) == reducer(state, [xs, ys])
    ```

    리듀서가 결합 법칙을 만족하지 않으면 LangGraph가 단계에 걸쳐 쓰기를 배치하는 방식에 따라 재구성된 상태가 달라져 일관되지 않은 동작이 나타날 수 있습니다.

!!! warning

    **리듀서는 쓸 때가 아니라 재구성할 때 실행됩니다.** [`BinaryOperatorAggregate`](https://reference.langchain.com/python/langgraph/channels/binop/BinaryOperatorAggregate)의 리듀서는 쓰기 시점에 호출되어 결합된 값이 체크포인트에 직렬화됩니다. 이와 달리 `DeltaChannel` 리듀서는 저장된 쓰기에서 채널 값을 *다시 만들 때* 호출됩니다. 직렬화되는 것은 단계별 원시 쓰기이며, 리듀서는 값이 구체화될 때, 즉 다음 읽기, 다음 단계의 액터, 이력 재생 시에만 호출됩니다.

    리듀서를 설계할 때 실제로 고려할 점은 다음과 같습니다.

    - **`(state, writes)`의 순수 함수로 만드세요.** 부수 효과, 무작위성, 벽시계 읽기(예: `uuid.uuid4()`, `datetime.now()`)는 값이 재구성될 때마다 실행되며 재생마다 다른 결과를 냅니다. 이들은 저장된 쓰기에 *포함되지 않습니다*.
    - **들어온 쓰기에 가한 변경이 저장된다고 기대하지 마세요.** 리듀서가 쓰기 객체를 변경하면(예: ID 없이 도착한 항목에 안정적인 ID를 할당) 그 변경은 재구성된 값에만 존재합니다. 저장된 쓰기는 여전히 원래 형태이므로 다음 재구성에서는 변경되지 않은 입력을 다시 보게 됩니다.
    - **식별자와 기타 안정적인 메타데이터는 앞 단계에서 붙이세요.** 이후 코드가 턴에 걸쳐 ID로 항목을 참조해야 한다면(예: 나중에 업데이트하거나 제거), 리듀서 안이 아니라 값을 채널에 쓰기 전에 그 ID를 할당하세요.

가장 흔한 두 가지 경우의 벌크 리듀서는 다음과 같습니다.

```python
from typing import Any, Sequence

# List: append all writes in order
def list_reducer(state: list[Any], writes: Sequence[list[Any]]) -> list[Any]:
    result = list(state)
    for write in writes:
        result.extend(write)
    return result

# Dict: merge all writes, last write wins on key conflicts
def dict_reducer(
    state: dict[str, Any], writes: Sequence[dict[str, Any]]
) -> dict[str, Any]:
    result = dict(state)
    for write in writes:
        result.update(write)
    return result
```

둘 다 결합 법칙을 만족합니다. 배치를 하나씩 적용해도 한꺼번에 적용한 것과 같은 결과가 나옵니다.

#### snapshot_frequency로 읽기 지연 시간 제한하기

스냅숏이 없으면 `DeltaChannel` 값을 읽을 때 전체 쓰기 이력을 재생해야 하며, N개 단계가 있는 스레드에서 O(N)입니다. `snapshot_frequency=K`를 설정하면 K번의 pregel 단계마다 전체 스냅숏을 기록하므로 읽기 깊이가 최대 K 단계로 제한됩니다.

```python
class State(TypedDict):
    messages: Annotated[
        list[str],
        DeltaChannel(my_reducer, snapshot_frequency=5),
    ]
```

`snapshot_frequency` 값이 크면 저장 오버헤드는 줄지만 읽기 지연 시간이 늘어납니다. 값이 작으면 지연 시간이 더 엄격하게 제한되지만 체크포인트가 커집니다. `None`(기본값)은 스냅숏을 전혀 만들지 않으며, 읽기가 드물거나 스레드가 짧을 때 알맞습니다.

#### 버전 호환성과 롤백

!!! warning

    저장된 채널을 `DeltaChannel`에서 델타가 아닌 채널로 변경하는 것은 권장하지 않습니다. 체크포인트는 이 채널 타입들을 다르게 인코딩하므로, 기존 스레드의 타입을 변경하면 상태가 불완전하거나 잘못 재구성될 수 있습니다. 스레드의 수명 동안 채널 정의를 안정적으로 유지하세요. 채널 타입을 변경하기 전에 영향을 받는 스레드를 새 표현으로 마이그레이션하거나, 스레드를 폐기하고 새 스레드를 시작하세요.

    **`DeltaChannel`을 지원하지 않는 버전으로의 롤백은 지원하지 않습니다.** `langgraph>=1.2`는 이전 버전이 읽을 수 없는 새 형식으로 델타 채널 체크포인트를 기록합니다. 스레드가 `DeltaChannel`을 한 번 사용한 뒤 LangGraph를 다운그레이드하면, 이전 런타임이 델타 형식을 이해하지 못하고 채널 상태를 재구성할 수 없으므로 그 체크포인트를 읽을 수 없게 됩니다. 롤백해야 한다면 다운그레이드하기 전에 [delta-channel-dump 복구 스크립트](https://github.com/langchain-ai/langgraph/tree/main/examples/delta-channel-dump)로 영향을 받는 스레드를 마이그레이션하거나 폐기하세요.

## 예제

대부분의 사용자는 [StateGraph](https://reference.langchain.com/python/langgraph/graph/state/StateGraph) API나 [`@entrypoint`](https://reference.langchain.com/python/langgraph/func/entrypoint) 데코레이터를 통해 Pregel과 상호작용하지만, Pregel을 직접 사용할 수도 있습니다.

Pregel API를 이해하는 데 도움이 되는 몇 가지 예제는 다음과 같습니다.

=== "단일 노드"

    ```python
    from langgraph.channels import EphemeralValue
    from langgraph.pregel import Pregel, NodeBuilder

    node1 = (
        NodeBuilder().subscribe_only("a")
        .do(lambda x: x + x)
        .write_to("b")
    )

    app = Pregel(
        nodes={"node1": node1},
        channels={
            "a": EphemeralValue(str),
            "b": EphemeralValue(str),
        },
        input_channels=["a"],
        output_channels=["b"],
    )

    app.invoke({"a": "foo"})
    ```

    ```con
    {'b': 'foofoo'}
    ```

=== "여러 노드"

    ```python
    from langgraph.channels import LastValue, EphemeralValue
    from langgraph.pregel import Pregel, NodeBuilder

    node1 = (
        NodeBuilder().subscribe_only("a")
        .do(lambda x: x + x)
        .write_to("b")
    )

    node2 = (
        NodeBuilder().subscribe_only("b")
        .do(lambda x: x + x)
        .write_to("c")
    )

    app = Pregel(
        nodes={"node1": node1, "node2": node2},
        channels={
            "a": EphemeralValue(str),
            "b": LastValue(str),
            "c": EphemeralValue(str),
        },
        input_channels=["a"],
        output_channels=["b", "c"],
    )

    app.invoke({"a": "foo"})
    ```

    ```con
    {'b': 'foofoo', 'c': 'foofoofoofoo'}
    ```

=== "Topic"

    ```python
    from langgraph.channels import EphemeralValue, Topic
    from langgraph.pregel import Pregel, NodeBuilder

    node1 = (
        NodeBuilder().subscribe_only("a")
        .do(lambda x: x + x)
        .write_to("b", "c")
    )

    node2 = (
        NodeBuilder().subscribe_to("b")
        .do(lambda x: x["b"] + x["b"])
        .write_to("c")
    )

    app = Pregel(
        nodes={"node1": node1, "node2": node2},
        channels={
            "a": EphemeralValue(str),
            "b": EphemeralValue(str),
            "c": Topic(str, accumulate=True),
        },
        input_channels=["a"],
        output_channels=["c"],
    )

    app.invoke({"a": "foo"})
    ```

    ```pycon
    {'c': ['foofoo', 'foofoofoofoo']}
    ```

=== "BinaryOperatorAggregate"

    이 예제는 [`BinaryOperatorAggregate`](https://reference.langchain.com/python/langgraph/channels/binop/BinaryOperatorAggregate) 채널로 리듀서를 구현하는 방법을 보여 줍니다.

    ```python
    from langgraph.channels import EphemeralValue, BinaryOperatorAggregate
    from langgraph.pregel import Pregel, NodeBuilder

    node1 = (
        NodeBuilder().subscribe_only("a")
        .do(lambda x: x + x)
        .write_to("b", "c")
    )

    node2 = (
        NodeBuilder().subscribe_only("b")
        .do(lambda x: x + x)
        .write_to("c")
    )

    def reducer(current, update):
        if current:
            return current + " | " + update
        else:
            return update

    app = Pregel(
        nodes={"node1": node1, "node2": node2},
        channels={
            "a": EphemeralValue(str),
            "b": EphemeralValue(str),
            "c": BinaryOperatorAggregate(str, operator=reducer),
        },
        input_channels=["a"],
        output_channels=["c"],
    )

    app.invoke({"a": "foo"})
    ```

    ```console
    { 'c': 'foofoo | foofoofoofoo' }
    ```

=== "순환"

    이 예제는 체인이 구독하는 채널에 쓰게 해 그래프에 순환을 만드는 방법을 보여 줍니다. 노드는 길이가 10 이상이 될 때까지 문자열을 두 배로 늘린 다음 빈 리스트를 씁니다. `Topic`은 새 값을 받지 않으면 단계 사이에 비워지므로, 채널이 비고 순환이 끝납니다.

    ```python
    from langgraph.channels import Topic
    from langgraph.pregel import Pregel, NodeBuilder

    example_node = (
        NodeBuilder().subscribe_only("value")
        .do(lambda xs: xs[0] + xs[0] if len(xs[0]) < 10 else [])
        .write_to("value")
    )

    app = Pregel(
        nodes={"example_node": example_node},
        channels={
            "value": Topic(str, accumulate=False),
        },
        input_channels=["value"],
        output_channels=["value"],
    )

    app.invoke({"value": "a"})
    ```

    ```pycon
    {'value': ['aaaaaaaaaaaaaaaa']}
    ```

## 고수준 API

LangGraph는 Pregel 애플리케이션을 만드는 두 가지 고수준 API인 [StateGraph (Graph API)](graph-api.md)와 [Functional API](functional-api.md)를 제공합니다.

=== "StateGraph(Graph API)"

    [StateGraph (Graph API)](https://reference.langchain.com/python/langgraph/graph/state/StateGraph)는 Pregel 애플리케이션을 간단하게 만들 수 있는 더 높은 수준의 추상화입니다. 노드와 에지로 이루어진 그래프를 정의할 수 있습니다. 그래프를 컴파일하면 StateGraph API가 Pregel 애플리케이션을 자동으로 만들어 줍니다.

    ```python
    from typing import TypedDict

    from langgraph.constants import START
    from langgraph.graph import StateGraph

    class Essay(TypedDict):
        topic: str
        content: str | None
        score: float | None

    def write_essay(essay: Essay):
        return {
            "content": f"Essay about {essay['topic']}",
        }

    def score_essay(essay: Essay):
        return {
            "score": 10
        }

    builder = StateGraph(Essay)
    builder.add_node(write_essay)
    builder.add_node(score_essay)
    builder.add_edge(START, "write_essay")
    builder.add_edge("write_essay", "score_essay")

    # Compile the graph.
    # This will return a Pregel instance.
    graph = builder.compile()
    ```

    컴파일된 Pregel 인스턴스에는 노드와 채널의 목록이 연결됩니다. 노드와 채널을 출력해 살펴볼 수 있습니다.

    ```python
    print(graph.nodes)
    ```

    다음과 같은 내용이 표시됩니다.

    ```pycon
    {'__start__': <langgraph.pregel.read.PregelNode at 0x7d05e3ba1810>,
     'write_essay': <langgraph.pregel.read.PregelNode at 0x7d05e3ba14d0>,
     'score_essay': <langgraph.pregel.read.PregelNode at 0x7d05e3ba1710>}
    ```

    ```python
    print(graph.channels)
    ```

    다음과 같은 내용이 표시됩니다.

    ```pycon
    {'topic': <langgraph.channels.last_value.LastValue at 0x7d05e3294d80>,
     'content': <langgraph.channels.last_value.LastValue at 0x7d05e3295040>,
     'score': <langgraph.channels.last_value.LastValue at 0x7d05e3295980>,
     '__start__': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e3297e00>,
     'write_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e32960c0>,
     'score_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e2d8ab80>,
     'branch:__start__:__self__:write_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e32941c0>,
     'branch:__start__:__self__:score_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e2d88800>,
     'branch:write_essay:__self__:write_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e3295ec0>,
     'branch:write_essay:__self__:score_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e2d8ac00>,
     'branch:score_essay:__self__:write_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e2d89700>,
     'branch:score_essay:__self__:score_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e2d8b400>,
     'start:write_essay': <langgraph.channels.ephemeral_value.EphemeralValue at 0x7d05e2d8b280>}
    ```

=== "Functional API"

    [Functional API](functional-api.md)에서는 [`@entrypoint`](https://reference.langchain.com/python/langgraph/func/entrypoint)를 사용해 Pregel 애플리케이션을 만들 수 있습니다. `entrypoint` 데코레이터를 사용하면 입력을 받아 출력을 반환하는 함수를 정의할 수 있습니다.

    ```python
    from typing import TypedDict

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint

    class Essay(TypedDict):
        topic: str
        content: str | None
        score: float | None

    checkpointer = InMemorySaver()

    @entrypoint(checkpointer=checkpointer)
    def write_essay(essay: Essay):
        return {
            "content": f"Essay about {essay['topic']}",
        }

    print("Nodes: ")
    print(write_essay.nodes)
    print("Channels: ")
    print(write_essay.channels)
    ```

    ```pycon
    Nodes:
    {'write_essay': <langgraph.pregel.read.PregelNode object at 0x7d05e2f9aad0>}
    Channels:
    {'__start__': <langgraph.channels.ephemeral_value.EphemeralValue object at 0x7d05e2c906c0>, '__end__': <langgraph.channels.last_value.LastValue object at 0x7d05e2c90c40>, '__previous__': <langgraph.channels.last_value.LastValue object at 0x7d05e1007280>}
    ```
