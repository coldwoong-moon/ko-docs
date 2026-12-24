<!-- 원문: https://docs.langchain.com/oss/python/langgraph/functional-api | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# Functional API 개요

LangSmith Agent Server를 위해 다른 프레임워크를 엔트리포인트와 태스크로 감쌉니다. 체크포인트 저장, 재개 규칙, 흔한 함정을 다룹니다.

**Functional API**는 일반 함수를 LangGraph 런타임 기능([지속성](persistence.md), [메모리](add-memory.md), [휴먼 인 더 루프](interrupts.md), [스트리밍](streaming.md))으로 감쌉니다. 이미 코드가 있거나 다른 프레임워크를 사용하고 있으며, 그 에이전트를 그래프로 다시 작성하지 않고 [LangSmith에 배포](https://docs.langchain.com/langsmith/deploy-other-frameworks)하고 싶을 때 사용하세요. 새 에이전트를 만들 때는 [Graph API](graph-api.md)를 우선하세요.

이 페이지는 엔트리포인트, 태스크, 체크포인트 저장, 재개 규칙에 대한 개념 레퍼런스입니다. 감싸서 배포하는 방법은 [다른 프레임워크 배포하기](https://docs.langchain.com/langsmith/deploy-other-frameworks)를 참고하세요.

Functional API는 두 가지 구성 요소를 사용합니다.

* **`@entrypoint`**: 함수를 워크플로의 시작점으로 표시합니다. 실행, 인터럽트, 체크포인트 저장을 관리합니다.
* **`@task`**: 개별 작업 단위(예: API 호출)를 표시합니다. 태스크는 `await`하거나 `.result()`로 결과를 얻을 수 있는 퓨처와 비슷한 객체를 반환합니다.

## Functional API를 사용할 시점

| 만들 대상 | 사용 |
| --- | --- |
| 새 LangGraph 에이전트와 워크플로 | [Graph API](graph-api.md) |
| LangSmith Agent Server에서 실행하려는 다른 프레임워크(Claude Agent SDK, Strands, CrewAI, AutoGen 등)의 기존 에이전트 | [다른 프레임워크 배포하기](https://docs.langchain.com/langsmith/deploy-other-frameworks)를 통한 Functional API |

Graph API와 비교하면 Functional API는 일반적인 언어 제어 흐름(`if` / `else`, 루프, 호출)을 사용하고, 공유 [상태](graph-api.md#state) 스키마 대신 엔트리포인트와 태스크 범위에 값을 두며, 태스크 결과를 각 [슈퍼스텝](graph-api.md#super-steps) 뒤가 아니라 엔트리포인트 체크포인트에 저장하고, 정적 그래프 시각화가 없습니다.

## 엔트리포인트

`@entrypoint` 데코레이터는 함수로 워크플로를 만듭니다. 오래 실행되는 작업과 [인터럽트](interrupts.md)를 관리합니다.

### 정의

지속성이나 휴먼 인 더 루프가 필요하면 [체크포인터](persistence.md)를 전달합니다. 설정의 `thread_id`로 각 실행을 식별합니다. 스레드는 하나의 대화나 워크플로 실행에 대한 영속적인 식별자입니다.

**엔트리포인트**(entrypoint)는 `@entrypoint`로 데코레이트한 함수입니다.

이 함수는 워크플로 입력으로 **위치 인수 하나를 받아야 합니다**. 여러 값을 전달하려면 딕셔너리(또는 비슷한 것)를 그 인수로 사용하세요.

함수를 데코레이트하면 워크플로 객체([`Pregel`](https://reference.langchain.com/python/langgraph/pregel/#langgraph.pregel.Pregel.stream) 인스턴스)가 만들어집니다. `invoke`나 `ainvoke`를 호출해 실행합니다.

=== "동기"

    ```python
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint

    checkpointer = InMemorySaver()

    @entrypoint(checkpointer=checkpointer)
    def my_workflow(name: str) -> str:
        return f"Hello, {name}"

    config = {"configurable": {"thread_id": "1"}}
    my_workflow.invoke("Alice", config)  # "Hello, Alice"
    ```

=== "비동기"

    ```python
    import asyncio

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint

    checkpointer = InMemorySaver()

    @entrypoint(checkpointer=checkpointer)
    async def my_workflow(name: str) -> str:
        return f"Hello, {name}"

    config = {"configurable": {"thread_id": "1"}}
    asyncio.run(my_workflow.ainvoke("Alice", config))  # "Hello, Alice"
    ```

!!! warning

    **직렬화**
    체크포인터가 설정되어 있으면 엔트리포인트의 **입력**과 **출력**은 JSON으로 직렬화할 수 있어야 합니다. [직렬화](#serialization)를 참고하세요.

### 실행과 재개

최종 결과를 얻으려면 `invoke`나 `ainvoke`를 호출합니다. 스트림은 [스트리밍](streaming.md)을 참고하세요.

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 뒤에는 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)에 재개 값을 전달해 재개합니다. 레시피는 [인터럽트](interrupts.md)를 참고하세요.

오류가 발생한 뒤에는 같은 `thread_id`를 `None`으로 재개합니다.

### 단기 메모리

`entrypoint`에 `checkpointer`가 있으면 같은 **스레드 ID**의 연속된 호출은 상태를 [체크포인트](checkpointers.md#checkpoints)에 저장합니다.

키워드 전용 매개변수 `previous`를 추가합니다. LangGraph는 이 스레드에 마지막으로 저장된 값을 이 매개변수에 설정합니다. 첫 실행에서는 `None`입니다. 다음 실행을 위해 다른 값을 저장하려면 [`entrypoint.final`](https://reference.langchain.com/python/langgraph/func/entrypoint/final)을 사용하세요.

### 주입 가능한 매개변수

[메모리](add-memory.md)나 [사용자 지정 스트리밍](streaming.md)을 추가하기 전까지는 이 부분을 건너뛰어도 됩니다.

`entrypoint`를 선언할 때 LangGraph가 런타임에 주입하는 추가 매개변수를 요청할 수 있습니다.

| 매개변수 | 설명 |
| --------- | ----------- |
| **previous** | 같은 스레드의 이전 호출이 반환한 값(체크포인터 필요). [단기 메모리](#short-term-memory)를 참고하세요. |
| **config** | 런타임 설정 값을 담은 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 객체. |
| **store** | [장기 메모리](add-memory.md)를 위한 [`BaseStore`](https://reference.langchain.com/python/langchain-core/stores/BaseStore) 인스턴스. `runtime.store`로도 사용할 수 있습니다. |
| **writer** | 사용자 지정 스트리밍을 위한 `StreamWriter`. `runtime.stream_writer`로도 사용할 수 있습니다. [스트리밍](streaming.md)을 참고하세요. |
| **runtime** | 컨텍스트, 스토어, writer를 포함한 현재 실행의 [`Runtime`](https://reference.langchain.com/python/langgraph/runtime/Runtime) 객체. |

!!! warning

    주입 가능한 매개변수는 알맞은 이름과 타입 어노테이션으로 선언하세요.

??? note "주입 가능한 매개변수 요청하기"

    ```python
    from typing import Any

    from langchain_core.runnables import RunnableConfig
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint
    from langgraph.runtime import Runtime
    from langgraph.store.memory import InMemoryStore

    checkpointer = InMemorySaver()
    store = InMemoryStore()

    @entrypoint(
        checkpointer=checkpointer,
        store=store,
    )
    def my_workflow(
        some_input: dict,  # The input (for example, passed via `invoke`)
        *,
        previous: Any = None,  # Short-term memory from the previous invocation
        config: RunnableConfig,  # Run-time configuration
        runtime: Runtime,  # Context, store, and writer for the current run
    ) -> dict:
        memory_store = runtime.store
        writer = runtime.stream_writer
        return {
            "previous": previous,
            "some_input": some_input,
            "has_store": memory_store is not None,
            "has_writer": writer is not None,
            "thread_id": config["configurable"]["thread_id"],
        }
    ```

## 태스크

**태스크**(task)는 개별 작업 단위(예: API 호출이나 데이터 단계)입니다. 태스크에는 두 가지 주요 특성이 있습니다.

* **동시 실행**: 태스크를 호출하면 즉시 시작됩니다. 엔트리포인트는 결과를 기다릴 때만 블로킹되므로 독립적인 태스크는 겹쳐 실행될 수 있습니다.
* **체크포인트 저장**: 재개할 때 복원할 수 있도록 태스크 결과가 저장됩니다. [지속성](persistence.md)을 참고하세요.

### 정의

`@task` 데코레이터로 태스크를 정의합니다.

```python
from langgraph.func import task

@task
def slow_computation(input_value: int) -> int:
    # Long-running or side-effecting work
    return input_value * 2
```

!!! warning

    **직렬화**: 체크포인트 저장을 지원하려면 태스크의 **출력**은 JSON으로 직렬화할 수 있어야 합니다.

### 실행

**태스크**는 **엔트리포인트**, 다른 **태스크**, [Graph API 노드](graph-api.md#nodes)에서만 호출하세요. 워크플로 바깥의 애플리케이션 코드에서는 호출하지 마세요.

태스크를 호출하면 즉시 퓨처를 반환합니다. `.result()`(동기)나 `await`(비동기)로 결과를 얻습니다.

=== "동기"

    ```python
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint, task

    checkpointer = InMemorySaver()

    @task
    def slow_computation(input_value: int) -> int:
        return input_value * 2

    @entrypoint(checkpointer=checkpointer)
    def my_workflow(some_input: int) -> int:
        future = slow_computation(some_input)
        return future.result()
    ```

=== "비동기"

    ```python
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint, task

    checkpointer = InMemorySaver()

    @task
    async def slow_computation(input_value: int) -> int:
        return input_value * 2

    @entrypoint(checkpointer=checkpointer)
    async def my_workflow(some_input: int) -> int:
        return await slow_computation(some_input)
    ```

### 태스크를 사용할 시점

다음이 필요할 때 **태스크**를 사용합니다.

* **체크포인트 저장**: 재개할 때 다시 계산하지 않도록 오래 걸리는 결과를 저장합니다.
* **휴먼 인 더 루프**: LLM 호출처럼 일시 정지 뒤에 다시 하지 말아야 할 작업을 태스크로 감쌉니다. [인터럽트](interrupts.md) 뒤에 재개하면 결과가 복원됩니다. 무작위성은 [결정성](#determinism)을 참고하세요.
* **병렬 실행**: 독립적인 I/O 바운드 작업을 동시에 실행합니다.
* **관측 가능성**: [LangSmith](https://docs.langchain.com/langsmith/observability)에서 개별 단계를 추적합니다.
* **재시도**: 개별 작업 단위에 재시도 정책을 적용합니다. [내결함성](fault-tolerance.md)을 참고하세요.

## 재개와 체크포인트 저장

재개할 때의 재생은 직렬화, 결정성, 멱등성에 달려 있습니다.

### 직렬화

체크포인터가 설정되어 있으면 두 가지 규칙이 적용됩니다.

1. `entrypoint`의 입력과 출력은 JSON으로 직렬화할 수 있어야 합니다.
2. `task`의 출력은 JSON으로 직렬화할 수 있어야 합니다.

딕셔너리, 리스트, 문자열, 숫자, 불리언 같은 Python 기본 타입을 사용하세요.

휴먼 인 더 루프, 내결함성, 병렬 실행을 위해 태스크 결과와 중간 값을 복원할 수 있는 것은 직렬화 덕분입니다. 체크포인터가 설정되어 있을 때 직렬화할 수 없는 값은 런타임 오류를 발생시킵니다.

### 결정성

재개는 실행이 멈춘 바로 그 줄에서 이어지지 **않습니다**. 실행은 체크포인트 경계로 돌아가, 다시 일시 정지 지점에 도달할 때까지 앞으로 **재생**합니다.

Functional API에서 재생은 **엔트리포인트**의 처음부터 시작합니다. LangGraph는 완료된 [**태스크**](#task)와 [**서브그래프**](use-subgraphs.md) 결과를 다시 계산하지 않고 체크포인터에서 복원합니다. 그래서 오래 걸리거나 비결정적인 **태스크** 출력을 포함해 일시 정지를 넘어서도 단계 순서가 유지됩니다.

**휴먼 인 더 루프**에서는 비결정적 작업(예: 무작위 값)과 부수 효과(예: 파일 쓰기나 API 호출)를 [**태스크**](#task) 안에 두세요.

서로 다른 실행은 다른 결과를 낼 수 있습니다. **특정** 스레드를 재개하면 저장된 것과 같은 **태스크** 및 **서브그래프** 결과를 재생해야 합니다.

지침은 다음과 같습니다.

* **작업 반복 피하기**: 엔트리포인트의 부수 효과마다 별도의 **태스크**를 두어, 재개할 때 다시 실행하지 않고 출력을 복원하게 합니다.
* **비결정적 연산 캡슐화하기**: 시도마다 달라지는 값(난수, 벽시계 시각)은 **태스크** 안에 둡니다.
* **멱등 연산 사용하기**: 부분 실패와 재시도는 [멱등성](#idempotency)을 참고하세요.

### 멱등성

멱등성(idempotency)은 같은 연산을 두 번 이상 실행해도 한 번 실행한 것과 효과가 같다는 뜻입니다. API 호출과 다른 쓰기는 **태스크** 안에 두고, 다시 실행되어도 안전하도록 그 태스크를 설계하세요.

재개할 때 LangGraph는 완료된 **태스크** 결과를 복원합니다. 시작했지만 끝나지 않은 **태스크**는 다시 실행될 수 있으므로, 멱등성 키를 사용하거나 쓰기 전에 기존 결과를 확인하세요.

## 사람의 검토를 위해 일시 정지하기

이 워크플로는 에세이를 작성하고 사람의 검토를 위해 [인터럽트](interrupts.md)합니다.

```python
import time

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.func import entrypoint, task
from langgraph.types import interrupt

@task
def write_essay(topic: str) -> str:
    """Write an essay about the given topic."""
    time.sleep(1)  # Placeholder for a long-running task.
    return f"An essay about topic: {topic}"

@entrypoint(checkpointer=InMemorySaver())
def workflow(topic: str) -> dict:
    """Write an essay and pause for review."""
    essay = write_essay(topic).result()
    is_approved = interrupt({
        # Any JSON-serializable payload. Surfaces as an Interrupt when streaming.
        "essay": essay,
        "action": "Please approve/reject the essay",
    })

    return {
        "essay": essay,
        "is_approved": is_approved,
    }
```

`"cat"` 같은 주제로 호출합니다. 실행은 에세이를 작성한 다음 `interrupt`에서 일시 정지합니다. 일시 정지는 무기한 이어질 수 있습니다. 재개는 엔트리포인트의 처음부터 시작합니다.

`write_essay` 태스크 결과는 다시 계산되지 않고 복원됩니다.

스트림, 재개, 도구 호출 검토는 [인터럽트](interrupts.md)를 참고하세요.

## 흔한 함정

### 부수 효과 처리하기

재개할 때 다시 실행되지 않도록 부수 효과(파일 쓰기, 이메일 전송)를 태스크에 넣으세요.

=== "잘못된 예"

    파일 쓰기가 엔트리포인트에서 실행되므로 재개할 때 두 번째로 실행됩니다.

    ```python hl_lines="10 11"
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint
    from langgraph.types import interrupt

    checkpointer = InMemorySaver()

    @entrypoint(checkpointer=checkpointer)
    def my_workflow(inputs: dict) -> int:
        # Runs again on resume.
        with open("output.txt", "w") as f:
            f.write("Side effect executed")
        value = interrupt("question")
        return value
    ```

=== "올바른 예"

    부수 효과가 태스크 안에 있으므로 재개할 때 체크포인트에 저장된 결과가 복원됩니다.

    ```python hl_lines="7 8"
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint, task
    from langgraph.types import interrupt

    checkpointer = InMemorySaver()

    @task
    def write_to_file() -> None:
        with open("output.txt", "w") as f:
            f.write("Side effect executed")

    @entrypoint(checkpointer=checkpointer)
    def my_workflow(inputs: dict) -> int:
        write_to_file().result()
        value = interrupt("question")
        return value
    ```

### 비결정적 제어 흐름

재개할 때 같은 값이 반환되도록 시간과 무작위성을 태스크로 캡슐화하세요.

* 태스크 안: 난수 얻기(5) → 인터럽트 → 재개 → (다시 5 반환) → ...
* 태스크 밖: 난수 얻기(5) → 인터럽트 → 재개 → 새 난수 얻기(7) → ...

[`interrupt`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출이 여러 개면 LangGraph는 재개 값을 **인덱스 순서로** 각 인터럽트에 대응시킵니다. 재개할 때 인터럽트의 순서가 바뀌면 재개 값이 엉뚱한 인터럽트에 연결될 수 있습니다. [결정성](#determinism)을 참고하세요.

=== "잘못된 예"

    엔트리포인트에서 시계를 읽으면 재개할 때 실행되는 분기가 달라질 수 있습니다.

    ```python hl_lines="16"
    import time

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint, task
    from langgraph.types import interrupt

    checkpointer = InMemorySaver()

    @task
    def slow_task(x: int) -> int:
        return x

    @entrypoint(checkpointer=checkpointer)
    def my_workflow(inputs: dict) -> dict:
        t0 = inputs["t0"]
        t1 = time.time()

        delta_t = t1 - t0

        if delta_t > 1:
            result = slow_task(1).result()
            value = interrupt("question")
        else:
            result = slow_task(2).result()
            value = interrupt("question")

        return {"result": result, "value": value}
    ```

=== "올바른 예"

    재개할 때 같은 타임스탬프와 분기가 복원되도록 태스크 안에서 시계를 읽으세요.

    ```python hl_lines="13 14 20"
    import time

    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.func import entrypoint, task
    from langgraph.types import interrupt

    checkpointer = InMemorySaver()

    @task
    def slow_task(x: int) -> int:
        return x

    @task
    def get_time() -> float:
        return time.time()

    @entrypoint(checkpointer=checkpointer)
    def my_workflow(inputs: dict) -> dict:
        t0 = inputs["t0"]
        t1 = get_time().result()

        delta_t = t1 - t0

        if delta_t > 1:
            result = slow_task(1).result()
            value = interrupt("question")
        else:
            result = slow_task(2).result()
            value = interrupt("question")

        return {"result": result, "value": value}
    ```

## 더 알아보기

- [다른 프레임워크 배포하기](https://docs.langchain.com/langsmith/deploy-other-frameworks)
- [Graph API 개요](graph-api.md)
- [인터럽트](interrupts.md)
- [스트리밍](streaming.md)
- [내결함성](fault-tolerance.md)
- [메모리](add-memory.md)
