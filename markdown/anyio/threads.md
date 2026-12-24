<!-- 원문: https://anyio.readthedocs.io/en/stable/threads.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 스레드 다루기

실용적인 비동기 애플리케이션은 때때로 네트워크, 파일 또는 계산 비용이 큰 연산을 실행해야 합니다. 이러한 연산은 일반적으로 비동기 이벤트 루프를 블록하여 성능 문제를 일으킵니다. 해결책은 이러한 코드를 *워커 스레드*에서 실행하는 것입니다. 워커 스레드를 사용하면 워커 스레드가 블로킹 호출을 실행하는 동안 이벤트 루프가 다른 태스크를 계속 실행할 수 있습니다.

## 워커 스레드에서 함수 실행하기

워커 스레드에서 (동기) 콜러블을 실행하려면 다음과 같이 합니다:

```python
import time

from anyio import run, to_thread

async def main() -> None:
    await to_thread.run_sync(time.sleep, 5)

run(main)
```

기본적으로 태스크는 워커 스레드가 끝나기를 기다리는 동안 취소로부터 보호됩니다. `abandon_on_cancel=True` 매개변수를 전달하여 이러한 태스크가 취소되도록 허용할 수 있습니다. 그러나 스레드는 계속 실행되며 그 결과만 무시된다는 점에 유의하세요.

더 보기

