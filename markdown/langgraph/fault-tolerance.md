<!-- 원문: https://docs.langchain.com/oss/python/langgraph/fault-tolerance | LangGraph 1.3.6 | 라이선스: MIT | 번역 상태: 완료 -->

# 내결함성

LangGraph에서 노드별 타임아웃, 재시도, 오류 핸들러, 복구 전략을 설정합니다.

느린 외부 API, 일시적인 네트워크 오류, 처리되지 않은 예외 등으로 노드가 실패할 때, LangGraph는 서로 조합할 수 있는 세 가지 대응 메커니즘을 제공합니다.

- [**재시도**](#retries): 예외 타입과 백오프 설정에 따라 실패한 시도를 자동으로 다시 실행합니다
- [**타임아웃**](#timeouts): 시도 한 번이 실행될 수 있는 시간을 제한합니다
- [**오류 처리**](#error-handling): 재시도를 모두 소진한 뒤 복구 함수를 실행합니다

[**`set_node_defaults`**](#graph-defaults)를 사용하면 `add_node`를 호출할 때마다 반복하지 않고 모든 노드에 대해 이 메커니즘들을 한 번에 설정할 수 있습니다.

이들은 정해진 순서로 결합됩니다. 노드 시도가 예외(타임아웃으로 인한 [`NodeTimeoutError`](https://reference.langchain.com/python/langgraph/errors/NodeTimeoutError) 포함)를 발생시키면 재시도 정책이 재시도 여부를 결정합니다. 재시도를 모두 소진한 뒤에만 오류 핸들러가 실행됩니다.

슈퍼스텝 경계에서 실행을 깔끔하게 멈추고 나중에 재개하는 방법은 [정상 종료](#graceful-shutdown)를 참고하세요.

!!! note

    노드별 타임아웃과 노드 수준 오류 핸들러에는 `langgraph>=1.2`가 필요합니다.

```mermaid
%%{init:{'theme':'base','themeVariables':{'lineColor':'#40668D','primaryColor':'#E5F4FF','primaryTextColor':'#030710','primaryBorderColor':'#006DDD'}}}%%
flowchart LR
    start([Attempt starts]) --> exec[Run node]
    exec -->|"success"| done([Continue graph])
    exec -->|"any exception<br/>including NodeTimeoutError"| retry{retry_policy<br/>matches?}
    retry -->|"yes, attempts left"| exec
    retry -->|"exhausted or absent"| handler{error_handler?}
    handler -->|"yes"| run_handler["Invoke handler<br/>with NodeError"]
    run_handler --> route([Update state +<br/>Command goto])
    handler -->|"no"| bubble([Exception<br/>bubbles up])

    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef decision fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    classDef alert fill:#F8E8E6,stroke:#B27D75,stroke-width:2px,color:#634643
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class exec,run_handler process
    class retry,handler decision
    class bubble alert
    class done,route,start output
```

## 재시도

재시도 정책은 예외 타입과 백오프 설정에 따라 실패한 노드 시도를 자동으로 다시 실행합니다.

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `retry_policy=`를 전달합니다.

```python
from langgraph.types import RetryPolicy

builder.add_node(
    "call_api",
    call_api,
    retry_policy=RetryPolicy(max_attempts=3),
)
```

### 기본 동작

기본적으로 `retry_on`은 `default_retry_on`을 사용하며, 다음 예외(와 그 서브클래스)를 제외한 **모든** 예외에 대해 재시도합니다.

- `ValueError`
- `TypeError`
- `ArithmeticError`
- `ImportError`
- `LookupError`
- `NameError`
- `SyntaxError`
- `RuntimeError`
- `ReferenceError`
- `StopIteration`
- `StopAsyncIteration`
- `OSError`

`requests`와 `httpx` 같은 널리 쓰이는 HTTP 라이브러리의 예외는 5xx 상태 코드에서만 재시도합니다. [`NodeTimeoutError`](https://reference.langchain.com/python/langgraph/errors/NodeTimeoutError)는 기본적으로 재시도할 수 있습니다.

### 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
| --------- | ---- | ------- | ----------- |
| `max_attempts` | `int` | `3` | 첫 시도를 포함한 최대 시도 횟수. |
| `initial_interval` | `float` | `0.5` | 첫 재시도 전의 대기 시간(초). |
| `backoff_factor` | `float` | `2.0` | 재시도할 때마다 간격에 곱하는 배수. |
| `max_interval` | `float` | `128.0` | 재시도 사이의 최대 대기 시간(초). |
| `jitter` | `bool` | `True` | 간격에 무작위 지터를 추가합니다. |
| `retry_on` | `type[Exception] \| Sequence[type[Exception]] \| Callable[[Exception], bool]` | `default_retry_on` | 재시도할 예외, 또는 재시도할 수 있는 예외에 대해 `True`를 반환하는 콜러블. |

### 사용자 지정 재시도 로직

`retry_on`에 콜러블이나 예외 타입을 전달합니다. 기본 동작을 확장하려면 `default_retry_on`을 임포트하세요.

```python
from langgraph.types import RetryPolicy, default_retry_on

def custom_retry_on(exc: BaseException) -> bool:
    if isinstance(exc, MyCustomError):
        return False
    return default_retry_on(exc)

builder.add_node(
    "call_api",
    call_api,
    retry_policy=RetryPolicy(max_attempts=3, retry_on=custom_retry_on),
)
```

### 재시도 상태 확인하기

노드 안에서 실행 정보를 사용해 현재 시도 횟수를 확인합니다. 기본 호출이 계속 실패할 때 대체 방법으로 전환하는 데 유용합니다.

```python hl_lines="10"
from langgraph.graph import StateGraph, START, END
from langgraph.runtime import Runtime
from langgraph.types import RetryPolicy
from typing_extensions import TypedDict

class State(TypedDict):
    result: str

def my_node(state: State, runtime: Runtime) -> State:
    if runtime.execution_info.node_attempt > 1:
        return {"result": call_fallback_api()}
    return {"result": call_primary_api()}

builder = StateGraph(State)
builder.add_node("my_node", my_node, retry_policy=RetryPolicy(max_attempts=3))
builder.add_edge(START, "my_node")
builder.add_edge("my_node", END)
```

`execution_info`는 다음 필드를 제공합니다.

| 어트리뷰트 | 타입 | 설명 |
| --------- | ---- | ----------- |
| `node_attempt` | `int` | 현재 시도 번호(1부터 시작). 첫 시도는 `1`, 첫 재시도는 `2` 등입니다. |
| `node_first_attempt_time` | `float \| None` | 첫 시도가 시작된 시각의 Unix 타임스탬프. 재시도 중에도 변하지 않습니다. |
| `thread_id` | `str \| None` | 현재 실행의 스레드 ID. 체크포인터가 없으면 `None`입니다. |
| `run_id` | `str \| None` | 현재 실행의 실행 ID. 설정에 제공하지 않으면 `None`입니다. |
| `checkpoint_id` | `str` | 현재 실행의 체크포인트 ID. |
| `task_id` | `str` | 현재 실행의 태스크 ID. |

`execution_info`는 재시도 정책이 없어도 사용할 수 있으며, 이때 `node_attempt`의 기본값은 `1`입니다.

## 재시도 경계와 멱등성

[재시도](#retries)는 노드 함수 전체를 처음부터 다시 실행합니다. 따라서 노드 실행은 **최소 한 번(at-least-once)** 의미론을 가집니다. 정책이 일치하면 LangGraph는 노드를 다시 호출합니다. 외부 부수 효과가 정확히 한 번 일어나게 해 주지는 않습니다.

```text
attempt 1:  node starts -> call payment API -> payment succeeds -> process crashes
attempt 2:  node starts -> call payment API -> payment succeeds again
```

[체크포인트](checkpointers.md)는 함수 중간이 아니라 [슈퍼스텝](graph-api.md#graphs) 경계에서 기록됩니다. 실패한 시도의 그래프 쓰기는 버려집니다. 노드 실행 중의 부수 효과(결제, 이메일, 외부 쓰기)는 그 경계 바깥에 있습니다. 이런 효과를 멱등하게 만드는 것은 애플리케이션 코드의 몫입니다.

[인터럽트](interrupts.md)나 비정상 종료 뒤의 재개에도 같은 재실행 모델이 적용됩니다. [재실행과 멱등성](graph-api.md#re-execution-and-idempotency)을 참고하세요. 재개할 때 완료된 단위를 건너뛸 수 있도록 노드 안의 작업을 체크포인트로 저장하려면 각 단위를 [태스크](graph-api.md#using-tasks-in-nodes)로 감싸세요.

### 멱등성 키로 부수 효과 보호하기

제공자가 재시도를 중복 제거할 수 있도록 부수 효과와 함께 안정적인 멱등성 키를 보냅니다. 키는 부수 효과가 실행되기 **전에** 이미 영속화되어 있어야 합니다. 같은 노드 안에서 키를 생성하고 반환값에 의존하지 마세요.

```text
attempt 1:  node starts -> generate key K1 -> charge succeeds -> process dies before returning
attempt 2:  node starts -> state has no key -> generate key K2 -> charge runs again
```

노드가 반환하지 않았으므로 `K1`은 체크포인트에 저장된 적이 없습니다. 재시도는 마지막으로 커밋된 상태에서 시작해 다른 키를 생성합니다. **이미 영속화된 상태에서 키를 도출**하거나, 부수 효과 이전에 완료되는 별도 단계에서 키를 저장하세요.

```python
def charge_customer(state: State) -> dict:
    # Same order always produces the same key across retries and resumes.
    idempotency_key = f"charge:{state['order_id']}"

    provider.charge(
        customer_id=state["customer_id"],
        amount=state["amount"],
        idempotency_key=idempotency_key,
    )

    # Observability only. A retry must not depend on this return value.
    return {"last_payment_key": idempotency_key, "charged": True}
```

영속적인 비즈니스 식별자가 없으면, 부수 효과 앞의 별도 노드에서 생성한 키를 저장합니다. 프로세스가 비정상 종료되는 경우에는 중간 체크포인트가 영속화되어 있어야만 작동합니다. 이 패턴에는 [동기 내구성](checkpointers.md#durability-modes)을 사용하세요.

```python
import uuid

def reserve_key(state: State) -> dict:
    # Own node so the key is checkpointed before anything external runs.
    return {"payment_key": state.get("payment_key") or str(uuid.uuid4())}

def charge_customer(state: State) -> dict:
    provider.charge(..., idempotency_key=state["payment_key"])
    return {"charged": True}
```

요구 사항은 두 가지입니다.

1. **키를 영속 상태에서 재현할 수 있어야 합니다.** 재시도나 새 프로세스에서의 재개가 같은 키를 재구성합니다.
2. **외부 서비스가 키를 존중해야 합니다.** 의존하기 전에 제공자의 문서를 확인하세요.

### 응답 누락은 알 수 없음으로 처리하기

제공자가 커밋했지만 응답이 유실되면, 부수 효과가 일어났을 수 있는데도 그래프에는 로컬 기록이 없습니다. 제공자가 중복을 제거한다면 같은 키로 다시 시도해 무분별한 중복을 피할 수 있지만, 결과는 여전히 알 수 없습니다. 로컬 상태가 없는 것을 효과가 일어나지 않았다는 증거가 아니라 알 수 없는 상태로 취급하세요. 보상하거나 계속하기 전에 제공자에게 작업 상태를 조회하세요.

API 수준에서 멱등하게 만들 수 없는 부수 효과는 재시도 가능한 노드 바깥으로 옮기세요. 예를 들어 재시도를 소진한 뒤 [오류 핸들러](#error-handling)에서 실행하거나, 태스크 ID로 중복을 제거하는 별도 워커에서 실행합니다.

## 타임아웃

!!! note

    `langgraph>=1.2`가 필요합니다.

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)의 `timeout=` 매개변수는 노드 시도 한 번이 실행될 수 있는 시간을 제한합니다. 숫자(초), `timedelta`, 또는 실행 제한과 유휴 제한을 따로 지정하는 [`TimeoutPolicy`](https://reference.langchain.com/python/langgraph/types/TimeoutPolicy)를 전달합니다.

```python
from datetime import timedelta
from langgraph.types import TimeoutPolicy

# Simple wall-clock cap
builder.add_node("call_model", call_model, timeout=60)
builder.add_node("call_model", call_model, timeout=timedelta(minutes=2))

# Separate run and idle limits
builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(run_timeout=120, idle_timeout=30),
)
```

!!! warning

    노드 타임아웃은 **비동기** 노드에만 적용됩니다. `timeout`이 있는 동기 노드는 컴파일 시점에 거부됩니다. 블로킹 I/O를 감싸려면 비동기 노드 안에서 `asyncio.to_thread`를 사용하세요.

### 실행 타임아웃

`run_timeout`은 시도 한 번에 대한 엄격한 실제 경과 시간 제한입니다. 노드의 활동과 관계없이 절대 갱신되지 않습니다.

```python
from langgraph.types import TimeoutPolicy

builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(run_timeout=120),
)
```

제한을 초과하면 LangGraph는 [`NodeTimeoutError`](https://reference.langchain.com/python/langgraph/errors/NodeTimeoutError)를 발생시키고, 실패한 시도의 쓰기를 지운 다음, 재시도 여부를 재시도 정책이 결정하게 합니다.

### 유휴 타임아웃

`idle_timeout`은 진행이 있으면 초기화되는 제한입니다. 노드가 지정한 시간 동안 관찰 가능한 진행을 멈출 때만 발동합니다. `run_timeout`과 달리 노드가 진행 신호를 낼 때마다 시계가 초기화됩니다.

```python
builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(idle_timeout=30),
)
```

`run_timeout`과 `idle_timeout`을 함께 설정할 수 있습니다. 먼저 발동하는 쪽이 시도를 취소합니다.

#### 진행 신호

기본값인 `refresh_on="auto"`에서는 다음 중 하나가 발생하면 유휴 시계가 초기화됩니다.

- `CONFIG_KEY_SEND`를 통한 상태 쓰기
- 스트림 출력(비동기 스트림에서 산출된 청크)
- 하위 태스크 예약
- 런타임 스트림 작성기 호출
- 노드나 그 하위 항목에서 발생한 모든 LangChain 콜백 이벤트(LLM 토큰, 도구 호출, 체인 시작/종료 등)

#### 하트비트 모드

`refresh_on="heartbeat"`를 설정하면 갱신 원인을 명시적인 `runtime.heartbeat()` 호출로만 좁힙니다. 이벤트를 자주 내는 하위 항목 때문에 초기화되지 않는 엄격한 유휴 정의가 필요할 때 유용합니다.

```python
builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(idle_timeout=30, refresh_on="heartbeat"),
)
```

#### 수동 하트비트

진행 신호를 자연스럽게 내지 않는 오래 걸리는 작업에서는 `runtime.heartbeat()`를 호출해 유휴 시계를 직접 초기화합니다.

```python hl_lines="12"
from langgraph.graph import StateGraph, START, END
from langgraph.runtime import Runtime
from langgraph.types import TimeoutPolicy
from typing_extensions import TypedDict

class State(TypedDict):
    result: str

async def long_running_node(state: State, runtime: Runtime) -> State:
    for batch in fetch_batches():
        process(batch)
        runtime.heartbeat()
    return {"result": "done"}

builder = StateGraph(State)
builder.add_node(
    "long_running_node",
    long_running_node,
    timeout=TimeoutPolicy(idle_timeout=30, refresh_on="heartbeat"),
)
builder.add_edge(START, "long_running_node")
builder.add_edge("long_running_node", END)
```

`runtime.heartbeat()`는 유휴 시간을 재는 시도 바깥에서는 아무 일도 하지 않으므로 조건 없이 호출할 수 있습니다.

### NodeTimeoutError

타임아웃이 발동하면 LangGraph는 어떤 제한에 걸렸는지에 대한 구조화된 컨텍스트와 함께 [`NodeTimeoutError`](https://reference.langchain.com/python/langgraph/errors/NodeTimeoutError)를 발생시킵니다.

| 어트리뷰트 | 타입 | 설명 |
| --------- | ---- | ----------- |
| `node` | `str` | 실행이 타임아웃된 노드의 이름. |
| `elapsed` | `float` | 타임아웃이 발동하기까지 경과한 시간(초). |
| `kind` | `Literal["idle", "run"]` | 발동한 타임아웃의 종류. |
| `idle_timeout` | `float \| None` | 설정된 유휴 타임아웃(초). 설정한 경우에만 있습니다. |
| `run_timeout` | `float \| None` | 설정된 실행 타임아웃(초). 설정한 경우에만 있습니다. |

`NodeTimeoutError`는 기본적으로 재시도할 수 있습니다. `timeout`과 재시도 정책의 조합은 별도 설정 없이 작동합니다. 타임아웃 시계는 새 시도마다 초기화되고, 타임아웃된 시도의 쓰기는 다음 재시도 전에 지워집니다.

```python
from langgraph.types import RetryPolicy, TimeoutPolicy

builder.add_node(
    "call_model",
    call_model,
    timeout=TimeoutPolicy(idle_timeout=30),
    retry_policy=RetryPolicy(max_attempts=3),
)
```

### Send를 사용한 동적 타임아웃

[`Send`](https://reference.langchain.com/python/langgraph/types/Send)로 노드를 동적으로 실행할 때(예: 맵리듀스 패턴) `Send`에 타임아웃을 직접 전달해, 그 특정 전송에 한해 대상 노드의 정적 타임아웃을 재정의할 수 있습니다.

```python
from langgraph.types import Send, TimeoutPolicy

def fan_out(state: OverallState):
    return [
        Send("process_item", {"item": item}, timeout=TimeoutPolicy(idle_timeout=15))
        for item in state["items"]
    ]
```

`Send`에서 타임아웃을 생략하면 대상 노드의 타임아웃([`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node) 시점에 설정한 값)이 적용됩니다. 따라서 노드에 기본 타임아웃을 설정하고 개별 호출에서 더 좁힐 수 있습니다.

## 오류 처리

!!! note

    `langgraph>=1.2`가 필요합니다.

오류 핸들러는 노드가 실패하고 모든 재시도를 소진한 뒤에 실행됩니다. 현재 상태를 받아 업데이트하거나 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)로 다른 노드로 라우팅할 수 있습니다. 전체 그래프를 중단하지 않고 우아하게 복구하려는 보상 흐름(사가(Saga) 패턴)에 유용합니다.

[`add_node`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/add_node)에 `error_handler=`를 전달합니다.

```python
from langgraph.errors import NodeError
from langgraph.types import Command, RetryPolicy
from langgraph.graph import StateGraph, START
from typing_extensions import TypedDict

class State(TypedDict):
    status: str

def charge_payment(state: State) -> State:
    raise RuntimeError("payment gateway timeout")

def payment_error_handler(state: State, error: NodeError) -> Command:
    return Command(
        update={"status": f"compensated: {error.error}"},
        goto="finalize",
    )

def finalize(state: State) -> State:
    return state

graph = (
    StateGraph(State)
    .add_node(
        "charge_payment",
        charge_payment,
        retry_policy=RetryPolicy(max_attempts=3, retry_on=ConnectionError),
        error_handler=payment_error_handler,
    )
    .add_node("finalize", finalize)
    .add_edge(START, "charge_payment")
    .compile()
)
```

핸들러는 재시도 정책이 소진된 뒤에만 실행되며, 재시도 정책이 설정되어 있지 않으면 즉시 실행됩니다. 재시도 정책과 오류 핸들러는 서로 분리되어 있어, 언제 재시도할지와 언제 보상할지를 독립적으로 설정할 수 있습니다.

### NodeError

오류 핸들러는 타입 어노테이션으로 주입되는 타입 지정 매개변수 `error: NodeError`를 통해 실패 컨텍스트를 받습니다(`runtime: Runtime`과 같은 패턴).

```python
from langgraph.errors import NodeError

def my_handler(state: State, error: NodeError) -> Command:
    print(f"Node {error.node} failed with: {error.error}")
    return Command(update={"status": "recovered"}, goto="next_step")
```

[`NodeError`](https://reference.langchain.com/python/langgraph/errors/NodeError)는 두 필드를 가진 동결 데이터클래스입니다.

| 어트리뷰트 | 타입 | 설명 |
| --------- | ---- | ----------- |
| `node` | `str` | 실행에 실패한 노드의 이름. |
| `error` | `BaseException` | 실패한 노드가 발생시킨 예외. |

`error: NodeError` 매개변수는 선택 사항입니다. 실패 컨텍스트가 필요 없는 핸들러는 `(state)`나 `(state, runtime)` 같은 더 단순한 시그니처를 사용할 수 있습니다.

### Command로 라우팅하기

오류 핸들러는 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 반환해 상태를 업데이트하고 특정 노드로 라우팅할 수 있으며, 이를 통해 사가 / 보상 패턴을 구현할 수 있습니다.

```python
from langgraph.errors import NodeError
from langgraph.types import Command, RetryPolicy
from langgraph.graph import StateGraph, START
from typing_extensions import TypedDict

class State(TypedDict):
    status: str

def reserve_inventory(state: State) -> State:
    return {"status": "reserved"}

def charge_payment(state: State) -> State:
    raise RuntimeError("payment timeout")

def payment_error_handler(state: State, error: NodeError) -> Command:
    return Command(
        update={"status": f"compensated_after_{error.node}: {error.error}"},
        goto="finalize",
    )

def finalize(state: State) -> State:
    return state

graph = (
    StateGraph(State)
    .add_node("reserve_inventory", reserve_inventory)
    .add_node(
        "charge_payment",
        charge_payment,
        retry_policy=RetryPolicy(max_attempts=3, retry_on=ConnectionError),
        error_handler=payment_error_handler,
    )
    .add_node("finalize", finalize)
    .add_edge(START, "reserve_inventory")
    .add_edge("reserve_inventory", "charge_payment")
    .compile()
)
```

`charge_payment`는 `ConnectionError`에 대해 최대 3번 재시도합니다. 재시도를 소진하면(또는 오류가 `ConnectionError`가 아니면) 핸들러는 그래프를 중단하는 대신 상태를 업데이트하고 `finalize`로 라우팅해 보상합니다.

### 재개해도 안전한 실패

!!! note

    실패의 출처는 체크포인트에 저장됩니다. 노드가 실패한 뒤 핸들러가 완료되기 전에 그래프가 중단되거나 프로세스가 비정상 종료되면, 그래프가 체크포인트에서 재개될 때 핸들러는 같은 `NodeError` 컨텍스트를 받습니다.

### `interrupt()`와의 동작

!!! warning

    노드 안에서 발생한 `interrupt()`는 오류 핸들러로 라우팅되지 **않습니다**. 인터럽트는 `GraphBubbleUp` 메커니즘을 사용해 휴먼 인 더 루프 워크플로를 위해 그래프 실행을 일시 정지하며, 재시도 정책과 오류 핸들러를 모두 우회합니다. 그래프는 평소처럼 일시 정지합니다.

### 서브그래프 실패

노드가 서브그래프를 감싸고 있고 서브그래프가 처리되지 않은 예외를 발생시키면, 그 예외가 부모 노드로 전달됩니다. 부모 노드에 오류 핸들러가 있으면 서브그래프의 예외를 `error.error`에 담아 핸들러가 실행됩니다.

## 복구 전략

재시도와 오류 핸들러는 자동 재시도와 소진 이후의 보상을 담당합니다. 노드 로직 안에서 구현하는 흔한 패턴이 두 가지 더 있습니다.

| 전략 | 해결 주체 | 메커니즘 |
|----------|--------------|-----------|
| 일시적 오류 | 시스템 | 노드의 [재시도 정책](#retries) |
| 재시도 뒤 복구할 수 있는 실패 | 개발자 | [`error_handler` / `errorHandler`](#error-handling)(사가 / 보상) |
| LLM이 복구할 수 있는 오류 | LLM | 오류를 상태에 저장하고 [`Command`](https://reference.langchain.com/python/langgraph/types/Command)로 되돌아가도록 라우팅 |
| 사용자가 고칠 수 있는 오류 | 사람 | [`interrupt()`](interrupts.md)로 일시 정지 |
| 예상하지 못한 오류 | 개발자 | 예외가 상위로 전파되어 실행이 실패하게 둠 |

### LLM이 복구할 수 있는 오류

도구 호출이나 파싱이 모델이 바로잡을 수 있는 방식으로 실패하면, 노드에서 그 오류를 잡아 상태에 기록하고 에이전트로 다시 라우팅해 LLM이 조정하게 합니다.

```python
from typing import Literal

from langgraph.types import Command
from typing_extensions import TypedDict

class ToolError(Exception):
    """Raised when a tool call fails in a way the model can correct."""

class State(TypedDict):
    tool_call: str
    tool_result: str | None

def run_tool(tool_call: str) -> str:
    if tool_call == "bad":
        raise ToolError("invalid args")
    return f"ok:{tool_call}"

def execute_tool(state: State) -> Command[Literal["agent", "execute_tool"]]:
    try:
        result = run_tool(state["tool_call"])
        return Command(update={"tool_result": result}, goto="agent")
    except ToolError as e:
        # Let the LLM see what went wrong and try again
        return Command(
            update={"tool_result": f"Tool error: {e}"},
            goto="agent",
        )
```

이것은 `error_handler`가 아니라 애플리케이션 수준의 제어 흐름입니다. 노드가 알려진 실패 유형을 처리하고 실행을 계속 유지합니다.

### 예상하지 못한 오류

처리할 수 없는 실패는 잡지 마세요. 일치하는 재시도 정책이나 오류 핸들러가 없으면 예외가 상위로 전파되어 실행이 실패하므로 버그를 고칠 수 있습니다.

```python
from typing_extensions import TypedDict

class EmailAgentState(TypedDict):
    draft_response: str

class EmailService:
    def send(self, body: str) -> None:
        raise RuntimeError(f"SMTP unavailable while sending: {body}")

email_service = EmailService()

def send_reply(state: EmailAgentState) -> EmailAgentState:
    # Do not catch unexpected failures here. Let them bubble up and fail the run.
    email_service.send(state["draft_response"])
    return state
```

## 그래프 기본값

!!! note

    `langgraph>=1.2`가 필요합니다.

`add_node`를 호출할 때마다 같은 `retry_policy=`, `error_handler=`, `timeout=`, `cache_policy=`를 반복하는 대신, [`set_node_defaults`](https://reference.langchain.com/python/langgraph/graph/state/StateGraph/set_node_defaults)로 그래프 전체의 기본값을 한곳에서 설정합니다.

```python
from langgraph.errors import NodeError
from langgraph.types import RetryPolicy, TimeoutPolicy
from langgraph.graph import StateGraph, START
from typing_extensions import TypedDict

class State(TypedDict):
    status: str

def default_error_handler(state: State, error: NodeError) -> State:
    return {"status": f"handled: {error.error}"}

graph = (
    StateGraph(State)
    .set_node_defaults(
        retry_policy=RetryPolicy(max_attempts=3),
        error_handler=default_error_handler,
        timeout=TimeoutPolicy(run_timeout=30),
    )
    .add_node("step_a", step_a)
    .add_node("step_b", step_b)
    .add_edge(START, "step_a")
    .compile()
)
```

이제 `step_a`와 `step_b`는 중복 없이 같은 재시도 정책, 오류 핸들러, 타임아웃을 공유합니다.

### 우선순위

`add_node()`에 직접 전달한 노드별 값은 항상 `set_node_defaults()`로 설정한 기본값을 재정의합니다. 기본값은 `compile()` 시점에 결정되므로 `set_node_defaults()`는 `add_node()` 앞이나 뒤 어느 순서로든 호출할 수 있습니다.

```python
graph = (
    StateGraph(State)
    .set_node_defaults(error_handler=default_error_handler)
    .add_node("step_a", step_a)                                     # uses default_error_handler
    .add_node("step_b", step_b, error_handler=custom_error_handler) # uses custom_error_handler
    .add_edge(START, "step_a")
    .compile()
)
```

### 기본 오류 핸들러

`error_handler` 기본값은 모든 그래프 실행이 외부 프로세스(예: 백그라운드 작업 행)에 대응하고, 처리되지 않은 노드 실패가 발생하면 `add_node`마다 `error_handler=`를 반복하지 않고 그 프로세스를 실패로 표시해야 할 때 특히 유용합니다. 단계에 자체 로직이 필요하면 노드별 핸들러가 여전히 우선합니다.

```python
from langgraph.errors import NodeError
from langgraph.graph import StateGraph, START
from langgraph.types import Command, RetryPolicy
from typing_extensions import TypedDict

class State(TypedDict):
    process_id: str
    status: str

def fetch_data(state: State) -> State:
    return {"status": "fetched"}

def charge_payment(state: State) -> State:
    raise RuntimeError("payment timeout")

def finalize(state: State) -> State:
    return state

def mark_process_failed(state: State, error: NodeError) -> State:
    # Persist failure on the external process row keyed by process_id.
    return {"status": f"failed at {error.node}: {error.error}"}

def refund_payment(state: State, error: NodeError) -> Command:
    return Command(
        update={"status": f"compensated after {error.node}"},
        goto="finalize",
    )

graph = (
    StateGraph(State)
    .set_node_defaults(
        retry_policy=RetryPolicy(max_attempts=3),
        error_handler=mark_process_failed,
    )
    .add_node("fetch_data", fetch_data)  # uses mark_process_failed
    .add_node(
        "charge_payment",
        charge_payment,
        error_handler=refund_payment,  # overrides the graph-wide default
    )
    .add_node("finalize", finalize)
    .add_edge(START, "fetch_data")
    .add_edge("fetch_data", "charge_payment")
    .compile()
)
```

`fetch_data`가 재시도 뒤에도 실패하면 `mark_process_failed`가 실행됩니다. `charge_payment`가 재시도 뒤에도 실패하면 노드별 핸들러가 기본값을 재정의하므로 `refund_payment`가 대신 실행됩니다.

이 핸들러는 [오류 처리](#error-handling)에서 설명한 것과 같은 `(state, error: NodeError)` 시그니처를 받습니다. `thread_id` 같은 설정값에 접근해야 하면 선택적인 세 번째 인수로 `RunnableConfig`도 받습니다.

```python
from langchain_core.runnables import RunnableConfig

def mark_process_failed(
    state: State, error: NodeError, config: RunnableConfig
) -> State:
    thread_id = config["configurable"].get("thread_id")
    return {"status": f"failed on thread {thread_id}: {error.error}"}
```

### 적용 범위 표

모든 기본값이 모든 노드 유형에 적용되지는 않습니다. 오류 핸들러 노드(`add_node(error_handler=...)`로 등록한 노드)는 안전하지 않은 동작을 막기 위해 일부 기본값에서 제외됩니다.

| `set_node_defaults` 매개변수 | 일반 노드에 적용 | 오류 핸들러 노드에 적용 | 이유 |
| ----------------------------- | ------------------------ | ------------------------------ | ------ |
| `retry_policy` | ✅ | ✅ | 일시적 실패에서는 핸들러도 재시도해야 함 |
| `timeout` | ✅ | ✅ | 멈춘 핸들러도 멈춘 일반 노드처럼 취소해야 함 |
| `error_handler` | ✅ | ❌ | 핸들러가 자기 자신을 잡아서는 안 됨 |
| `cache_policy` | ✅ | ❌ | 핸들러 결과를 캐싱하는 것은 안전하지 않음 |

### 범위

부모 그래프에 설정한 기본값은 서브그래프에 상속되지 **않습니다**. 각 그래프는 자체 기본값을 유지합니다.

## 정상 종료

협력적 종료를 사용하면 현재 슈퍼스텝이 완료된 뒤 진행 중인 그래프 실행을 멈추고 재개할 수 있는 체크포인트를 저장할 수 있습니다. SIGTERM 신호를 처리하거나, 작업을 잃지 않고 리소스를 회수해야 하는 외부 관리 프로세스에 유용합니다.

!!! note

    `langgraph>=1.2`가 필요합니다.

[`RunControl`](https://reference.langchain.com/python/langgraph/runtime/RunControl)을 만들어 `invoke`나 `stream`에 `control=`로 전달합니다. 아무 스레드에서나 `request_drain()`을 호출해 실행을 멈춰야 한다는 신호를 보냅니다.

```python
from langgraph.runtime import RunControl
from langgraph.errors import GraphDrained

control = RunControl()

# In a signal handler or supervisor:
# control.request_drain("sigterm")

try:
    result = graph.invoke(inputs, config, control=control)
except GraphDrained as e:
    # The graph stopped early and saved a checkpoint.
    # Resume later with the same config.
    print(f"Drained: {e.reason}")
```

### 의미론

드레인(drain)은 협력적이며 슈퍼스텝 사이에서 작동하고, 이미 실행 중인 작업을 선점하지 않습니다.

| 상황 | 동작 |
| -------- | -------- |
| 노드가 실행 중 | 끝까지 실행됩니다. 드레인은 다음 슈퍼스텝에서 적용됩니다. |
| 재시도 정책이 있는 노드가 재시도 중 | 재시도 루프가 소진되거나 성공할 때까지 실행됩니다. 드레인은 그 뒤에 적용됩니다. |
| 드레인과 같은 틱에 그래프가 자연스럽게 완료 | 정상적으로 반환합니다. 일반 실행과 구별하려면 `control.drain_requested`를 확인합니다. |
| 슈퍼스텝이 더 남아 있음 | `GraphDrained(reason)`을 발생시킵니다. 체크포인트가 저장되며 재개할 수 있습니다. |
| 서브그래프가 드레인을 요청 | `GraphDrained`가 부모로 전파되어 부모의 다음 슈퍼스텝 경계에서 부모를 멈춥니다. |

### 드레인 뒤 재개하기

같은 `thread_id`를 사용해 `invoke(None, config)`로 드레인된 실행을 재개합니다.

```python
result = graph.invoke(None, config)
```

### 노드 안에서 드레인 상태 읽기

`runtime` 매개변수를 통해 드레인 상태에 접근하면, 슈퍼스텝 경계에 도달하기 전에 노드의 동작을 조정할 수 있습니다.

```python
from langgraph.runtime import Runtime

async def my_node(state: State, runtime: Runtime) -> State:
    if runtime.drain_requested:
        # Skip expensive work and return a minimal result
        return {"status": "skipped", "reason": runtime.drain_reason}
    return {"status": await do_work()}
```

### SIGTERM 훅 패턴

프로세스 종료를 처리하는 권장 패턴은 다음과 같습니다.

```python
import signal
from langgraph.runtime import RunControl
from langgraph.errors import GraphDrained

control = RunControl()
signal.signal(signal.SIGTERM, lambda *_: control.request_drain("sigterm"))

try:
    result = graph.invoke(inputs, config, control=control)
except GraphDrained as e:
    log.info("graph drained: %s", e.reason)
    # Resume on next startup with the same config
```

!!! note

    `request_drain()`은 실행 중인 asyncio 태스크를 취소하거나 스레드를 종료하지 않습니다. 엄격한 상한이 필요하면 드레인을 유예 타임아웃 및 태스크 취소와 함께 사용하세요.

## 제한 사항

- **타임아웃은 비동기 전용입니다**: `timeout`이 있는 동기 노드는 컴파일 시점에 거부됩니다.
- **노드당 핸들러는 하나입니다**: 각 노드에는 `error_handler`를 최대 하나만 둘 수 있습니다.
- **핸들러 실패는 상위로 전파됩니다**: 오류 핸들러 자체가 예외를 발생시키면, 노드에 핸들러가 없는 것처럼 그 예외가 전파됩니다.
- **`set_node_defaults`는 서브그래프에 상속되지 않습니다**: 각 그래프는 자체 기본값을 독립적으로 관리합니다.
