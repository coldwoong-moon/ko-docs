<!-- 원문: https://anyio.readthedocs.io/en/stable/migration.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# AnyIO 3에서 AnyIO 4로 마이그레이션하기

## 비표준 예외 그룹 클래스가 제거되었습니다

AnyIO 3에는 [**PEP 654**](https://peps.python.org/pep-0654/) 예외 그룹 클래스보다 먼저 나온 자체 `ExceptionGroup` 클래스가 있었습니다. 이 클래스는 이제 내장 [`BaseExceptionGroup`](../python/builtins/exceptions.md#BaseExceptionGroup "(in Python v3.15)")과 [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(in Python v3.15)") 클래스를 위해 제거되었습니다. 코드가 이전 `ExceptionGroup` 예외를 발생시키거나 잡고 있었다면, 이러한 표준 클래스로 전환해야 합니다. 그렇지 않으면 이 부분을 무시해도 됩니다.

3.11보다 오래된 Python 릴리스를 대상으로 하는 경우, [exceptiongroup](https://pypi.org/project/exceptiongroup/) 백포트를 사용하고 `exceptiongroup`에서 이러한 클래스 중 하나를 임포트해야 합니다. [`BaseExceptionGroup`](../python/builtins/exceptions.md#BaseExceptionGroup "(in Python v3.15)")과 [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(in Python v3.15)")의 유일한 차이점은, 후자는 [`Exception`](../python/builtins/exceptions.md#Exception "(in Python v3.15)")에서 파생된 예외만 포함할 수 있고, 마찬가지로 `except Exception:`으로 잡을 수 있다는 것입니다.

## 태스크 그룹은 이제 단일 예외를 그룹으로 감쌉니다

AnyIO 4에서 가장 두드러진 하위 호환되지 않는 변경은, 호스트 태스크나 자식 태스크가 (취소 예외가 아닌) 예외를 발생시킬 때 이제 태스크 그룹이 항상 예외 그룹을 발생시킨다는 것입니다. 이전에는 태스크 그룹에서 둘 이상의 예외를 발생시켜야 할 때만 예외 그룹이 발생했습니다. 실질적인 결과로, 이전에 코드가 태스크 그룹에서 나오는 특정 종류의 예외를 잡을 것으로 예상했다면, 이제 (운 좋게도 Python 3.11 이상에서만 작업한다면) `except*` 문법으로 전환하거나 [exceptiongroup](https://pypi.org/project/exceptiongroup/) 백포트의 `catch()` 컨텍스트 매니저를 사용해야 합니다.

따라서 다음과 같은 코드가 있었다면:

```python
try:
    await function_using_a_taskgroup()
except ValueError as exc:
    ...
```

Python 3.11+에서의 동등한 코드는 거의 같습니다:

```python
try:
    await function_using_a_taskgroup()
except* ValueError as excgrp:
    # Note: excgrp is an ExceptionGroup now!
    ...
```

이전 Python 릴리스와의 호환성을 유지해야 한다면 백포트를 사용해야 합니다:

```python
from exceptiongroup import ExceptionGroup, catch

def handle_value_errors(excgrp: ExceptionGroup) -> None:
    ...

with catch({ValueError: handle_value_errors}):
    await function_using_a_taskgroup()
```

이 차이는 테스트 스위트에서도 자주 나타납니다. 예를 들어, 이전에 pytest 기반 테스트 스위트에 다음과 같은 코드가 있었다면:

```python
with pytest.raises(ValueError):
    await function_using_a_taskgroup()
```

이제 다음과 같이 변경해야 합니다:

```python
from exceptiongroup import ExceptionGroup

with pytest.raises(ExceptionGroup) as exc:
    await function_using_a_taskgroup()

assert len(exc.value.exceptions) == 1
assert isinstance(exc.value.exceptions[0], ValueError)
```

AnyIO 3과 4 모두와의 호환성을 유지해야 한다면, 다음 호환성 코드를 사용하여 단일 예외 그룹을 풀어서 “축소”할 수 있습니다:

```python
import sys
from collections.abc import Generator
from contextlib import contextmanager

has_exceptiongroups = True
if sys.version_info < (3, 11):
    try:
        from exceptiongroup import BaseExceptionGroup
    except ImportError:
        has_exceptiongroups = False

@contextmanager
def collapse_excgroups() -> Generator[None, None, None]:
    try:
        yield
    except BaseException as exc:
        if has_exceptiongroups:
            while isinstance(exc, BaseExceptionGroup) and len(exc.exceptions) == 1:
                exc = exc.exceptions[0]

        raise exc
```

## 타입 어노테이션이 있는 메모리 객체 스트림의 문법이 변경되었습니다

이전에는 원하는 타입을 두 번째 인자로 전달하여 타입 어노테이션이 있는 메모리 객체 스트림을 만들었습니다:

```python
send, receive = create_memory_object_stream(100, int)
```

4.0에서 [`create_memory_object_stream()`](api.md#anyio.create_memory_object_stream "anyio.create_memory_object_stream")은 함수로 가장한 클래스이므로 매개변수화해야 합니다:

```python
send, receive = create_memory_object_stream[int](100)
```

이전에 메모리 객체 스트림을 매개변수화하지 않았다면, 이와 관련하여 변경할 필요가 없습니다.

## 이벤트 루프 정책 대신 이벤트 루프 팩토리

[`run()`](api.md#anyio.run "anyio.run")과 함께 사용자 정의 asyncio 이벤트 루프 정책을 사용하고 있다면, *이벤트 루프 팩토리*, 즉 새 이벤트 루프를 반환하는 콜러블을 전달하도록 전환해야 합니다.

[uvloop](https://github.com/MagicStack/uvloop)를 예로 들면, 다음과 같은 코드는:

```python
anyio.run(main, backend_options={"event_loop_policy": uvloop.EventLoopPolicy()})
```

다음과 같이 변환해야 합니다:

```python
anyio.run(main, backend_options={"loop_factory": uvloop.new_event_loop})
```

실제로 팩토리 함수를 호출하지 않도록 주의하세요!

# AnyIO 2에서 AnyIO 3으로 마이그레이션하기

AnyIO 3은 일부 함수와 메서드를 변경했으며, 이로 인해 코드를 약간 조정해야 합니다. 사용 중단된 모든 함수와 메서드는 AnyIO 4에서 제거됩니다.

## 비동기 함수가 동기 함수로 변환됨

AnyIO 3은 두 가지 이유로 이전에 비동기였던 여러 함수와 메서드를 일반 함수와 메서드로 변경했습니다:

1. 타사 라이브러리에서 동기 콜백을 사용하는 사용 사례를 더 잘 지원하기 위해
2. [Trio](https://github.com/python-trio/trio)의 API와 더 잘 일치시키기 위해

다음 함수와 메서드가 변경되었습니다:

- [`current_time()`](api.md#anyio.current_time "anyio.current_time")
- [`current_effective_deadline()`](api.md#anyio.current_effective_deadline "anyio.current_effective_deadline")
- [`CancelScope.cancel()`](api.md#anyio.CancelScope.cancel "anyio.CancelScope.cancel")
- [`CapacityLimiter.acquire_nowait()`](api.md#anyio.CapacityLimiter.acquire_nowait "anyio.CapacityLimiter.acquire_nowait")
- [`CapacityLimiter.acquire_on_behalf_of_nowait()`](api.md#anyio.CapacityLimiter.acquire_on_behalf_of_nowait "anyio.CapacityLimiter.acquire_on_behalf_of_nowait")
- [`Condition.release()`](api.md#anyio.Condition.release "anyio.Condition.release")
- [`Event.set()`](api.md#anyio.Event.set "anyio.Event.set")
- [`get_current_task()`](api.md#anyio.get_current_task "anyio.get_current_task")
- [`get_running_tasks()`](api.md#anyio.get_running_tasks "anyio.get_running_tasks")
- [`Lock.release()`](api.md#anyio.Lock.release "anyio.Lock.release")
- [`MemoryObjectReceiveStream.receive_nowait()`](api.md#anyio.streams.memory.MemoryObjectReceiveStream.receive_nowait "anyio.streams.memory.MemoryObjectReceiveStream.receive_nowait")
- [`MemoryObjectSendStream.send_nowait()`](api.md#anyio.streams.memory.MemoryObjectSendStream.send_nowait "anyio.streams.memory.MemoryObjectSendStream.send_nowait")
- [`open_signal_receiver()`](api.md#anyio.open_signal_receiver "anyio.open_signal_receiver")
- [`Semaphore.release()`](api.md#anyio.Semaphore.release "anyio.Semaphore.release")

AnyIO 3으로 마이그레이션할 때는 이들에 대한 각 호출에서 `await`를 제거하기만 하면 됩니다.

참고

하위 호환성을 위해 [`current_time()`](api.md#anyio.current_time "anyio.current_time"), [`current_effective_deadline()`](api.md#anyio.current_effective_deadline "anyio.current_effective_deadline"), [`get_running_tasks()`](api.md#anyio.get_running_tasks "anyio.get_running_tasks")는 원래 타입(각각 [`float`](../python/builtins/functions.md#float "(in Python v3.15)")와 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)"))의 어웨이터블 버전인 객체를 반환합니다. 이러한 어웨이터블 버전은 원래 타입의 서브클래스이므로 원본처럼 동작해야 하지만, 순수한 원래 타입이 반드시 필요하다면 반환된 값에 적절하게 `maybe_async`나 `float()` / `list()`를 사용할 수 있습니다.

다음 비동기 컨텍스트 매니저는 일반 컨텍스트 매니저로 변경되었습니다:

- [`fail_after()`](api.md#anyio.fail_after "anyio.fail_after")
- [`move_on_after()`](api.md#anyio.move_on_after "anyio.move_on_after")
- `open_cancel_scope()`(이제 `CancelScope()`)

마이그레이션할 때는 `async with`를 일반 `with`로 변경하기만 하면 됩니다.

[`MemoryObjectReceiveStream.receive_nowait()`](api.md#anyio.streams.memory.MemoryObjectReceiveStream.receive_nowait "anyio.streams.memory.MemoryObjectReceiveStream.receive_nowait")를 제외하면, 모두 여전히 이전처럼 사용할 수 있습니다. 그러나 AnyIO 3에서 이런 방식으로 사용하면 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(in Python v3.15)")이 발생합니다.

두 메이저 릴리스 모두와 호환되어야 하는 라이브러리를 작성하고 있다면, AnyIO 2.2에 추가된 호환성 함수인 `maybe_async()`와 `maybe_async_cm()`을 사용해야 합니다. 이를 통해 현재 어떤 메이저 릴리스가 설치되어 있는지에 관계없이 (각각) 함수/메서드와 컨텍스트 매니저를 안전하게 사용할 수 있습니다.

예제 1 – 이벤트 설정하기:

```python
from anyio.abc import Event
from anyio import maybe_async

async def foo(event: Event):
    await maybe_async(event.set())
    ...
```

예제 2 – 취소 스코프 열기:

```python
from anyio import CancelScope, maybe_async_cm

async def foo():
    async with maybe_async_cm(CancelScope()) as scope:
        ...
```

## 태스크 시작하기

`TaskGroup.spawn()` 코루틴 메서드는 (Trio의 nursery에 있는 `start_soon()`을 본뜬) 동기 메서드 [`TaskGroup.start_soon()`](api.md#anyio.abc.TaskGroup.start_soon "anyio.abc.TaskGroup.start_soon")을 위해 사용 중단되었습니다. AnyIO 3으로 완전히 마이그레이션하는 경우, 새 메서드를 호출하도록 전환하기만 하면 됩니다(그리고 `await`를 제거하세요).

코드가 AnyIO 2와 3 모두에서 동작해야 한다면, (AnyIO 4까지) `TaskGroup.spawn()`을 계속 사용하고 사용 중단 경고를 억제할 수 있습니다:

```python
import warnings

async def foo():
    async with create_task_group() as tg:
        with warnings.catch_warnings():
            await tg.spawn(otherfunc)
```

## 블로킹 포털 변경 사항

AnyIO는 이제 [`from_thread.start_blocking_portal()`](api.md#anyio.from_thread.start_blocking_portal "anyio.from_thread.start_blocking_portal")을 컨텍스트 매니저로 사용하도록 **요구합니다**:

```python
from anyio import sleep
from anyio.from_thread import start_blocking_portal

with start_blocking_portal() as portal:
    portal.call(sleep, 1)
```

`TaskGroup.spawn()`과 마찬가지로, `BlockingPortal.spawn_task()` 메서드도 태스크 그룹과 일관되도록 [`start_task_soon()`](api.md#anyio.from_thread.BlockingPortal.start_task_soon "anyio.from_thread.BlockingPortal.start_task_soon")으로 이름이 변경되었습니다.

`create_blocking_portal()` 팩토리 함수도 [`BlockingPortal`](api.md#anyio.from_thread.BlockingPortal "anyio.from_thread.BlockingPortal")을 직접 인스턴스화하는 방식을 위해 사용 중단되었습니다.

상호 호환성이 필요한 코드의 경우, (위와 같이) 사용 중단 경고를 잡으면 동작할 것입니다.

## 동기화 프리미티브

동기화 프리미티브 팩토리(`create_event()` 등)는 클래스를 직접 인스턴스화하는 방식을 위해 사용 중단되었습니다. 따라서 다음과 같은 코드를:

```python
from anyio import create_event

async def main():
    event = create_event()
```

다음과 같이 변환하세요:

```python
from anyio import Event

async def main() -> None:
    event = Event()
```

또는 AnyIO 2와 3 모두에서 동작해야 한다면:

```python
try:
    from anyio import Event
    create_event = Event
except ImportError:
    from anyio import create_event
    from anyio.abc import Event

async def foo() -> Event:
    return create_event()
```

## 스레딩 함수가 이동됨

스레딩 함수는 Trio의 예를 따라 서브모듈로 재구성되었습니다:

- `current_default_worker_thread_limiter` → [`to_thread.current_default_thread_limiter()`](api.md#anyio.to_thread.current_default_thread_limiter "anyio.to_thread.current_default_thread_limiter")(참고: 함수의 이름도 변경되었습니다!)
- `run_sync_in_worker_thread()` → [`to_thread.run_sync()`](api.md#anyio.to_thread.run_sync "anyio.to_thread.run_sync")
- `run_async_from_thread()` → [`from_thread.run()`](api.md#anyio.from_thread.run "anyio.from_thread.run")
- `run_sync_from_thread()` → [`from_thread.run_sync()`](api.md#anyio.from_thread.run_sync "anyio.from_thread.run_sync")

이전 버전은 여전히 남아 있지만 호출하면 사용 중단 경고를 내보냅니다.
