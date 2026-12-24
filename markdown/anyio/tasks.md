<!-- 원문: https://anyio.readthedocs.io/en/stable/tasks.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 태스크 만들고 관리하기

*태스크*는 기다려야 하는 많은 일을 동시에 할 수 있게 해 주는 실행 단위입니다. 태스크는 몇 개든 가질 수 있지만, 비동기 이벤트 루프는 한 번에 그중 하나만 실행할 수 있는 방식으로 동작합니다. 태스크가 어떤 일이 일어날 때까지 잠들어야 하는 `await` 문을 만나면, 이벤트 루프는 다른 태스크를 자유롭게 처리할 수 있습니다. 첫 번째 태스크가 기다리던 일이 완료되면, 이벤트 루프는 가장 먼저 얻는 기회에 해당 태스크의 실행을 재개합니다.

AnyIO의 태스크 처리는 [Trio](https://trio.readthedocs.io/en/latest/reference-core.html#tasks-let-you-do-multiple-things-at-once) 모델을 느슨하게 따릅니다. 태스크는 *태스크 그룹*을 사용하여 만들(*생성할*) 수 있습니다. 태스크 그룹은 컨텍스트 블록을 빠져나온 후 모든 자식 태스크가 어떤 식으로든 끝나도록 보장하는 비동기 컨텍스트 매니저입니다. 자식 태스크나 감싸인 컨텍스트 블록의 코드가 예외를 발생시키면 모든 자식 태스크가 취소됩니다. 그렇지 않으면 컨텍스트 매니저는 계속하기 전에 모든 자식 태스크가 종료될 때까지 기다립니다.

다음은 시연입니다:

```python
from anyio import create_task_group, run, sleep

async def sometask(num: int) -> None:
    print("Task", num, "running")
    await sleep(1)
    print("Task", num, "finished")

async def main() -> None:
    async with create_task_group() as tg:
        for num in range(5):
            tg.start_soon(sometask, num)

    print("All tasks finished!")

run(main)
```

## 태스크 핸들 다루기

[`start_soon()`](api.md#anyio.abc.TaskGroup.start_soon "anyio.abc.TaskGroup.start_soon")과 [`create_task()`](api.md#anyio.abc.TaskGroup.create_task "anyio.abc.TaskGroup.create_task")는 모두 [`TaskHandle`](api.md#anyio.TaskHandle "anyio.TaskHandle")을 반환합니다. 이 핸들은 다음 용도로 사용할 수 있습니다:

1. 태스크 그룹을 빠져나가기 전에 태스크가 끝날 때까지 기다리기
2. 태스크의 반환 값이나 예외 가져오기
3. 태스크 취소하기
4. 태스크의 상태 확인하기

create_task()

```python
from anyio import TaskHandle, create_task_group, run, sleep

async def sometask(num: int) -> str:
    await sleep(1)
    return str(num)

async def main() -> None:
    async with create_task_group() as tg:
        handles = [tg.create_task(sometask(num)) for num in range(5)]
        handles[1].cancel()
        print(await handles[2])

    print(
        "Tasks finished:",
        ", ".join(
            handle.return_value
            for handle in handles
            if handle.status is TaskHandle.Status.FINISHED
        ),
    )
    # Should print:
    #   2
    #   Tasks finished: 0, 2, 3, 4

run(main)
```

start_soon()

```python
from anyio import TaskHandle, create_task_group, run, sleep

async def sometask(num: int) -> str:
    await sleep(1)
    return str(num)

async def main() -> None:
    async with create_task_group() as tg:
        handles = [tg.start_soon(sometask, num) for num in range(5)]
        handles[1].cancel()
        print(await handles[2])

    print(
        "Tasks finished:",
        ", ".join(
            handle.return_value
            for handle in handles
            if handle.status is TaskHandle.Status.FINISHED
        ),
    )
    # Should print:
    #   2
    #   Tasks finished: 0, 2, 3, 4

run(main)
```

버전 4.14.0에서 변경: [`start_soon()`](api.md#anyio.abc.TaskGroup.start_soon "anyio.abc.TaskGroup.start_soon")이 이제 [`TaskHandle`](api.md#anyio.TaskHandle "anyio.TaskHandle")을 반환합니다.

## 태스크 시작하고 초기화하기

때로는 태스크가 성공적으로 초기화될 때까지 기다릴 수 있으면 매우 유용합니다. 예를 들어, 네트워크 서비스를 시작할 때 태스크가 리스너를 시작한 다음 초기화가 완료되었음을 호출자에게 알리게 할 수 있습니다. 이렇게 하면 호출자는 해당 서비스가 실행 중이어야 하는 다른 태스크를 시작할 수 있습니다. 또한 소켓 바인딩이 실패하거나 초기화 중에 다른 문제가 발생하면, 예외가 호출자에게 전파되어 호출자가 이를 잡아 처리할 수 있습니다.

이는 [`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")로 할 수 있습니다:

```python
from anyio import (
    TASK_STATUS_IGNORED,
    connect_tcp,
    create_task_group,
    create_tcp_listener,
    run,
)
from anyio.abc import SocketStream, TaskStatus

async def handler(stream: SocketStream) -> None: ...

async def start_some_service(
    port: int, *, task_status: TaskStatus[None] = TASK_STATUS_IGNORED
) -> None:
    async with await create_tcp_listener(
        local_host="127.0.0.1", local_port=port
    ) as listener:
        task_status.started()
        await listener.serve(handler)

async def main() -> None:
    async with create_task_group() as tg:
        await tg.start(start_some_service, 5000)
        async with await connect_tcp("127.0.0.1", 5000) as stream:
            ...

run(main)
```

[`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")로 호출하는 태스크는 그때까지 블록되므로, 대상 코루틴 함수는 **반드시** `task_status.started()`를 호출해야 합니다. 생성된 태스크가 이를 호출하지 않으면 [`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start") 호출은 `RuntimeError`를 발생시킵니다.

참고

[`start_soon()`](api.md#anyio.abc.TaskGroup.start_soon "anyio.abc.TaskGroup.start_soon")과 달리, [`start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")에는 `await`가 필요합니다.

### `start()`에서 태스크 핸들 얻기

기본적으로 [`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")는 `task_status.started()`에 전달된 값을 반환합니다. 시작된 태스크의 [`TaskHandle`](api.md#anyio.TaskHandle "anyio.TaskHandle")도 필요하다면(예: 태스크를 취소하거나 반환 값을 어웨이트하기 위해) `return_handle=True`를 전달하세요. 이 모드에서 메서드는 [`TaskHandle`](api.md#anyio.TaskHandle "anyio.TaskHandle")을 반환하며, 그 [`start_value`](api.md#anyio.TaskHandle.start_value "anyio.TaskHandle.start_value") 프로퍼티에는 `task_status.started()`에 전달된 값이 들어 있습니다:

```python
from anyio import TASK_STATUS_IGNORED, create_task_group, run, sleep
from anyio.abc import TaskStatus

async def start_some_service(
    port: int, *, task_status: TaskStatus[int] = TASK_STATUS_IGNORED
) -> int:
    task_status.started(port)
    await sleep(10)
    return 42

async def main() -> None:
    async with create_task_group() as tg:
        handle = await tg.start(start_some_service, 5000, return_handle=True)
        print(f"Service started on port {handle.start_value}")
        handle.cancel()
        await handle.wait()

run(main)
```

버전 4.14.0에 추가: [`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")에 `return_handle` 매개변수가 추가되었습니다.

## 태스크 그룹에서 여러 오류 처리하기

태스크 그룹에서 둘 이상의 태스크가 예외를 발생시킬 수 있습니다. 이는 태스크가 예외 핸들러 블록이나 `finally:` 블록에 진입하는 방식으로 취소에 반응하고 거기서 예외를 발생시킬 때 일어날 수 있습니다. 그러면 태스크 그룹 컨텍스트 매니저에서 어떤 예외가 전파되는지에 대한 질문이 생깁니다. 답은 “둘 다”입니다. 실제로는 두 예외 객체를 모두 담고 있는 특별한 예외인 [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(in Python v3.15)")(또는 [`BaseExceptionGroup`](../python/builtins/exceptions.md#BaseExceptionGroup "(in Python v3.15)"))이 발생합니다.

그룹에 중첩될 수 있는 이러한 예외를 잡으려면 특별한 조치가 필요합니다. Python 3.11 이상에서는 `except*` 문법을 사용하여 여러 예외를 잡을 수 있습니다:

```python
from anyio import create_task_group

try:
    async with create_task_group() as tg:
        tg.start_soon(some_task)
        tg.start_soon(another_task)
except* ValueError as excgroup:
    for exc in excgroup.exceptions:
        ...  # handle each ValueError
except* KeyError as excgroup:
    for exc in excgroup.exceptions:
        ...  # handle each KeyError
```

이전 Python 버전과의 호환성이 필요하다면 [exceptiongroup](https://pypi.org/project/exceptiongroup/) 패키지의 `catch()` 함수를 사용할 수 있습니다:

```python
from anyio import create_task_group
from exceptiongroup import catch

def handle_valueerror(excgroup: ExceptionGroup) -> None:
    for exc in excgroup.exceptions:
        ...  # handle each ValueError

def handle_keyerror(excgroup: ExceptionGroup) -> None:
    for exc in excgroup.exceptions:
        ...  # handle each KeyError

with catch({
    ValueError: handle_valueerror,
    KeyError: handle_keyerror
}):
    async with create_task_group() as tg:
        tg.start_soon(some_task)
        tg.start_soon(another_task)
```

핸들러에서 지역 변수를 설정해야 한다면 `nonlocal`로 선언하세요:

```python
async def yourfunc():
    somevariable: str | None = None

    def handle_valueerror(exc):
        nonlocal somevariable
        somevariable = 'whatever'

    with catch({
        ValueError: handle_valueerror,
        KeyError: handle_keyerror
    }):
        async with create_task_group() as tg:
            tg.start_soon(some_task)
            tg.start_soon(another_task)

    print(f"{somevariable=}")
```

## 컨텍스트 전파

새 태스크가 생성될 때마다 [context](https://docs.python.org/3/library/contextvars.html)가 새 태스크로 복사됩니다. 새로 생성된 태스크로 *어떤* 컨텍스트가 복사되는지 유의하는 것이 중요합니다. 복사되는 것은 태스크 그룹의 호스트 태스크의 컨텍스트가 아니라 [`TaskGroup.start()`](api.md#anyio.abc.TaskGroup.start "anyio.abc.TaskGroup.start")나 [`TaskGroup.start_soon()`](api.md#anyio.abc.TaskGroup.start_soon "anyio.abc.TaskGroup.start_soon")을 호출하는 태스크의 컨텍스트입니다.

태스크를 특정 컨텍스트에서 실행해야 한다면, `context` 키워드 인자를 통해 [`TaskGroup.create_task()`](api.md#anyio.abc.TaskGroup.create_task "anyio.abc.TaskGroup.create_task")에 [`Context`](../python/library/contextvars.md#contextvars.Context "(in Python v3.15)") 객체를 전달할 수 있습니다. 제공되면 태스크는 호출자 컨텍스트의 사본을 상속하는 대신 주어진 컨텍스트에서 실행됩니다.

## Asyncio 관련 참고 사항

### asyncio.TaskGroup과의 차이점

Python 3.11에 추가된 [`asyncio.TaskGroup`](../python/library/asyncio-task.md#asyncio.TaskGroup "(in Python v3.15)") 클래스는 AnyIO [`TaskGroup`](api.md#anyio.abc.TaskGroup "anyio.abc.TaskGroup") 클래스와 설계가 매우 비슷합니다. 그러나 asyncio 쪽은 의미론에 몇 가지 중요한 차이가 있습니다:

- 태스크 그룹 자체는 팩토리 함수를 사용하지 않고 직접 인스턴스화합니다
- 태스크는 [`create_task()`](../python/library/asyncio-task.md#asyncio.TaskGroup.create_task "(in Python v3.15)")를 통해서만 생성되며, `start()`나 `start_soon()` 메서드는 없습니다
- [`create_task()`](../python/library/asyncio-task.md#asyncio.TaskGroup.create_task "(in Python v3.15)") 메서드는 [`asyncio.Task`](../python/library/asyncio-task.md#asyncio.Task "(in Python v3.15)")를 반환하지만, AnyIO의 [`create_task()`](api.md#anyio.abc.TaskGroup.create_task "anyio.abc.TaskGroup.create_task")는 [`TaskHandle`](api.md#anyio.TaskHandle "anyio.TaskHandle")을 반환합니다
- [`create_task()`](../python/library/asyncio-task.md#asyncio.TaskGroup.create_task "(in Python v3.15)")로 생성된 태스크가 코루틴이 실행되기 시작하기 전에 취소되면, 취소 예외를 처리할 기회를 얻지 못합니다
- [`asyncio.TaskGroup`](../python/library/asyncio-task.md#asyncio.TaskGroup "(in Python v3.15)")은 태스크 중 하나의 예외가 태스크 그룹의 종료를 트리거한 후에는 새 태스크를 시작하는 것을 허용하지 않습니다
- [`asyncio.TaskGroup`](../python/library/asyncio-task.md#asyncio.TaskGroup "(in Python v3.15)")에서 생성된 태스크는 다른 취소 의미론을 사용합니다([asyncio 취소 의미론](cancellation.md#asyncio-cancellation)에 대한 참고 사항 참조)

### 호출 그래프 인트로스펙션 지원

버전 4.12.0에 추가.

Python 3.14는 asyncio에서 [call graph introspection](https://docs.python.org/3.14/library/asyncio-graph.html) 지원을 추가했습니다. 이를 통해 다양한 도구가 특정 Future를 기다리고 있는 Task나 Future의 트리를 표시할 수 있습니다. AnyIO는 asyncio 자체의 태스크 그룹 클래스처럼 태스크의 “대기자”를 적절하게 추가하고 제거하여 자체 태스크 그룹에서 이 메커니즘을 지원합니다. 다음은 간단한 시연입니다:

```python
import asyncio

from anyio import create_task_group

async def foo(level: int = 0) -> None:
    if level == 3:
        asyncio.print_call_graph(asyncio.current_task())
        return

    async with create_task_group() as tg:
        tg.start_soon(foo, level + 1, name=f"Nesting level {level + 1}")

asyncio.run(foo())
```

결과로 다음과 같은 출력이 나옵니다:

```python
* Task(name='Nesting level 3', id=0x7f94f01c43f0)
  + Call stack:
  |   File '/usr/lib64/python3.14/asyncio/graph.py', line 276, in print_call_graph()
  |   File '/tmp/foo.py', line 8, in async foo()
  + Awaited by:
    * Task(name='Nesting level 2', id=0x7f94f03334e0)
      + Call stack:
      |   File '/tmp/venv/lib64/python3.14/site-packages/anyio/_backends/_asyncio.py', line 755, in async TaskGroup.__aexit__()
      |   File '/tmp/foo.py', line 11, in async foo()
      + Awaited by:
        * Task(name='Nesting level 1', id=0x7f94f03172f0)
          + Call stack:
          |   File '/tmp/venv/lib64/python3.14/site-packages/anyio/_backends/_asyncio.py', line 755, in async TaskGroup.__aexit__()
          |   File '/tmp/foo.py', line 11, in async foo()
          + Awaited by:
            * Task(name='Task-1', id=0x7f94f0316f30)
              + Call stack:
              |   File '/tmp/venv/lib64/python3.14/site-packages/anyio/_backends/_asyncio.py', line 755, in async TaskGroup.__aexit__()
              |   File '/tmp/foo.py', line 11, in async foo()
```