[워커 프로세스에서 함수 실행하기](subprocesses.md#runinprocess)

## 워커 스레드에서 비동기 코드 호출하기

워커 스레드에서 코루틴 함수를 호출해야 한다면 다음과 같이 할 수 있습니다:

```python
from anyio import from_thread, run, sleep, to_thread

def blocking_function() -> None:
    from_thread.run(sleep, 5)

async def main() -> None:
    await to_thread.run_sync(blocking_function)

run(main)
```

참고

이것이 동작하려면 워커 스레드가 [`run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync")를 사용하여 생성되었어야 합니다.

## 워커 스레드에서 동기 코드 호출하기

때로는 워커 스레드에서 이벤트 루프 스레드의 동기 코드를 호출해야 할 수 있습니다. 일반적인 경우로는 비동기 이벤트를 설정하거나 메모리 객체 스트림에 데이터를 보내는 것이 있습니다. 이러한 메서드는 스레드에 안전하지 않으므로, [`run_sync()`](api.md#anyio.from_thread.run_sync "anyio.from_thread.run_sync")를 사용하여 이벤트 루프 스레드 안에서 호출되도록 해야 합니다:

```python
import time

from anyio import Event, from_thread, run, to_thread

def worker(event: Event) -> None:
    time.sleep(1)
    from_thread.run_sync(event.set)

async def main() -> None:
    event = Event()
    await to_thread.run_sync(worker, event)
    await event.wait()

run(main)
```

## 외부 스레드에서 이벤트 루프에 접근하기

AnyIO 워커 스레드가 아닌([`anyio.to_thread.run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync")로 생성되지 않은) 스레드에서 이벤트 루프의 코드를 실행해야 한다면, 두 가지 방법이 있습니다:

1. [`current_token()`](api.md#anyio.lowlevel.current_token "anyio.lowlevel.current_token")에서 *이벤트 루프 토큰*을 얻은 다음, 이를 `token`으로 [`run()`](api.md#anyio.from_thread.run "anyio.from_thread.run")이나 [`run_sync()`](api.md#anyio.from_thread.run_sync "anyio.from_thread.run_sync")(둘 중 적절한 것)에 전달합니다
2. 기존 태스크에서 [`BlockingPortal`](api.md#anyio.from_thread.BlockingPortal "anyio.from_thread.BlockingPortal")을 실행하고 외부 스레드에서 포털 객체를 사용할 수 있게 합니다

첫 번째 방법이 더 쉽습니다:

```python
from threading import Thread

from anyio import Event, from_thread, run
from anyio.lowlevel import EventLoopToken, current_token

def external_func(event: Event, token: EventLoopToken) -> None:
    # Enter the event loop using the given token to set the asynchronous event
    from_thread.run_sync(event.set, token=token)

async def main() -> None:
    event = Event()

    # Start a new thread, independent of AnyIO's worker threads
    thread = Thread(target=external_func, args=[event, current_token()])
    thread.start()

    # Wait for the external thread to set the event
    await event.wait()

run(main)
```

다음 섹션에서는 블로킹 포털로 같은 작업을 수행하는 방법을 보여 줍니다.

## 블로킹 포털을 사용하여 스레드에서 코드 실행하기

블로킹 포털([`BlockingPortal`](api.md#anyio.from_thread.BlockingPortal "anyio.from_thread.BlockingPortal"))은 [`run()`](api.md#anyio.from_thread.run "anyio.from_thread.run")이나 [`run_sync()`](api.md#anyio.from_thread.run_sync "anyio.from_thread.run_sync")로 일회성 함수를 실행하는 것보다, 다른 스레드에서 이벤트 루프에 접근하기 위한 조금 더 포괄적인 기능을 제공합니다. 블로킹 포털은 자체 태스크 그룹을 실행하므로, 포털이 새 태스크를 생성할 수 있고, 따라서 비동기 컨텍스트 매니저를 감싸는 것처럼 태스크 생성이 필요한 추가 기능을 제공할 수 있습니다.

### 블로킹 포털 시작하기

블로킹 포털을 만드는 주요 방법은 두 가지입니다:

1. 기존 이벤트 루프의 태스크에서 실행하기
2. 새 스레드에서 전용 이벤트 루프 시작하기

첫 번째 방법은 [`BlockingPortal`](api.md#anyio.from_thread.BlockingPortal "anyio.from_thread.BlockingPortal") 인스턴스를 비동기 컨텍스트 매니저로 사용하고 열어 두는 것입니다:

```python
from anyio import run, to_thread
from anyio.from_thread import BlockingPortal

async def async_func() -> None:
    print("This runs on the event loop")

def sync_func_run_in_thread(portal: BlockingPortal) -> None:
    portal.call(async_func)

async def main() -> None:
    async with BlockingPortal() as portal:
        # Here the portal stays open until the worker thread has run the function
        await to_thread.run_sync(sync_func_run_in_thread, portal)

run(main)
```

두 번째 방법은 [`start_blocking_portal()`](api.md#anyio.from_thread.start_blocking_portal "anyio.from_thread.start_blocking_portal")을 사용하여 자체 전용 스레드에서 새 이벤트 루프를 시작합니다:

```python
from anyio.from_thread import start_blocking_portal

async def async_func() -> None:
    print("This runs on the event loop")

with start_blocking_portal() as portal:
    portal.call(async_func)
```

참고

컨텍스트 매니저를 빠져나가는 즉시 이벤트 루프가 종료됩니다.

### 이벤트 루프 간 호출하기

블로킹 포털이 다른 스레드에서 실행 중인 이벤트 루프에 속한 경우, 이벤트 루프의 코드는 [`call_async()`](api.md#anyio.from_thread.BlockingPortal.call_async "anyio.from_thread.BlockingPortal.call_async")를 사용하여 호출하는 스레드를 블록하지 않고 그 안으로 호출할 수 있습니다. 예를 들어, 서버는 기존 이벤트 루프에 포털을 노출하여 별도의 이벤트 루프에서 실행되는 사용자 코드가 서버로 다시 호출할 수 있게 할 수 있습니다:

```python
from anyio import run, to_thread
from anyio.from_thread import BlockingPortal

async def server_operation() -> str:
    return "result from the server's event loop"

async def user_code(portal: BlockingPortal) -> None:
    result = await portal.call_async(server_operation)
    print(result)

async def main() -> None:
    async with BlockingPortal() as portal:
        # Run the user-code event loop in a separate thread
        await to_thread.run_sync(run, user_code, portal)

run(main)
```

호출하는 태스크를 취소하면 포털에서 실행 중인 태스크도 취소됩니다. 기본적으로 호출자는 태스크가 정리를 끝낼 때까지 기다립니다. 정리 중에 발생한 모든 예외는 호출자에게 전파됩니다. 그렇지 않으면 호출자의 취소가 다시 발생합니다. 취소를 요청한 직후 기다리는 것을 멈추고 태스크의 이후 반환 값이나 발생한 예외를 무시하려면 `abandon_on_cancel=True`를 전달하세요.

### 태스크 생성하기

블로킹 포털에서 태스크를 생성하려면 [`start_task_soon()`](api.md#anyio.from_thread.BlockingPortal.start_task_soon "anyio.from_thread.BlockingPortal.start_task_soon")을 사용할 수 있습니다. 이는 태스크가 끝났을 때 결과를 얻기 위해 기다릴 수 있는 [`Future`](../python/library/concurrent.futures.md#concurrent.futures.Future "(in Python v3.15)") 객체를 반환합니다:

```python
from concurrent.futures import as_completed

from anyio import sleep
from anyio.from_thread import start_blocking_portal

async def long_running_task(index: int) -> str:
    await sleep(1)
    print(f"Task {index} running...")
    await sleep(index)
    return f"Task {index} return value"

with start_blocking_portal() as portal:
    futures = [portal.start_task_soon(long_running_task, i) for i in range(1, 5)]
    for future in as_completed(futures):
        print(future.result())
```

이 방식으로 생성된 태스크는 반환된 [`Future`](../python/library/concurrent.futures.md#concurrent.futures.Future "(in Python v3.15)")를 취소하여 취소할 수 있습니다.

블로킹 포털에는 [`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")와 비슷한 메서드인 [`start_task()`](api.md#anyio.from_thread.BlockingPortal.start_task "anyio.from_thread.BlockingPortal.start_task")도 있습니다. 이 메서드는 해당 메서드와 마찬가지로 콜러블이 `task_status.started()`를 호출하여 준비가 되었음을 알릴 때까지 기다립니다:

```python
from anyio import TASK_STATUS_IGNORED, sleep
from anyio.abc import TaskStatus
from anyio.from_thread import start_blocking_portal

async def service_task(*, task_status: TaskStatus[str] = TASK_STATUS_IGNORED) -> str:
    task_status.started("STARTED")
    await sleep(1)
    return "DONE"

with start_blocking_portal() as portal:
    future, start_value = portal.start_task(service_task)
    print("Task has started with value", start_value)

    return_value = future.result()
    print("Task has finished with return value", return_value)
```

### 비동기 컨텍스트 매니저 사용하기

[`wrap_async_context_manager()`](api.md#anyio.from_thread.BlockingPortal.wrap_async_context_manager "anyio.from_thread.BlockingPortal.wrap_async_context_manager")를 사용하여 비동기 컨텍스트 매니저를 동기 컨텍스트 매니저로 감쌀 수 있습니다:

```python
from types import TracebackType

from anyio.from_thread import start_blocking_portal

class AsyncContextManager:
    async def __aenter__(self) -> None:
        print("entering")

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        print("exiting with", exc_type)

async_cm = AsyncContextManager()
with start_blocking_portal() as portal, portal.wrap_async_context_manager(async_cm):
    print("inside the context manager block")
```

참고

이벤트 루프 스레드 안의 동기 콜백에서는 감싸진 비동기 컨텍스트 매니저를 사용할 수 없습니다.

### 필요할 때 공유 블로킹 포털 시작하기

필요할 때 블로킹 포털을 시작해야 하는 동기 API를 만들고 있다면, 호출할 때마다 블로킹 포털을 시작하는 것보다 더 효율적인 해결책이 필요할 수 있습니다. 이를 위해 [`BlockingPortalProvider`](api.md#anyio.from_thread.BlockingPortalProvider "anyio.from_thread.BlockingPortalProvider")를 사용할 수 있습니다:

```python
from typing import Any

from anyio.from_thread import BlockingPortalProvider

class MyAPI:
    def __init__(self, async_obj: Any) -> None:
        self._async_obj = async_obj
        self._portal_provider = BlockingPortalProvider()

    def do_stuff(self) -> None:
        with self._portal_provider as portal:
            portal.call(self._async_obj.do_async_stuff)
```

이제 얼마나 많은 스레드가 `MyAPI` 인스턴스의 `do_stuff()` 메서드를 동시에 호출하더라도, 내부의 비동기 호출을 처리하는 데 같은 블로킹 포털이 사용됩니다. 각 호출이 자체 블로킹 포털을 생성하는 것보다 훨씬 더 효율적이라는 것을 쉽게 알 수 있습니다.

## 컨텍스트 전파

워커 스레드에서 함수를 실행하면 현재 컨텍스트가 워커 스레드로 복사됩니다. 따라서 태스크에서 사용할 수 있는 모든 컨텍스트 변수는 스레드에서 실행되는 코드에서도 사용할 수 있습니다. 컨텍스트 변수가 항상 그렇듯이, 변경 사항은 호출하는 비동기 태스크로 다시 전파되지 않습니다.

워커 스레드에서 비동기 코드를 호출하면, 컨텍스트가 이벤트 루프 스레드에서 대상 함수를 호출하는 태스크로 다시 복사됩니다.

## 기본 최대 워커 스레드 수 조정하기

기본 AnyIO 워커 스레드 제한기의 값은 **40**입니다. 즉, 명시적인 `limiter` 인자 없이 [`to_thread.run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync")를 호출하면 최대 40개의 스레드가 생성됩니다. 다음과 같이 이 제한을 조정할 수 있습니다:

```python
from anyio import to_thread

async def foo() -> None:
    # Set the maximum number of worker threads to 60
    to_thread.current_default_thread_limiter().total_tokens = 60
```

참고

AnyIO의 기본 스레드 풀 제한기는 [`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)")의 기본 스레드 풀 실행기에 영향을 주지 않습니다.

## 워커 스레드에서 취소에 반응하기

Python에는 스레드에서 실행 중인 코드를 취소하는 메커니즘이 없지만, AnyIO는 사용자 코드가 호스트 태스크의 스코프가 취소되었는지 자발적으로 확인하고, 취소되었다면 취소 예외를 발생시킬 수 있는 메커니즘을 제공합니다. [`from_thread.check_cancelled()`](api.md#anyio.from_thread.check_cancelled "anyio.from_thread.check_cancelled")를 호출하기만 하면 됩니다:

```python
import time

from anyio import from_thread, move_on_after, to_thread

def sync_function() -> None:
    while True:
        from_thread.check_cancelled()
        print("Not cancelled yet")
        time.sleep(1)

async def foo() -> None:
    with move_on_after(3):
        await to_thread.run_sync(sync_function)
```
