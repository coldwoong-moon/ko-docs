<!-- 원문: https://anyio.readthedocs.io/en/stable/synchronization.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 동기화 프리미티브 사용하기

동기화 프리미티브는 태스크가 서로 통신하고 조율하는 데 사용하는 객체입니다. 작업 부하를 분배하고, 다른 태스크에 알리고, 공유 리소스에 대한 접근을 보호하는 것과 같은 일에 유용합니다.

참고

AnyIO 프리미티브는 스레드에 안전하지 않으므로 워커 스레드에서 직접 사용해서는 안 됩니다. 이를 위해 [`run_sync()`](api.md#anyio.from_thread.run_sync "anyio.from_thread.run_sync")를 사용하세요.

## 이벤트

이벤트([`Event`](api.md#anyio.Event "anyio.Event"))는 태스크가 일어나기를 기다리던 일이 일어났음을 태스크에 알리는 데 사용됩니다. 이벤트 객체에는 여러 리스너가 있을 수 있으며 이벤트가 트리거되면 모두 알림을 받습니다.

예제:

```python
from anyio import Event, create_task_group, run

async def notify(event: Event) -> None:
    event.set()

async def main() -> None:
    event = Event()
    async with create_task_group() as tg:
        tg.start_soon(notify, event)
        await event.wait()
        print("Received notification!")

run(main)

# Output:
# Received notification!
```

참고

표준 라이브러리 Event와 달리, AnyIO 이벤트는 재사용할 수 없으며 대신 교체해야 합니다. 이 관행은 한 부류의 경쟁 조건을 방지하며 Trio 라이브러리의 의미론과 일치합니다.

## 세마포어

세마포어([`Semaphore`](api.md#anyio.Semaphore "anyio.Semaphore"))는 공유 리소스에 대한 접근을 제한하는 데 사용됩니다. 세마포어는 최댓값으로 시작하며, 태스크가 세마포어를 획득할 때마다 감소하고 해제될 때마다 증가합니다. 값이 0으로 떨어지면, 다른 태스크가 세마포어를 해제할 때까지 획득하려는 모든 시도가 블록됩니다.

예제:

```python
from anyio import Semaphore, create_task_group, run, sleep

async def use_resource(tasknum: int, semaphore: Semaphore) -> None:
    async with semaphore:
        print(f"Task number {tasknum} is now working with the shared resource")
        await sleep(1)

async def main() -> None:
    semaphore = Semaphore(2)
    async with create_task_group() as tg:
        for num in range(10):
            tg.start_soon(use_resource, num, semaphore)

run(main)

# Output:
# Task number 0 is now working with the shared resource
# Task number 1 is now working with the shared resource
# Task number 2 is now working with the shared resource
# Task number 3 is now working with the shared resource
# Task number 4 is now working with the shared resource
# Task number 5 is now working with the shared resource
# Task number 6 is now working with the shared resource
# Task number 7 is now working with the shared resource
# Task number 8 is now working with the shared resource
# Task number 9 is now working with the shared resource
```

팁

세마포어의 성능이 중요하다면 [`Semaphore`](api.md#anyio.Semaphore "anyio.Semaphore")에 `fast_acquire=True`를 전달할 수 있습니다. 이렇게 하면 경합이 없는 경우(획득이 즉시 성공하는 경우) [`Semaphore.acquire()`](api.md#anyio.Semaphore.acquire "anyio.Semaphore.acquire")의 [`cancel_shielded_checkpoint()`](api.md#anyio.lowlevel.cancel_shielded_checkpoint "anyio.lowlevel.cancel_shielded_checkpoint") 호출을 건너뜁니다. 이로 인해, 다른 양보 지점이 없는 루프에서 세마포어를 사용하면 경우에 따라 태스크가 이벤트 루프에 제어를 절대 양보하지 않을 수 있습니다.

## 록

록([`Lock`](api.md#anyio.Lock "anyio.Lock"))은 공유 리소스를 보호하여 한 번에 하나의 태스크만 단독으로 접근하도록 보장하는 데 사용됩니다. 최댓값이 1인 세마포어와 매우 비슷하게 동작하지만, 록을 획득한 태스크만 록을 해제할 수 있습니다.

예제:

```python
from anyio import Lock, create_task_group, run, sleep

async def use_resource(tasknum: int, lock: Lock) -> None:
    async with lock:
        print("Task number", tasknum, "is now working with the shared resource")
        await sleep(1)

async def main() -> None:
    lock = Lock()
    async with create_task_group() as tg:
        for num in range(4):
            tg.start_soon(use_resource, num, lock)

run(main)

# Output:
# Task number 0 is now working with the shared resource
# Task number 1 is now working with the shared resource
# Task number 2 is now working with the shared resource
# Task number 3 is now working with the shared resource
```

팁

록의 성능이 중요하다면 [`Lock`](api.md#anyio.Lock "anyio.Lock")에 `fast_acquire=True`를 전달할 수 있습니다. 이렇게 하면 경합이 없는 경우(획득이 즉시 성공하는 경우) [`Lock.acquire()`](api.md#anyio.Lock.acquire "anyio.Lock.acquire")의 [`cancel_shielded_checkpoint()`](api.md#anyio.lowlevel.cancel_shielded_checkpoint "anyio.lowlevel.cancel_shielded_checkpoint") 호출을 건너뜁니다. 이로 인해, 다른 양보 지점이 없는 루프에서 록을 사용하면 경우에 따라 태스크가 이벤트 루프에 제어를 절대 양보하지 않을 수 있습니다.

## 조건

조건은 기본적으로 이벤트와 록의 조합입니다. 먼저 록을 획득한 다음 이벤트의 알림을 기다립니다. 조건이 알림을 받으면 록을 해제합니다. 알리는 태스크는 한 번에 둘 이상의 리스너, 또는 모든 리스너를 깨우도록 선택할 수도 있습니다.

[`Lock`](api.md#anyio.Lock "anyio.Lock")과 마찬가지로, [`Condition`](api.md#anyio.Condition "anyio.Condition")도 잠근 태스크가 해제하는 태스크이기도 해야 합니다.

예제:

```python
from anyio import Condition, create_task_group, run, sleep

async def listen(tasknum: int, condition: Condition) -> None:
    async with condition:
        await condition.wait()
        print("Woke up task number", tasknum)

async def main() -> None:
    condition = Condition()
    async with create_task_group() as tg:
        for tasknum in range(6):
            tg.start_soon(listen, tasknum, condition)

        await sleep(1)
        async with condition:
            condition.notify(1)

        await sleep(1)
        async with condition:
            condition.notify(2)

        await sleep(1)
        async with condition:
            condition.notify_all()

run(main)

# Output:
# Woke up task number 0
# Woke up task number 1
# Woke up task number 2
# Woke up task number 3
# Woke up task number 4
# Woke up task number 5
```

## 용량 제한기

용량 제한기([`CapacityLimiter`](api.md#anyio.CapacityLimiter "anyio.CapacityLimiter"))는 세마포어와 비슷하지만, 단일 차용자(기본적으로 현재 태스크)가 한 번에 하나의 토큰만 보유할 수 있다는 점이 다릅니다. 객체가 해시 가능한 한, 임의의 객체를 대신하여 토큰을 빌릴 수도 있습니다.

한 태스크가 같은 객체에서 여러 토큰을 획득하도록 허용하려는 것이 아니라면 세마포어 대신 용량 제한기를 사용하는 것이 좋습니다. AnyIO는 생성되는 스레드의 수를 제한하기 위해 용량 제한기를 사용합니다.

태스크가 획득할 수 있는 총 토큰 수는 `total_tokens` 프로퍼티에 원하는 값을 할당하여 조정할 수 있습니다. 값이 이전 값보다 크면, 적절한 수의 대기 중인 태스크를 자동으로 깨웁니다.

예제:

```python
from anyio import CapacityLimiter, create_task_group, run, sleep

async def use_resource(tasknum: int, limiter: CapacityLimiter) -> None:
    async with limiter:
        print(f"Task number {tasknum} is now working with the shared resource")
        await sleep(1)

async def main() -> None:
    limiter = CapacityLimiter(2)
    async with create_task_group() as tg:
        for num in range(10):
            tg.start_soon(use_resource, num, limiter)

run(main)

# Output:
# Task number 0 is now working with the shared resource
# Task number 1 is now working with the shared resource
# Task number 2 is now working with the shared resource
# Task number 3 is now working with the shared resource
# Task number 4 is now working with the shared resource
# Task number 5 is now working with the shared resource
# Task number 6 is now working with the shared resource
# Task number 7 is now working with the shared resource
# Task number 8 is now working with the shared resource
# Task number 9 is now working with the shared resource
```

## 리소스 가드

소켓 같은 일부 리소스는 동시 사용에 매우 민감하여 동시에 사용하려는 시도조차 허용해서는 안 됩니다. 이러한 경우 [`ResourceGuard`](api.md#anyio.ResourceGuard "anyio.ResourceGuard")가 적절한 해결책입니다:

```python
from anyio import ResourceGuard

class Resource:
    def __init__(self) -> None:
        self._guard = ResourceGuard()

    async def do_something(self) -> None:
        with self._guard:
            ...
```

이제 첫 번째 호출이 끝나기 전에 다른 태스크가 같은 `Resource` 인스턴스에서 `do_something()` 메서드를 호출하려고 하면 [`BusyResourceError`](api.md#anyio.BusyResourceError "anyio.BusyResourceError")가 발생합니다.

## 큐

AnyIO는 큐 대신 더 강력한 구조인 [메모리 객체 스트림](streams.md#memory-object-streams)을 제공합니다.

## 퓨처

퓨처([`Future`](api.md#anyio.Future "anyio.Future"))는 한 태스크에서 다른 태스크로 결과, 예외 또는 취소를 전달하는 데 사용됩니다. 퓨처 객체가 해결되면, 다시 어웨이트할 때 같은 결과를 즉시 반환하거나 발생시킵니다.

예제:

```python
from anyio import Future, create_task_group, run

async def task(future: Future[int], value: int) -> None:
    future.return_value = value

async def main() -> None:
    future = Future[int]()
    async with create_task_group() as tg:
        tg.start_soon(task, future, 5)
        result = await future

        print(f"Returned: {result}")

run(main)

# Output:
# Returned: 5
```

퓨처는 값 대신 예외로 끝나거나, 끝나기 전에 취소될 수도 있습니다. [`exception`](api.md#anyio.Future.exception "anyio.Future.exception")에 예외를 할당하면 퓨처가 [`FAILED`](api.md#anyio.Future.Status.FAILED "anyio.Future.Status.FAILED") 상태가 됩니다. 이때 퓨처를 어웨이트하면 원래 예외가 `__cause__`로 첨부된 [`FutureFailed`](api.md#anyio.FutureFailed "anyio.FutureFailed")가 발생합니다. [`cancel()`](api.md#anyio.Future.cancel "anyio.Future.cancel")을 호출하면 대신 [`CANCELLED`](api.md#anyio.Future.Status.CANCELLED "anyio.Future.Status.CANCELLED") 상태가 되며, 어웨이트하면 [`FutureCancelled`](api.md#anyio.FutureCancelled "anyio.FutureCancelled")가 발생합니다. 두 예외 중 어느 것도 발생시키지 않고 퓨처가 어떤 상태로 끝났는지 확인하려면 [`wait()`](api.md#anyio.Future.wait "anyio.Future.wait")를 사용하고 [`status`](api.md#anyio.Future.status "anyio.Future.status")를 검사하세요:

```python
from anyio import Future, FutureFailed, create_task_group, run

async def task1(future: Future[int]) -> None:
    future.exception = ValueError("Something went wrong!")

async def task2(future: Future[int]) -> None:
    future.cancel()

async def main() -> None:
    fut1, fut2 = Future[int](), Future[int]()
    async with create_task_group() as tg:
        tg.start_soon(task1, fut1)
        tg.start_soon(task2, fut2)

        try:
            await fut1
        except FutureFailed as exc:
            print(f"Caught: {exc.__cause__!r}")

        await fut2.wait()
        assert fut2.status is Future.Status.CANCELLED
        print(f"Status: {fut2.status.name}")

run(main)

# Output:
# Caught: ValueError('Something went wrong!')
# Status: CANCELLED
```

참고

[`asyncio`](../python/library/asyncio.md#module-asyncio "(in Python v3.15)")를 사용해 왔다면, [`Future`](api.md#anyio.Future "anyio.Future")는 몇 가지 면에서 [`asyncio.Future`](../python/library/asyncio-future.md#asyncio.Future "(in Python v3.15)")와 다릅니다:

- 결과와 예외는 `` asyncio.Future.set_result`() `` 및 [`asyncio.Future.set_exception()`](../python/library/asyncio-future.md#asyncio.Future.set_exception "(in Python v3.15)") 메서드가 아니라 [`return_value`](api.md#anyio.Future.return_value "anyio.Future.return_value")와 [`exception`](api.md#anyio.Future.exception "anyio.Future.exception") 어트리뷰트를 통해 설정됩니다.
- [`asyncio.Future.cancel()`](../python/library/asyncio-future.md#asyncio.Future.cancel "(in Python v3.15)")과 달리, [`anyio.Future.cancel()`](api.md#anyio.Future.cancel "anyio.Future.cancel")은 인자를 받지 않습니다.
- 실패한 퓨처를 어웨이트하면 원래 예외가 아니라 [`FutureFailed`](api.md#anyio.FutureFailed "anyio.FutureFailed")가 발생합니다. 원래 예외는 `__cause__`로 사용할 수 있습니다.
- [`asyncio.Future.cancelled()`](../python/library/asyncio-future.md#asyncio.Future.cancelled "(in Python v3.15)")에 해당하는 것은 `future.status is Future.Status.CANCELLED`를 확인하는 것입니다.
- [`asyncio.Future.done()`](../python/library/asyncio-future.md#asyncio.Future.done "(in Python v3.15)")에 해당하는 것은 `future.status is not Future.Status.PENDING`을 확인하는 것입니다.
- (설계상) [`asyncio.Future.add_done_callback()`](../python/library/asyncio-future.md#asyncio.Future.add_done_callback "(in Python v3.15)")에 해당하는 것은 없습니다. 퓨처를 직접 어웨이트하거나 다른 태스크에서 [`wait()`](api.md#anyio.Future.wait "anyio.Future.wait")를 호출하세요.
