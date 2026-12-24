<!-- 원문: https://anyio.readthedocs.io/en/stable/why.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# asyncio API 대신 AnyIO API를 사용해야 하는 이유

AnyIO는 단지 asyncio와 [Trio](https://github.com/python-trio/trio)를 연결하기 위한 호환성 계층이 아닙니다. 우선, asyncio보다 한 단계 발전하도록 설계된, Trio에서 영감을 받은 자체적인 다양한 API가 있습니다. 둘째, asyncio에는 AnyIO가 해결해 주는 수많은 설계 문제와 누락된 기능이 있습니다. 따라서 라이브러리가 아니라 애플리케이션을 개발하더라도 AnyIO API로 전환하는 것에는 강력한 장점이 있습니다.

## 태스크 관리의 설계 문제

Python 3.11에 도입된 [`asyncio.TaskGroup`](../python/library/asyncio-task.md#asyncio.TaskGroup "(in Python v3.15)") 클래스는 구조화된 동시성을 향한 중요한 진전이지만, 유용성을 크게 제한하는 매우 좁은 API만 제공합니다.

무엇보다도, [`asyncio.TaskGroup`](../python/library/asyncio-task.md#asyncio.TaskGroup "(in Python v3.15)") 클래스는 포함된 모든 태스크를 취소하거나 심지어 나열하는 방법을 제공하지 않으므로, 이를 위해서는 여전히 만든 모든 태스크를 추적해야 합니다. 이로 인해 태스크 그룹을 자식 태스크에 전달하는 것도 문제가 됩니다. 이러한 경우 태스크를 추적하는 것이 훨씬 더 번거로워지기 때문입니다.

둘째, AnyIO(와 [Trio](https://github.com/python-trio/trio))는 오래전부터 새로 시작된 태스크가 준비되었음을 알릴 때까지 기다리는 방법을 제공해 왔지만, [`asyncio.TaskGroup`](../python/library/asyncio-task.md#asyncio.TaskGroup "(in Python v3.15)")은 여전히 그러한 메커니즘을 제공하지 않아 사용자가 이를 달성하기 위해 오류가 발생하기 쉬운 자체 방법을 고안해야 합니다.

### AnyIO는 이러한 문제를 어떻게 해결하나요?

AnyIO 태스크 그룹에는, 어디에서 시작되었는지에 관계없이 모든 자식 태스크를 취소하는 데 사용할 수 있는 자체 취소 스코프가 있습니다. 또한 태스크 그룹의 취소 스코프가 취소되면, 그 이후 태스크 그룹에서 시작된 모든 태스크*도* 자동으로 취소 대상이 되므로, 어떤 것도 실수로 태스크 그룹을 멈추게 하여 빠져나가지 못하게 할 수 없습니다.

태스크가 준비되었음을 알리는 것에 대해서는, [여기](tasks.md#start-initialize)에 자식 태스크가 준비될 때까지 기다리는 예제가 있습니다.

참고

공정하게 말하자면, AnyIO의 태스크 그룹에도 태스크의 반환 값을 가져올 수 없고 개별 태스크를 쉽게 취소할 수 없는 것과 같은 자체적인 사용성 문제가 있습니다. 이는 [#890](https://github.com/agronholm/anyio/pull/890)이 바로잡으려는 것입니다.

## 취소의 설계 문제

asyncio의 가장 중요한 문제는 취소 처리와 관련이 있습니다. Asyncio는 태스크를 취소하면 태스크에서 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)") 예외가 (한 번) 발생하도록 예약하는 취소 메커니즘을 사용합니다. 이 메커니즘을 *에지 취소(edge cancellation)*라고 합니다.

에지 취소의 가장 일반적인 문제는, 태스크가 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")를 잡으면(사용자 코드에 `except BaseException:` 블록이 있고 예외를 다시 발생시키지 않을 때 실수로 자주 발생합니다) 더 이상의 조치가 취해지지 않으며, 태스크가 명시적으로 다시 취소될 때까지 태연하게 계속 실행된다는 것입니다:

```python
import asyncio

async def sleeper() -> None:
    try:
        await asyncio.sleep(1)
    except BaseException:
        pass  # the first cancellation is caught here

    # This call will never return unless the task is cancelled again
    await asyncio.sleep(float("inf"))

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        task = tg.create_task(sleeper())
        await asyncio.sleep(0)  # ensure that the task reaches the first sleep()
        task.cancel()

    print("done")

# Execution hangs
asyncio.run(main())
```

또 다른 문제는, 이미 값과 함께 재개하도록 예약된(즉, `await`가 곧 결과를 산출하려는) 태스크가 취소되면, 태스크가 재개될 때 태스크의 코루틴에서 대신 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")가 발생한다는 것입니다. 이로 인해 태스크가 예외를 잡더라도 어웨이터블의 결과가 손실될 수 있습니다:

```python
import asyncio

async def receive(f: asyncio.Future[str]) -> None:
    print(await f)
    await asyncio.sleep(1)
    print("The task will be cancelled before this is printed")

async def main() -> None:
    f = asyncio.get_running_loop().create_future()
    task = asyncio.create_task(receive(f))
    await asyncio.sleep(0)  # make sure the task has started
    f.set_result("hello")
    task.cancel()

    # The "hello" result is lost due to the cancellation
    try:
        await task
    except asyncio.CancelledError:
        pass

# No output
asyncio.run(main())
```

마찬가지로, 새로 만든 태스크가 취소되면 그 코루틴 함수는 전혀 실행되지 않아 취소에 반응하지 못할 수 있습니다. [asyncio 문서](../python/library/asyncio-task.md "(in Python v3.15)")는 다음과 같이 주장하지만:

> 태스크는 쉽고 안전하게 취소할 수 있습니다. 태스크가 취소되면, 다음 기회에 태스크에서 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")가 발생합니다.

시작할 기회를 얻기 전에 취소된 태스크에 대해서는 이는 전혀 **사실이 아닙니다**! 새로 시작된 태스크가 리소스 관리를 담당하는 경우 문제가 됩니다. 태스크가 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")를 처리하지 못하고 취소되면, 관리되는 리소스를 닫을 기회가 없습니다:

```python
import asyncio
from types import TracebackType
from typing import Self

class Resource:
    async def __aenter__(self) -> Self:
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        # Here would be the code that cleanly closes the resource
        print("closed")

async def handle_resource(resource: Resource) -> None:
    async with resource:
        ...

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        task = tg.create_task(handle_resource(Resource()))
        task.cancel()

# No output
asyncio.run(main())
```

참고

[`즉시 태스크 팩토리`](../python/library/asyncio-task.md#asyncio.eager_task_factory "(in Python v3.15)"), 그리고 마찬가지로 `eager_start=True`로 시작된 태스크에는 이 특정 문제가 없습니다. 첫 번째 이터레이션 전에 태스크를 취소할 기회가 없기 때문입니다.

### Asyncio의 취소 보호는 큰 함정입니다

Asyncio에는 코루틴을 취소로부터 보호하는 함수인 [`asyncio.shield()`](../python/library/asyncio-task.md#asyncio.shield "(in Python v3.15)")가 있습니다. 이 함수는 이를 어웨이트하는 태스크의 취소가 새 태스크로 전파되지 않는 방식으로 새 태스크를 시작합니다.

문제는 호스트 태스크(보호된 연산이 완료되기를 어웨이트하는 태스크)가 취소**되면** 보호된 태스크가 고아가 된다는 것입니다. 그런 다음 보호된 태스크가 예외를 발생시키면, 콘솔에 경고만 출력될 수 있고 예외는 어디로도 전파되지 않습니다. 더 나쁜 것은, asyncio가 각 태스크에 대한 약한 참조만 보유하므로 보호된 태스크가 실행 도중 가비지 수집되는 것을 막을 수 없다는 것입니다:

```python
import asyncio
import gc

async def shielded_task() -> None:
    fut = asyncio.get_running_loop().create_future()
    await fut

async def host_task() -> None:
    await asyncio.shield(shielded_task())

async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        task = tg.create_task(host_task())
        await asyncio.sleep(0)  # allow the host task to start
        task.cancel()
        await asyncio.sleep(0)  # allow the cancellation to take effect on the host task
        gc.collect()

# Prints warning: Task was destroyed but it is pending!
asyncio.run(main())
```

설상가상으로, 보호는 호스트 태스크를 통한 간접적인 취소만 막습니다. 이벤트 루프가 종료되면, 보호되어야 할 태스크를 포함하여 모든 태스크가 자동으로 취소됩니다:

```python
import asyncio
import signal

async def finalizer() -> None:
    await asyncio.sleep(1)
    print("Finalizer done")

async def main() -> None:
    ...  # the business logic goes here
    # simulate ctrl+C
    asyncio.get_running_loop().call_soon(signal.raise_signal, signal.SIGINT)
    await asyncio.shield(finalizer())

# Prints a traceback containing a KeyboardInterrupt and a CancelledError, but not the "Finalizer done" message
asyncio.run(main())
```

[`shield()`](../python/library/asyncio-task.md#asyncio.shield "(in Python v3.15)") 문제의 좋은 실제 예는 [Python Redis client](https://github.com/redis/redis-py)에서 찾을 수 있습니다. 이 함수의 잘못된 사용이 [significant outage of ChatGPT](https://openai.com/index/march-20-chatgpt-outage/)의 원인이었습니다. 여기서 요점은 다운스트림 개발자를 탓하려는 것이 아니라, [`shield()`](../python/library/asyncio-task.md#asyncio.shield "(in Python v3.15)")를 실용적인 목적으로 올바르게 사용하는 것이 불가능하지는 않더라도 어렵다는 것을 보여 주는 것입니다.

### AnyIO는 이러한 문제를 어떻게 해결하나요?

더 정밀하고 예측 가능한 취소 제어를 제공하기 위해, AnyIO(와 [Trio](https://github.com/python-trio/trio))는 *취소 스코프*를 사용합니다. 취소 스코프는 취소할 코루틴 함수의 구간을 선택합니다. 취소 스코프는 본질적으로 상태를 가집니다. 즉, 취소 스코프가 한 번 취소되면 그 상태로 유지됩니다. asyncio에서 AnyIO 취소 스코프는, 태스크의 활성 취소 스코프가 *유효하게 취소된* 상태인 한(즉, 직접 또는 조상 스코프를 통해) 감싸인 태스크가 무언가를 어웨이트하려고 할 때마다 태스크를 취소하는 방식으로 동작합니다. 이러한 상태 기반 취소 메커니즘을 *레벨 취소(level cancellation)*라고 합니다.

AnyIO의 취소 스코프는 asyncio의 취소와 두 가지 눈에 띄는 차이점이 있습니다:

1. 취소 스코프는 값과 함께 재개하도록 예약된 태스크를 절대 취소하려고 하지 않습니다
2. 취소 스코프는 태스크가 취소에 반응할 기회를 항상 허용합니다

특정 코드 구간을 취소하는 기능 외에도, 취소 스코프는 보호와 타임아웃이라는 두 가지 중요한 기능을 제공합니다.

코드 구간을 취소로부터 보호하는 것도 더 직관적인 방식으로 동작합니다. 다른 태스크를 시작하는 것이 아니라, 부모 취소 스코프에서 보호된 스코프로 취소가 전파되는 것을 막는 방식입니다.

*마감 시간(deadline)*이 설정된 취소 스코프는 [`asyncio.timeout()`](../python/library/asyncio-task.md#asyncio.timeout "(in Python v3.15)")과 대략 동등합니다. 다만 레벨 취소 의미론이 적용되고, 타임아웃과 보호를 결합하여 타임아웃이 있는 마무리를 쉽게 구현할 수 있다는 점이 다릅니다. 이 목적으로 [`move_on_after()`](api.md#anyio.move_on_after "anyio.move_on_after") 컨텍스트 매니저가 자주 사용됩니다.

참고

보호된 취소 스코프는 다른 취소 스코프에 의한 취소만 막으며, [`cancel()`](../python/library/asyncio-task.md#asyncio.Task.cancel "(in Python v3.15)")의 직접 호출은 막지 않습니다.

위의 첫 번째 asyncio 예제는 명시적으로 반복하지 않는 한 태스크 취소가 한 번만 전달된다는 것을 보여 주었습니다. 그러나 AnyIO의 취소 스코프에서는, 취소된 태스크에서 이벤트 루프에 제어를 양보하려는 모든 시도가 새로운 [`CancelledError`](../python/library/asyncio-exceptions.md#asyncio.CancelledError "(in Python v3.15)")를 일으킵니다:

```python
import asyncio

import anyio

async def sleeper() -> None:
    try:
        await asyncio.sleep(1)
    except BaseException:
        pass  # the first cancellation is caught here

    # This will raise another CancelledError
    await asyncio.sleep(float("inf"))

async def main() -> None:
    async with anyio.create_task_group() as tg:
        tg.start_soon(sleeper)
        await asyncio.sleep(0)  # ensure that the task reaches the first sleep()
        tg.cancel_scope.cancel()

    print("done")

# Output: "done"
asyncio.run(main())
```

두 번째 예제의 AnyIO 버전은 재개하도록 예약된 태스크가 취소되기 전에 `await`의 결과를 처리할 수 있음을 보여 줍니다:

```python
import asyncio

import anyio

async def receive(f: asyncio.Future[str]) -> None:
    print(await f)
    await asyncio.sleep(1)
    print("The task will be cancelled before this is printed")

async def main() -> None:
    f = asyncio.get_running_loop().create_future()
    async with anyio.create_task_group() as tg:
        tg.start_soon(receive, f)
        await asyncio.sleep(0)  # make sure the task has started
        f.set_result("hello")
        tg.cancel_scope.cancel()

# Output: "hello"
asyncio.run(main())
```

세 번째 예제는 새로 만든 태스크가 취소되면 취소에 반응할 기회를 얻지 못한다는 것을 보여 주었습니다. AnyIO의 태스크 그룹에서는 기회를 얻습니다:

```python
import asyncio
from types import TracebackType
from typing import Self

import anyio

class Resource:
    async def __aenter__(self) -> Self:
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        # Here would be the code that cleanly closes the resource
        print("closed")

async def handle_resource(resource: Resource) -> None:
    async with resource:
        ...

async def main() -> None:
    async with anyio.create_task_group() as tg:
        tg.start_soon(handle_resource, Resource())
        tg.cancel_scope.cancel()

# Output: "closed"
asyncio.run(main())
```

더 보기

[취소와 타임아웃](cancellation.md)

## asyncio 큐의 설계 문제

[`asyncio.Queue`](../python/library/asyncio-queue.md#asyncio.Queue "(in Python v3.15)") 클래스는 Python 3.13에서 종료 개념을 지원하도록 업그레이드되었지만, 여전히 여러 문제가 있습니다:

1. 큐는 기본적으로 크기가 무제한입니다
2. 큐는 비동기 이터레이션을 지원하지 않습니다
3. 큐 종료는 여러 생산자와 잘 맞지 않습니다

무제한 큐의 문제는, 이러한 큐를 부주의하게 사용하면 메모리 사용이 걷잡을 수 없이 늘어나 메모리 부족 오류로 이어질 수 있다는 것입니다. 이 기본 동작은 안타깝게도 하위 호환성 때문에 고칠 수 없습니다.

두 번째 문제는 대부분 사용성 문제입니다. 이를 해결하기 위한 PR이 만들어졌지만 [거절되었습니다](https://github.com/python/cpython/pull/120925#issuecomment-2370151879).

세 번째 문제는 여러 생산자 태스크가 같은 큐에 항목을 넣을 때 나타납니다. 한 생산자가 큐를 종료하면, 다른 생산자는 큐에 더 많은 항목을 넣으려고 할 때 부당한 오류를 받게 됩니다. 따라서 생산자는 큐 종료를 조율할 다른 수단이 필요하거나, 생산자 태스크가 종료된 후 호스트 태스크가 큐를 종료하는 방식으로 태스크 그룹에서 시작되어야 합니다. 어느 쪽이든 이 설계는 여러 생산자 태스크에 이상적이지 않습니다.

### AnyIO는 이러한 문제를 어떻게 해결하나요?

AnyIO는 큐의 대안으로 [메모리 객체 스트림](streams.md#memory-object-streams)을 제공합니다. 이는 Trio의 [memory channels](https://trio.readthedocs.io/en/stable/reference-core.html#using-channels-to-pass-values-between-tasks)를 본떴습니다. 메모리 객체 스트림을 만들면 “송신” 스트림과 “수신” 스트림을 얻습니다. 이 분리는 (아래에서 설명하는) 복제를 위해 필요합니다. 기본적으로 메모리 객체 스트림의 항목 용량은 0이며, 이는 스트림이 아무것도 저장하지 않는다는 의미입니다. 다시 말해, 다른 태스크가 항목을 받기 위해 나타날 때까지 송신 연산은 완료되지 않습니다.

메모리 객체 스트림은 복제를 지원합니다. 이를 통해 각 소비자와 생산자 태스크는 수신 또는 송신 스트림의 자체 복제본을 닫을 수 있습니다. 모든 복제본이 닫힌 후에만 해당 송신 또는 수신 메모리 객체 스트림이 닫힌 것으로 간주됩니다.

[`asyncio.Queue`](../python/library/asyncio-queue.md#asyncio.Queue "(in Python v3.15)")와 달리, 메모리 객체 수신 스트림은 비동기 이터레이션을 지원합니다. 모든 송신 스트림 복제본이 닫히면 `async for` 루프가 자연스럽게 끝납니다. 송신 스트림의 경우, 모든 수신 스트림 복제본이 닫혔을 때 항목을 보내려고 하면 [`BrokenResourceError`](api.md#anyio.BrokenResourceError "anyio.BrokenResourceError")가 발생합니다.

메모리 객체 스트림은 [`statistics()`](api.md#anyio.streams.memory.MemoryObjectReceiveStream.statistics "anyio.streams.memory.MemoryObjectReceiveStream.statistics") 메서드를 통해 더 나은 디버깅 기능도 제공하며, 다음을 알려 줍니다:

- 큐에 있는 항목의 수
- 열려 있는 송신 스트림과 수신 스트림의 수
- 스트림에서 보내거나 받기를 기다리는 태스크의 수

## 스트림 API의 설계 문제

asyncio는 제한된 [stream classes](https://docs.python.org/3/library/asyncio-stream.html) 집합을 제공하지만, 안타깝게도 콜백 기반 설계가 API에서 드러납니다. 우선, 일반 소켓과 달리 [`socket`](../python/library/socket.md#module-socket "(in Python v3.15)") 함수에서 본질적으로 얻을 수 있는 전이중 스트림 대신 별도의 읽기 객체와 쓰기 객체를 얻습니다. 둘째, 스트림에 데이터를 보내려면 먼저 내부 버퍼에 데이터를 추가하는 동기 [`write()`](../python/library/asyncio-stream.md#asyncio.StreamWriter.write "(in Python v3.15)") 메서드를 호출한 다음, *실제로* 데이터가 하부 소켓에 쓰이게 하는 코루틴 메서드 [`drain()`](../python/library/asyncio-stream.md#asyncio.StreamWriter.drain "(in Python v3.15)")을 호출하는 것을 기억해야 합니다. 마찬가지로 스트림을 닫을 때는, 먼저 [`close()`](../python/library/asyncio-stream.md#asyncio.StreamWriter.close "(in Python v3.15)")를 호출한 *다음* 스트림이 *실제로* 닫혔는지 확인하기 위해 [`wait_closed()`](../python/library/asyncio-stream.md#asyncio.StreamWriter.wait_closed "(in Python v3.15)")를 어웨이트해야 합니다! 엎친 데 덮친 격으로, 이 클래스들은 비동기 컨텍스트 매니저 프로토콜조차 지원하지 않으므로 그냥 `async with writer: ...`를 사용할 수도 없습니다.

또 다른 문제는 소켓 연결의 원격 주소나 원시 소켓 객체 같은 정보를 얻기 위해 asyncio가 제공하는 [`get_extra_info()`](../python/library/asyncio-stream.md#asyncio.StreamWriter.get_extra_info "(in Python v3.15)") 메서드에 있습니다:

1. 이 메서드는 (어떤 이유에서인지) 읽기 클래스가 아니라 쓰기 클래스에만 있습니다.
2. 딕셔너리를 반환하므로, 원하는 정보를 얻으려면 문서를 바탕으로 반환된 딕셔너리의 키 중 하나에 접근해야 합니다.
3. Typeshed가 반환 타입을 `dict[str, Any]`로 지정하므로 타입에 안전하지 않습니다. 따라서 정적 타입 검사기는 키나 값 타입을 바탕으로 반환된 딕셔너리에 대한 접근의 정확성을 확인할 수 없습니다.

### AnyIO는 이러한 문제를 어떻게 해결하나요?

AnyIO에는 기본 스트림 클래스의 계층 구조가 있습니다:

- [`UnreliableObjectStream`](api.md#anyio.abc.UnreliableObjectStream "anyio.abc.UnreliableObjectStream"), [`UnreliableObjectReceiveStream`](api.md#anyio.abc.UnreliableObjectReceiveStream "anyio.abc.UnreliableObjectReceiveStream"), [`UnreliableObjectSendStream`](api.md#anyio.abc.UnreliableObjectSendStream "anyio.abc.UnreliableObjectSendStream"): 객체를 전송하기 위한 것. UDP 소켓과 마찬가지로 신뢰할 수 있거나 순서가 있는 전달을 보장하지 않습니다
- [`ObjectStream`](api.md#anyio.abc.ObjectStream "anyio.abc.ObjectStream"), [`ObjectReceiveStream`](api.md#anyio.abc.ObjectReceiveStream "anyio.abc.ObjectReceiveStream"), [`ObjectSendStream`](api.md#anyio.abc.ObjectSendStream "anyio.abc.ObjectSendStream"): 위와 같지만, 신뢰할 수 있고 순서가 있는 전달에 대한 보장이 추가됩니다
- [`ByteStream`](api.md#anyio.abc.ByteStream "anyio.abc.ByteStream"), [`ByteReceiveStream`](api.md#anyio.abc.ByteReceiveStream "anyio.abc.ByteReceiveStream"), [`ByteSendStream`](api.md#anyio.abc.ByteSendStream "anyio.abc.ByteSendStream"): 바이트를 전송하기 위한 것. TCP 소켓과 마찬가지로 청크를 임의로 나눌 수 있습니다
- [`SocketStream`](api.md#anyio.abc.SocketStream "anyio.abc.SocketStream"): 실제 소켓을 기반으로 하는 바이트 스트림

그런 다음 이러한 인터페이스는 다음과 같은 여러 구체 클래스로 구현됩니다:

- [`MemoryObjectReceiveStream`](api.md#anyio.streams.memory.MemoryObjectReceiveStream "anyio.streams.memory.MemoryObjectReceiveStream")과 [`MemoryObjectSendStream`](api.md#anyio.streams.memory.MemoryObjectSendStream "anyio.streams.memory.MemoryObjectSendStream"): 같은 프로세스 내의 태스크 간에 임의의 객체를 교환하기 위한 것(송신자/수신자 분리의 이유는 [이 섹션](#queue-fix)을 참조하세요)
- [`BufferedByteReceiveStream`](api.md#anyio.streams.buffered.BufferedByteReceiveStream "anyio.streams.buffered.BufferedByteReceiveStream")과 [`BufferedByteStream`](api.md#anyio.streams.buffered.BufferedByteStream "anyio.streams.buffered.BufferedByteStream"): 바이트 지향 객체 스트림을 바이트 스트림으로 조정하고, 정확한 바이트 수를 읽거나 특정 구분자까지 읽는 것처럼 버퍼가 필요한 읽기 연산을 지원하기 위한 것
- [`TLSStream`](api.md#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream"): 임의의 (바이트 지향) 스트림에서 TLS 암호화를 사용하기 위한 것
- [`TextReceiveStream`](api.md#anyio.streams.text.TextReceiveStream "anyio.streams.text.TextReceiveStream")과 [`TextStream`](api.md#anyio.streams.text.TextStream "anyio.streams.text.TextStream"): 바이트 지향 스트림을 유니코드 문자열 지향 스트림으로 바꾸기 위한 것
- [`FileReadStream`](api.md#anyio.streams.file.FileReadStream "anyio.streams.file.FileReadStream")과 [`FileWriteStream`](api.md#anyio.streams.file.FileWriteStream "anyio.streams.file.FileWriteStream"): 파일에서 읽거나 파일에 쓰기 위한 것
- [`StapledObjectStream`](api.md#anyio.streams.stapled.StapledObjectStream "anyio.streams.stapled.StapledObjectStream")과 [`StapledByteStream`](api.md#anyio.streams.stapled.StapledByteStream "anyio.streams.stapled.StapledByteStream"): 서로 다른 읽기 스트림과 쓰기 스트림을 전이중 스트림으로 결합하기 위한 것

중요

일반 소켓이나 asyncio 스트림과 달리, AnyIO 스트림은 더 이상 읽을 데이터가 없을 때 빈 바이트 객체나 `None`을 반환하는 대신 [`EndOfStream`](api.md#anyio.EndOfStream "anyio.EndOfStream")을 발생시킵니다.

더 보기

[스트림](streams.md)

[`get_extra_info()`](../python/library/asyncio-stream.md#asyncio.StreamWriter.get_extra_info "(in Python v3.15)")에 대응하는 것으로, AnyIO는 스트림 클래스(그리고 사실 모든 종류의 클래스)가 이러한 추가 정보를 타입에 안전한 방식으로 제공할 수 있는 타입 지정 어트리뷰트 시스템을 제공합니다. 이는 [`TLSStream`](api.md#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream") 같은 스트림 래퍼에서 특히 유용합니다. 이러한 스트림 래퍼 클래스는 자신의 어트리뷰트를 추가하면서 감싸인 스트림의 모든 타입 지정 어트리뷰트를 그대로 전달할 수 있습니다. 또한 타입 안전성을 유지하면서 원하는 어트리뷰트를 재정의하도록 선택할 수도 있습니다.

더 보기

[타입이 지정된 어트리뷰트 사용하기](typedattrs.md)

## 스레드 API의 설계 문제

Asyncio에는 워커 스레드에서 블로킹 코드를 호출하는 두 가지 방법이 있으며, 각각 고유한 주의 사항이 있습니다:

1. [`asyncio.to_thread()`](../python/library/asyncio-task.md#asyncio.to_thread "(in Python v3.15)")
2. [`asyncio.loop.run_in_executor()`](../python/library/asyncio-eventloop.md#asyncio.loop.run_in_executor "(in Python v3.15)")

첫 번째 함수는 더 현대적이며 [`contextvar`](../python/library/contextvars.md#module-contextvars "(in Python v3.15)") 전파를 지원합니다. 그러나 기본값이 아닌 스레드 풀 실행기와 함께 사용할 방법이 없습니다. 또한 임의의 위치 인자와 키워드 인자를 그대로 전달하도록 허용하는 설계 결정 때문에, 하위 호환성을 깨지 않고는 그러한 옵션을 절대 추가할 수 없습니다. 반면에 두 번째 함수는 사용할 스레드 풀을 명시적으로 지정할 수 있지만, 컨텍스트 변수 전파를 지원하지 않습니다.

또 다른 불편함은 워커 스레드에서 이벤트 루프 스레드의 동기 함수를 동기적으로 호출할 수 없다는 데서 옵니다. 즉, 이벤트 루프 스레드에서 동기 함수를 실행한 다음 해당 호출에서 반환 값을 반환하는 것입니다. asyncio는 코루틴 함수에 대해 이를 수행하는 방법([`run_coroutine_threadsafe()`](../python/library/asyncio-task.md#asyncio.run_coroutine_threadsafe "(in Python v3.15)"))을 제공하지만, 동기 함수에 해당하는 것은 없습니다. 가장 가까운 것은 [`call_soon_threadsafe()`](../python/library/asyncio-eventloop.md#asyncio.loop.call_soon_threadsafe "(in Python v3.15)")이지만, 이 함수는 이벤트 루프 스레드에서 실행될 콜백을 예약하기만 하고 반환 값을 가져올 수단을 제공하지 않습니다.

### AnyIO는 이러한 문제를 어떻게 해결하나요?

AnyIO는 세마포어와 비슷한 [용량 제한기](synchronization.md#capacity-limiters)를 기반으로 하는 자체 스레드 풀링 메커니즘을 사용합니다. 워커 스레드에서 함수를 호출하려면 [`to_thread.run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync")를 사용합니다. 이 함수에는 계산 기준으로 삼을 특정 용량 제한기를 전달할 수 있습니다. 모든 워커 스레드는 현재 이벤트 루프에 고유한 스레드 풀에서 생성되며, 사용된 용량 제한기에 관계없이 모든 [`to_thread.run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync") 호출에서 재사용될 수 있습니다. 용량 제한기가 허용하는 한 필요에 따라 더 많은 워커 스레드가 생성됩니다. 이벤트 루프의 스레드 풀은 균질합니다. 즉, 풀에 있는 유휴 스레드는 이를 생성한 호출에 어떤 용량 제한기가 전달되었는지에 관계없이 재사용됩니다.

참고

[`anyio.to_thread.run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync")는 [`asyncio.to_thread()`](../python/library/asyncio-task.md#asyncio.to_thread "(in Python v3.15)")와 마찬가지로 컨텍스트 변수를 전파합니다.

AnyIO 워커 스레드 내부에서는, 코루틴 함수에는 [`from_thread.run()`](api.md#anyio.from_thread.run "anyio.from_thread.run")을, 동기 함수에는 [`from_thread.run_sync()`](api.md#anyio.from_thread.run_sync "anyio.from_thread.run_sync")를 사용하여 이벤트 루프 스레드의 함수를 호출할 수 있습니다. 전자는 asyncio의 [`run_coroutine_threadsafe()`](../python/library/asyncio-task.md#asyncio.run_coroutine_threadsafe "(in Python v3.15)")에 직접 대응하지만, 후자는 [`call_soon_threadsafe()`](../python/library/asyncio-eventloop.md#asyncio.loop.call_soon_threadsafe "(in Python v3.15)")와 달리 함수가 실행될 때까지 기다렸다가 반환 값을 반환합니다.

## 시그널 처리 API의 설계 문제

Asyncio는 시그널 핸들러를 설정하거나 제거하는 기능만 제공합니다. [`add_signal_handler()`](../python/library/asyncio-eventloop.md#asyncio.loop.add_signal_handler "(in Python v3.15)") 메서드는 해당 시그널의 기존 핸들러를 교체하며, 연쇄 호출에 사용할 수 있도록 이전 핸들러를 반환하지 않습니다. 시그널의 현재 핸들러를 가져오는 방법도 없습니다.

AnyIO는 [`open_signal_receiver()`](api.md#anyio.open_signal_receiver "anyio.open_signal_receiver") 컨텍스트 매니저로 시그널을 처리하는 대체 메커니즘을 제공합니다.

더 보기

[운영 체제 시그널 받기](signals.md)

## 누락된 파일 I/O와 비동기 경로 지원

Asyncio에는 파일 I/O를 돕는 기능이 없으므로, 이벤트 루프 스레드를 블록하지 않으려면 모든 파일 연산마다 [`to_thread()`](../python/library/asyncio-task.md#asyncio.to_thread "(in Python v3.15)")나 [`run_in_executor()`](../python/library/asyncio-eventloop.md#asyncio.loop.run_in_executor "(in Python v3.15)")를 사용해야 합니다.

이러한 단점을 극복하기 위해, 사용자는 종종 파일 및 경로 접근을 위한 비동기 인터페이스를 제공하는 [aiofiles](https://github.com/Tinche/aiofiles)와 [aiopath](https://github.com/alexdelorenzo/aiopath) 같은 라이브러리에 의지합니다. 그러나 AnyIO는 [`Path`](../python/library/pathlib.md#pathlib.Path "(in Python v3.15)") 클래스에 대응하는 비동기 호환 클래스를 포함하여 자체적인 비동기 파일 I/O API를 제공합니다. 또한 AnyIO가 스트림 클래스 계층 구조와 호환되는 [파일 스트림](streams.md#filestreams)을 제공한다는 점에도 주목해야 합니다.

더 보기

[비동기 파일 I/O 지원](fileio.md)

## 관심을 가질 만한, asyncio에 없는 기능

AnyIO는 asyncio API의 대체품만 제공하는 것이 아니라, 도움이 될 만한 자체적인 편의 기능도 많이 제공합니다.

### 내장 pytest 플러그인

AnyIO에는 비동기 테스트를 실행하기 위한 자체 [pytest](https://docs.pytest.org/) 플러그인이 있습니다. 비동기 코드를 테스트할 때 [pytest-asyncio](https://github.com/pytest-dev/pytest-asyncio)를 완전히 대체할 수 있습니다. [Trio](https://github.com/python-trio/trio) 같은 더 많은 이벤트 루프 구현을 지원하는 것 외에도, 사용하기도 다소 더 간단합니다.

더 보기

[AnyIO로 테스트하기](testing.md)

### Connectable

스트림 클래스 계층 구조를 보완하기 위해, AnyIO는 객체 지향이든 바이트 지향이든 연결된 스트림을 생성하기 위한 추상화를 제공합니다. 이는 네트워크 클라이언트를 작성할 때 매우 유용할 수 있습니다. 연결 메커니즘을 추상화하면 몽키 패치에 의존하지 않고도 연결을 모의하는 것을 포함하여 많은 사용자 정의가 가능하기 때문입니다.

더 보기

[Connectable을 사용하여 원격 연결 추상화하기](networking.md#connectables)

### 컨텍스트 매니저 믹스인 클래스

AnyIO는 다른 컨텍스트 매니저를 포함하는 컨텍스트 매니저를 안전하게 구현하기 위한 믹스인 클래스를 제공합니다. 일반적으로는 `__aenter__`와 `__aexit__`를 구현해야 하며, 이 클래스들은 종종 인스턴스에 상태를 저장하고 `__aenter__()`에서 발생한 예외를 처리해야 합니다. 컨텍스트 매니저 믹스인을 사용하면, 재진입성을 희생하는 대신 이러한 메서드 쌍을 [`@asynccontextmanager`](../python/library/contextlib.md#contextlib.asynccontextmanager "(in Python v3.15)")처럼 로직을 작성하는 단일 메서드로 대체할 수 있습니다.

더 보기

[컨텍스트 매니저 믹스인 클래스](contextmanagers.md)

### 비동기 functools

[`functools`](../python/library/functools.md#module-functools "(in Python v3.15)") 모듈은 코루틴 함수를 지원하지 않으므로, AnyIO는 이를 지원하는 자체 버전을 제공합니다. 구현된 함수의 목록은 [비동기 functools](api.md#async-functools)를 참조하세요.

### 비동기 itertools

[`itertools`](../python/library/itertools.md#module-itertools "(in Python v3.15)") 모듈은 비동기 이터러블을 지원하지 않으므로, AnyIO는 비동기 functools와 itertools를 제공합니다 ————————————

[`functools`](../python/library/functools.md#module-functools "(in Python v3.15)")와 [`itertools`](../python/library/itertools.md#module-itertools "(in Python v3.15)") 모듈은 코루틴 함수를 지원하지 않으므로, AnyIO는 이를 지원하는 자체 버전을 제공합니다. 구현된 함수의 목록은 각각 [비동기 functools](api.md#async-functools)와 [비동기 itertools](api.md#async-itertools)를 참조하세요.
