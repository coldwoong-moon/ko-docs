<!-- 원문: https://anyio.readthedocs.io/en/stable/cancellation.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 취소와 타임아웃

태스크를 취소하는 기능은 비동기 프로그래밍 모델의 가장 중요한 장점입니다. 반면에 스레드는 강제로 종료할 수 없으며, 스레드를 종료하려면 그 안에서 실행 중인 코드의 완벽한 협력이 필요합니다.

AnyIO의 취소는 [Trio](https://trio.readthedocs.io/en/latest/reference-core.html#cancellation-and-timeouts) 프레임워크가 확립한 모델을 따릅니다. 즉, 태스크의 취소는 이른바 *취소 스코프(cancel scope)*를 통해 이루어집니다. 취소 스코프는 컨텍스트 매니저로 사용되며 중첩될 수 있습니다. 취소 스코프를 취소하면 그 안에 중첩된 모든 취소 스코프가 취소됩니다. 태스크가 무언가를 기다리고 있으면 즉시 취소됩니다. 태스크가 막 시작하는 중이면, [`sleep()`](api.md#anyio.sleep "anyio.sleep") 같이 대기가 필요한 연산을 처음 실행하려고 할 때까지 실행됩니다.

태스크 그룹에는 자체 취소 스코프가 있습니다. 이 스코프를 취소하여 전체 태스크 그룹을 취소할 수 있습니다:

```python
from anyio import create_task_group, get_cancelled_exc_class, run, sleep

async def waiter(index: int) -> None:
    try:
        await sleep(1)
    except get_cancelled_exc_class():
        print(f"Waiter {index} cancelled")
        raise

async def taskfunc() -> None:
    async with create_task_group() as tg:
        # Start a couple tasks and wait until they are blocked
        tg.start_soon(waiter, 1)
        tg.start_soon(waiter, 2)
        await sleep(0.1)

        # Cancel the scope and exit the task group
        tg.cancel_scope.cancel()

run(taskfunc)

# Output:
# Waiter 1 cancelled
# Waiter 2 cancelled
```

## asyncio와 AnyIO의 취소 의미론 차이

Asyncio는 *에지 취소(edge cancellation)*라는 유형의 취소를 사용합니다. 즉, 태스크가 취소되면 태스크에서 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")가 발생하고, 태스크는 완전히 무시하는 것을 포함하여 원하는 방식으로 이를 처리할 수 있습니다. 반면, 취소 스코프를 명시적으로 사용하거나 AnyIO 태스크 그룹에서 생성된 태스크는 *레벨 취소(level cancellation)*를 사용합니다. 즉, 태스크가 *유효하게 취소된* 취소 스코프 안에 머무는 한, *양보 지점(yield point)*(일반적으로 무언가를 어웨이트하거나, `async with ...` 또는 `async for ...`를 통해)에 도달할 때마다 취소 예외를 받게 됩니다.

이는 반복적으로 취소될 것을 예상하지 않는, asyncio용으로 작성된 코드를 실행할 때 어려움을 일으킬 수 있습니다. 예를 들어, [`asyncio.Condition`](../python/library/asyncio-sync.md#asyncio.Condition "(in Python v3.15)")은 하부 록을 다시 획득할 수 있을 때까지 취소 예외를 억제하는 방식으로 작성되었습니다. 이로 인해 불필요하게 많은 CPU 시간을 소비하는 [busy-wait](https://en.wikipedia.org/wiki/Busy_waiting) 루프가 발생할 수 있습니다.

## 타임아웃

네트워크 연산은 종종 오랜 시간이 걸릴 수 있으며, 일반적으로 애플리케이션이 영원히 멈추지 않도록 어떤 종류의 타임아웃을 설정하고 싶을 것입니다. 이를 위한 두 가지 주요 방법은 [`move_on_after()`](api.md#anyio.move_on_after "anyio.move_on_after")와 [`fail_after()`](api.md#anyio.fail_after "anyio.fail_after")입니다. 둘 다 동기 컨텍스트 매니저로 사용됩니다. 둘의 차이점은, 전자는 타임아웃 시 단순히 컨텍스트 블록을 조기에 빠져나가는 반면, 후자는 [`TimeoutError`](../python/builtins/exceptions.md#TimeoutError "(in Python v3.15)")를 발생시킨다는 것입니다.

두 메서드 모두 새 취소 스코프를 만들며, [`deadline`](api.md#anyio.CancelScope.deadline "anyio.CancelScope.deadline") 어트리뷰트에 접근하여 마감 시간을 확인할 수 있습니다. 그러나 외부 취소 스코프의 마감 시간이 현재 취소 스코프보다 더 빠를 수 있다는 점에 유의하세요. 실제 마감 시간을 확인하려면 [`current_effective_deadline()`](api.md#anyio.current_effective_deadline "anyio.current_effective_deadline") 함수를 사용할 수 있습니다.

일반적으로 타임아웃을 사용하는 방법은 다음과 같습니다:

```python
from anyio import create_task_group, move_on_after, run, sleep

async def main() -> None:
    async with create_task_group() as tg:
        with move_on_after(1) as scope:
            print("Starting sleep")
            await sleep(2)
            print("This should never be printed")

        # The cancelled_caught property will be True if timeout was reached
        print("Exited cancel scope, cancelled =", scope.cancelled_caught)

run(main)
```

참고

[`fail_after()`](api.md#anyio.fail_after "anyio.fail_after")의 스코프를 직접 취소하지 않는 것이 좋습니다. 현재는 스코프를 빠져나가는 것이 마감 시간을 초과할 만큼 오래 지연되면 [`TimeoutError`](../python/builtins/exceptions.md#TimeoutError "(in Python v3.15)")가 잘못 발생할 수 있기 때문입니다.

## 보호하기

적어도 일시적으로 태스크를 취소로부터 보호하고 싶은 경우가 있습니다. 가장 중요한 사용 사례는 비동기 리소스에 대한 종료 절차를 수행하는 것입니다.

이렇게 하려면 `shield=True` 인자로 새 취소 스코프를 여세요:

```python
from anyio import CancelScope, create_task_group, run, sleep

async def external_task() -> None:
    print("Started sleeping in the external task")
    await sleep(1)
    print("This line should never be seen")

async def main() -> None:
    async with create_task_group() as tg:
        with CancelScope(shield=True) as scope:
            tg.start_soon(external_task)
            tg.cancel_scope.cancel()
            print("Started sleeping in the host task")
            await sleep(1)
            print("Finished sleeping in the host task")

run(main)
```

보호된 블록은 보호된 블록 자체가 취소되는 경우를 제외하고 취소에서 면제됩니다. 취소 스코프를 보호하는 것은 [`move_on_after()`](api.md#anyio.move_on_after "anyio.move_on_after")나 [`fail_after()`](api.md#anyio.fail_after "anyio.fail_after")와 결합하는 것이 가장 좋은 경우가 많으며, 둘 다 `shield=True`를 받습니다:

```python
from anyio import move_on_after
from anyio.abc import AsyncResource

async def do_something(resource: AsyncResource) -> None:
    try:
        ...
    except BaseException:
        # Here we wait 10 seconds for resource.aclose() to complete,
        # but if the operation doesn't complete within that period, we move on
        # and re-raise the caught exception anyway
        with move_on_after(10, shield=True):
            await resource.aclose()

        raise
```

## 마무리

때로는 연산의 실패에 대응하여 정리 작업을 수행하고 싶을 수 있습니다:

```python
async def do_something():
    try:
        await run_async_stuff()
    except BaseException:
        # (perform cleanup)
        raise
```

일부 특정한 경우에는 취소 예외만 잡고 싶을 수 있습니다. 각 비동기 프레임워크에는 이를 위한 자체 예외 클래스가 있고, 태스크가 취소될 때 태스크에서 어떤 예외가 발생할지 AnyIO가 제어할 수 없으므로 이는 까다롭습니다. 이를 해결하기 위해 AnyIO는 [`get_cancelled_exc_class()`](api.md#anyio.get_cancelled_exc_class "anyio.get_cancelled_exc_class")를 사용하여 현재 실행 중인 비동기 프레임워크에 해당하는 예외 클래스를 가져오는 방법을 제공합니다:

```python
from anyio import get_cancelled_exc_class

async def do_something():
    try:
        await run_async_stuff()
    except get_cancelled_exc_class():
        # (perform cleanup)
        raise
```

경고

취소 예외를 잡았다면 항상 다시 발생시키세요. 그렇게 하지 않으면 애플리케이션에서 정의되지 않은 동작이 발생할 수 있습니다.

마무리 중에 `await`를 사용해야 한다면, 보호된 취소 스코프로 감싸야 합니다. 그렇지 않으면 이미 취소된 스코프 안에 있으므로 연산이 즉시 취소됩니다:

```python
async def do_something():
    try:
        await run_async_stuff()
    except get_cancelled_exc_class():
        with CancelScope(shield=True):
            await some_cleanup_function()

        raise
```

## 취소 이유 지정하기

디버깅을 돕기 위해 취소 스코프를 취소하는 이유를 지정할 수 있습니다:

```python
from anyio import CancelScope, get_cancelled_exc_class, sleep

async def do_something() -> None:
    with CancelScope() as scope:
        scope.cancel("Testing cancellation")
        try:
            await sleep(1)
        except get_cancelled_exc_class() as exc:
            print(exc)  # Print the cancellation message
            raise  # Always re-raise cancellation exceptions!
```

취소 예외의 정확한 결과 메시지는 이벤트 루프 구현에 따라 다르지만, 적어도 다음 정보가 포함됩니다:

- 취소 이유(제공된 경우)
- [`CancelScope.cancel()`](api.md#anyio.CancelScope.cancel "anyio.CancelScope.cancel")이 호출된 태스크 이름(태스크에서 취소된 경우)

참고

이미 취소된 스코프에서 [`cancel()`](api.md#anyio.CancelScope.cancel "anyio.CancelScope.cancel")을 호출해도 취소 메시지는 변경되지 않습니다.

## 취소 스코프 스택 손상 방지하기

취소 스코프를 사용할 때는 각 태스크 내에서 LIFO(후입선출) 순서로 진입하고 빠져나오는 것이 중요합니다. 취소 스코프는 일반적으로 컨텍스트 매니저로 사용되므로 보통은 문제가 되지 않습니다. 그러나 특정 상황에서는 여전히 취소 스코프 스택 손상이 발생할 수 있습니다:

- 일반적으로 다른 컨텍스트 매니저 클래스에서, `CancelScope.__enter__()`와 `CancelScope.__exit__()`를 잘못된 순서로 직접 호출하는 경우
- 컨텍스트 매니저로 중첩해서는 달성할 수 없는 방식으로 취소 스코프를 `[Async]ExitStack`과 함께 사용하는 경우
- 저수준 코루틴 프로토콜을 사용하여 코루틴 함수의 부분을 서로 다른 취소 스코프에서 실행하는 경우
- 취소 스코프로 감싸인 상태에서 비동기 제너레이터에서 yield하는 경우

태스크 그룹에는 자체 취소 스코프가 있으므로 같은 위험한 상황 목록이 태스크 그룹에도 적용된다는 점을 기억하세요.

예를 들어, 다음 코드는 매우 의심스럽습니다:

```python
# Bad!
async def some_generator():
    async with create_task_group() as tg:
        tg.start_soon(foo)
        yield
```

이 코드의 문제는 구조화된 동시성을 위반한다는 것입니다. 생성된 태스크가 예외를 발생시키면 어떻게 될까요? 그 결과로 호스트 태스크가 취소되지만, 그 일이 일어날 때쯤이면 호스트 태스크는 이미 오래전에 사라졌을 수 있습니다. 그렇지 않더라도 제너레이터에서 이를 감싸는 `try...except`는 실행되지 않습니다. 안타깝게도 현재 AnyIO에는 이 상황을 자동으로 감지할 방법이 없으므로, 실제로는 위와 같은 코드를 실행한 결과로 애플리케이션에서 이상한 동작을 겪게 될 수 있습니다.

그러나 사용 방법에 따라, 감싸인 전체 코드 블록에 걸쳐 같은 호스트 태스크가 계속 실행되도록 보장하는 한, 이 패턴은 비동기 컨텍스트 매니저에서 사용해도 *일반적으로* 안전합니다:

```python
from contextlib import asynccontextmanager

# Okay in most cases!
@asynccontextmanager
async def some_context_manager():
    async with create_task_group() as tg:
        tg.start_soon(foo)
        yield
```

AnyIO 3.6 이전에는, 이 사용 패턴이 pytest의 비동기 제너레이터 픽스처에서도 유효하지 않았습니다. 그러나 3.6부터는 각 비동기 제너레이터 픽스처가 같은 태스크에서 처음부터 끝까지 실행되므로, 태스크 그룹이나 취소 스코프가 `yield`를 안전하게 걸쳐 있을 수 있습니다.

비동기 컨텍스트 매니저 프로토콜을 직접 구현하고 비동기 컨텍스트 매니저가 다른 컨텍스트 매니저를 사용해야 할 때, `__aenter__()`와 `__aexit__()`를 직접 호출하는 번거로운 코드를 피하기 위해 [`AsyncContextManagerMixin`](api.md#anyio.AsyncContextManagerMixin "anyio.AsyncContextManagerMixin")을 사용하면 편리할 수 있습니다:

```python
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from typing import Self

from anyio import AsyncContextManagerMixin, create_task_group

class MyAsyncContextManager(AsyncContextManagerMixin):
    @asynccontextmanager
    async def __asynccontextmanager__(self) -> AsyncGenerator[Self]:
        async with create_task_group() as tg:
            ...  # launch tasks
            yield self
```

더 보기

[컨텍스트 매니저 믹스인 클래스](contextmanagers.md)
