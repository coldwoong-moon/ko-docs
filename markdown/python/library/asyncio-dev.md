<!-- 원문: https://docs.python.org/3.15/library/asyncio-dev.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# asyncio로 개발하기

비동기 프로그래밍은 고전적인 “순차적” 프로그래밍과 다릅니다.

이 페이지는 흔한 실수와 함정을 나열하고, 이를 피하는 방법을 설명합니다.

## 디버그 모드

기본적으로 asyncio는 프로덕션 모드로 실행됩니다. 개발을 쉽게 하려고 asyncio에는 *디버그 모드*를 제공합니다.

여러 가지 방법으로 asyncio 디버그 모드를 활성화할 수 있습니다:

- [`PYTHONASYNCIODEBUG`](../using/cmdline.md#envvar-PYTHONASYNCIODEBUG) 환경 변수를 `1`로 설정.
- [파이썬 개발 모드](devmode.md#devmode) 사용.
- `debug=True`를 [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run")로 전달.
- [`loop.set_debug()`](asyncio-eventloop.md#asyncio.loop.set_debug "asyncio.loop.set_debug")를 호출.

디버그 모드를 활성화하는 것 외에도, 다음을 고려하십시오:

- [asyncio 로거](#asyncio-logger)의 로그 수준을 [`logging.DEBUG`](logging.md#logging.DEBUG "logging.DEBUG")로 설정, 예를 들어 응용 프로그램 시작 시 다음 코드 조각을 실행할 수 있습니다:

  ```python
  logging.basicConfig(level=logging.DEBUG)
  ```
- [`ResourceWarning`](../builtins/exceptions.md#ResourceWarning "ResourceWarning") 경고를 표시하도록 [`warnings`](warnings.md#module-warnings "warnings: Issue warning messages and control their disposition.") 모듈을 구성. 이렇게 하는 한 가지 방법은 [`-W`](../using/cmdline.md#cmdoption-W) `default` 명령 줄 옵션을 사용하는 것입니다.

디버그 모드가 활성화되면:

- 많은 스레드 안전하지 않은 asyncio API([`loop.call_soon()`](asyncio-eventloop.md#asyncio.loop.call_soon "asyncio.loop.call_soon")과 [`loop.call_at()`](asyncio-eventloop.md#asyncio.loop.call_at "asyncio.loop.call_at") 메서드와 같은)가 잘못된 스레드에서 호출될 때 예외를 발생시킵니다.
- I/O 선택기의 실행 시간은 I/O 연산 수행에 너무 오래 걸리면 로그 됩니다.
- 100 밀리 초 보다 오래 걸리는 콜백이 로그 됩니다. [`loop.slow_callback_duration`](asyncio-eventloop.md#asyncio.loop.slow_callback_duration "asyncio.loop.slow_callback_duration") 어트리뷰트는 “느린” 것으로 간주할 최소 실행 시간(초)을 설정하는 데 사용될 수 있습니다.

## 동시성과 다중 스레드

이벤트 루프는 스레드(일반적으로 주 스레드)에서 실행되며 그 스레드에서 모든 콜백과 태스크를 실행합니다. 태스크가 이벤트 루프에서 실행되는 동안, 다른 태스크는 같은 스레드에서 실행될 수 없습니다. 태스크가 `await` 표현식을 실행하면, 실행 중인 태스크가 일시 중지되고 이벤트 루프는 다음 태스크를 실행합니다.

다른 OS 스레드에서 [콜백](../glossary.md#term-callback)을 예약하려면, [`loop.call_soon_threadsafe()`](asyncio-eventloop.md#asyncio.loop.call_soon_threadsafe "asyncio.loop.call_soon_threadsafe") 메서드를 사용해야 합니다. 예:

```python
loop.call_soon_threadsafe(callback, *args)
```

거의 모든 asyncio 객체는 스레드 안전하지 않습니다. 태스크나 콜백 외부에서 작동하는 코드가 없으면 일반적으로 문제가 되지 않습니다. 그러한 코드가 저수준 asyncio API를 호출해야 하면, [`loop.call_soon_threadsafe()`](asyncio-eventloop.md#asyncio.loop.call_soon_threadsafe "asyncio.loop.call_soon_threadsafe") 메서드를 사용해야 합니다, 예를 들어:

```python
loop.call_soon_threadsafe(fut.cancel)
```

다른 OS 스레드에서 코루틴 객체를 예약하려면, [`run_coroutine_threadsafe()`](asyncio-task.md#asyncio.run_coroutine_threadsafe "asyncio.run_coroutine_threadsafe") 함수를 사용해야 합니다. 결과에 액세스할 수 있도록 [`concurrent.futures.Future`](concurrent.futures.md#concurrent.futures.Future "concurrent.futures.Future")를 반환합니다:

```python
async def coro_func():
     return await asyncio.sleep(1, 42)

# 나중에 다른 OS 스레드에서:

future = asyncio.run_coroutine_threadsafe(coro_func(), loop)
# 결과를 기다립니다:
result = future.result()
```

시그널을 처리하려면, 이벤트 루프를 메인 스레드에서 실행해야 합니다.

[`loop.run_in_executor()`](asyncio-eventloop.md#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor") 메서드를 [`concurrent.futures.ThreadPoolExecutor`](concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor") 또는 [`InterpreterPoolExecutor`](concurrent.futures.md#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor")와 함께 사용하면, 이벤트 루프가 실행되는 OS 스레드를 블록하지 않고 다른 OS 스레드에서 블로킹 코드를 실행할 수 있습니다.

현재 다른 프로세스(가령 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.")으로 시작된 프로세스)에서 직접 코루틴이나 콜백을 예약할 방법은 없습니다. [이벤트 루프 메서드](asyncio-eventloop.md#asyncio-event-loop-methods) 섹션은 이벤트 루프를 블록하지 않고 파이프를 읽고 파일 기술자를 감시할 수 있는 API를 나열합니다. 또한 asyncio의 [서브 프로세스](asyncio-subprocess.md#asyncio-subprocess) API는 프로세스를 시작하고 이벤트 루프에서 프로세스와 통신하는 방법을 제공합니다. 마지막으로, 앞서 언급한 [`loop.run_in_executor()`](asyncio-eventloop.md#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor") 메서드를 [`concurrent.futures.ProcessPoolExecutor`](concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")와 함께 사용하여 다른 프로세스에서 코드를 실행할 수도 있습니다.

## 블로킹 코드 실행하기

블로킹 (CPU 병목) 코드는 직접 호출하면 안 됩니다. 예를 들어, 함수가 CPU 집약적인 계산을 1초 동안 수행하면, 모든 동시 asyncio 태스크와 IO 연산이 1초 지연됩니다.

이벤트 루프가 있는 OS 스레드를 블록하는 것을 피하기 위해, 실행기를 사용하여 다른 스레드(다른 인터프리터를 포함하여)나 다른 프로세스에서 태스크를 실행할 수 있습니다. 자세한 내용은 [`loop.run_in_executor()`](asyncio-eventloop.md#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor") 메서드를 참조하세요.

## 로깅

asyncio는 [`logging`](logging.md#module-logging "logging: Flexible event logging system for applications.") 모듈을 사용하고, 모든 로깅은 `"asyncio"` 로거를 통해 수행됩니다.

기본 로그 수준은 [`logging.INFO`](logging.md#logging.INFO "logging.INFO")며, 쉽게 조정할 수 있습니다:

```python
logging.getLogger("asyncio").setLevel(logging.WARNING)
```

네트워크 로깅은 이벤트 루프를 블록할 수 있습니다. 로그를 처리하는 데 별도의 스레드를 사용하거나 비 블로킹 IO를 사용하는 것이 좋습니다. 예를 들어, [블록 하는 처리기 다루기](../howto/logging-cookbook.md#blocking-handlers)를 참조하세요.

## await 하지 않은 코루틴 감지

코루틴 함수가 호출되었지만 기다리지 않을 때(예를 들어, `await coro()` 대신 `coro()`)나 코루틴이 [`asyncio.create_task()`](asyncio-task.md#asyncio.create_task "asyncio.create_task")로 예약되지 않으면 asyncio가 [`RuntimeWarning`](../builtins/exceptions.md#RuntimeWarning "RuntimeWarning")을 방출합니다:

```python
import asyncio

async def test():
    print("never scheduled")

async def main():
    test()

asyncio.run(main())
```

출력:

```python
test.py:7: RuntimeWarning: coroutine 'test' was never awaited
  test()
```

디버그 모드에서의 출력:

```python
test.py:7: RuntimeWarning: coroutine 'test' was never awaited
Coroutine created at (most recent call last)
  File "../t.py", line 9, in <module>
    asyncio.run(main(), debug=True)

  < .. >

  File "../t.py", line 7, in main
    test()
  test()
```

일반적인 수정법은 코루틴을 await 하거나 [`asyncio.create_task()`](asyncio-task.md#asyncio.create_task "asyncio.create_task") 함수를 호출하는 것입니다:

```python
async def main():
    await test()
```

## 전달되지 않은 예외 감지

[`Future.set_exception()`](asyncio-future.md#asyncio.Future.set_exception "asyncio.Future.set_exception")가 호출되었지만, Future 객체가 await 되지 않으면, 예외는 절대로 사용자 코드로 전파되지 않습니다. 이럴 때, Future 객체가 가비지 수집될 때 asyncio가 로그 메시지를 출력합니다.

처리되지 않은 예외의 예:

```python
import asyncio

async def bug():
    raise Exception("not consumed")

async def main():
    asyncio.create_task(bug())

asyncio.run(main())
```

출력:

```python
Task exception was never retrieved
future: <Task finished coro=<bug() done, defined at test.py:3>
  exception=Exception('not consumed')>

Traceback (most recent call last):
  File "test.py", line 4, in bug
    raise Exception("not consumed")
Exception: not consumed
```

태스크가 만들어진 곳의 트레이스백을 얻으려면 [디버그 모드를 활성화하세요](#asyncio-debug-mode):

```python
asyncio.run(main(), debug=True)
```

디버그 모드에서의 출력:

```python
Task exception was never retrieved
future: <Task finished coro=<bug() done, defined at test.py:3>
    exception=Exception('not consumed') created at asyncio/tasks.py:321>

source_traceback: Object created at (most recent call last):
  File "../t.py", line 9, in <module>
    asyncio.run(main(), debug=True)

< .. >

Traceback (most recent call last):
  File "../t.py", line 4, in bug
    raise Exception("not consumed")
Exception: not consumed
```

## 비동기 제너레이터 모범 사례

올바르고 효율적인 asyncio 코드를 작성하려면 몇 가지 함정을 알고 있어야 합니다. 이 절에서는 디버깅 시간을 크게 줄여 줄 수 있는 필수 모범 사례를 간략히 설명합니다.

### 비동기 제너레이터를 명시적으로 닫기

[비동기 제너레이터](../glossary.md#term-asynchronous-generator-iterator)를 수동으로 닫는 것이 좋습니다. 예를 들어 `async for` 루프의 본문에서 예외가 발생하여 제너레이터가 일찍 종료되면, 비동기 정리 코드가 예상치 못한 컨텍스트에서 실행될 수 있습니다. 이는 제너레이터가 의존하는 태스크가 완료된 후에 발생하거나, 비동기 제너레이터의 가비지 수집 훅이 호출되는 이벤트 루프 종료 중에 발생할 수 있습니다.

이를 피하려면, 제너레이터의 [`aclose()`](../builtins/stdtypes.md#agen.aclose "agen.aclose") 메서드를 호출하여 명시적으로 닫거나, [`contextlib.aclosing()`](contextlib.md#contextlib.aclosing "contextlib.aclosing") 컨텍스트 관리자를 사용하세요:

```python
import asyncio
import contextlib

async def gen():
  yield 1
  yield 2

async def func():
  async with contextlib.aclosing(gen()) as g:
    async for x in g:
      break  # Don't iterate until the end

asyncio.run(func())
```

위에서 언급했듯이, 이러한 비동기 제너레이터의 정리 코드는 지연됩니다. 다음 예제는 비동기 제너레이터의 파이널라이즈가 예상치 못한 순서로 일어날 수 있음을 보여줍니다:

```python
import asyncio
work_done = False

async def cursor():
    try:
        yield 1
    finally:
        assert work_done

async def rows():
    global work_done
    try:
        yield 2
    finally:
        await asyncio.sleep(0.1) # imitate some async work
        work_done = True

async def main():
    async for c in cursor():
        async for r in rows():
            break
        break

asyncio.run(main())
```

이 예제에서는 다음과 같은 출력을 얻습니다:

```python
unhandled exception during asyncio.run() shutdown
task: <Task finished name='Task-3' coro=<<async_generator_athrow without __name__>()> exception=AssertionError()>
Traceback (most recent call last):
  File "example.py", line 6, in cursor
    yield 1
asyncio.exceptions.CancelledError

During handling of the above exception, another exception occurred:

Traceback (most recent call last):
  File "example.py", line 8, in cursor
    assert work_done
           ^^^^^^^^^
AssertionError
```

`cursor()` 비동기 제너레이터가 `rows` 제너레이터보다 먼저 파이널라이즈되었습니다. 예상치 못한 동작입니다.

이 예제는 `cursor`와 `rows` 비동기 제너레이터를 명시적으로 닫아서 고칠 수 있습니다:

```python
async def main():
    async with contextlib.aclosing(cursor()) as cursor_gen:
        async for c in cursor_gen:
            async with contextlib.aclosing(rows()) as rows_gen:
                async for r in rows_gen:
                    break
            break
```

### 이벤트 루프가 실행 중일 때만 비동기 제너레이터 만들기

이벤트 루프가 만들어진 후에만 [비동기 제너레이터](../glossary.md#term-asynchronous-generator-iterator)를 만드는 것이 좋습니다.

비동기 제너레이터가 확실하게 닫히도록, 이벤트 루프는 [`sys.set_asyncgen_hooks()`](sys.md#sys.set_asyncgen_hooks "sys.set_asyncgen_hooks") 함수를 사용하여 콜백 함수를 등록합니다. 이 콜백들은 실행 중인 비동기 제너레이터의 목록을 갱신하여 일관된 상태로 유지합니다.

[`loop.shutdown_asyncgens()`](asyncio-eventloop.md#asyncio.loop.shutdown_asyncgens "asyncio.loop.shutdown_asyncgens") 함수가 호출되면, 실행 중인 제너레이터들이 우아하게 중지되고 목록이 비워집니다.

비동기 제너레이터는 첫 번째 이터레이션 중에 해당하는 시스템 훅을 호출합니다. 동시에, 제너레이터는 훅이 호출되었음을 기록하고 다시 호출하지 않습니다.

따라서, 이벤트 루프가 만들어지기 전에 이터레이션이 시작되면, 제너레이터가 훅을 호출하려고 시도한 후에 훅이 설정되므로 이벤트 루프는 그 제너레이터를 활성 제너레이터 목록에 추가할 수 없습니다. 결과적으로, 이벤트 루프는 필요할 때 제너레이터를 종료할 수 없습니다.

다음 예제를 고려해 보세요:

```python
import asyncio

async def agenfn():
    try:
        yield 10
    finally:
        await asyncio.sleep(0)

with asyncio.Runner() as runner:
    agen = agenfn()
    print(runner.run(anext(agen)))
    del agen
```

출력:

```python
10
Exception ignored while closing generator <async_generator object agenfn at 0x000002F71CD10D70>:
Traceback (most recent call last):
  File "example.py", line 13, in <module>
    del agen
        ^^^^
RuntimeError: async generator ignored GeneratorExit
```

이 예제는 다음과 같이 고칠 수 있습니다:

```python
import asyncio

async def agenfn():
    try:
        yield 10
    finally:
        await asyncio.sleep(0)

async def main():
    agen = agenfn()
    print(await anext(agen))
    del agen

asyncio.run(main())
```

### 같은 제너레이터를 동시에 이터레이트하고 닫는 것을 피하기

다른 [`__anext__()`](../builtins/stdtypes.md#agen.__anext__ "agen.__anext__") / [`athrow()`](../builtins/stdtypes.md#agen.athrow "agen.athrow") / [`aclose()`](../builtins/stdtypes.md#agen.aclose "agen.aclose") 호출이 진행 중일 때 비동기 제너레이터에 재진입할 수 있습니다. 이는 비동기 제너레이터의 상태가 일관되지 않게 만들고 에러를 일으킬 수 있습니다.

다음 예제를 고려해 봅시다:

```python
import asyncio

async def consumer():
    for idx in range(100):
        await asyncio.sleep(0)
        message = yield idx
        print('received', message)

async def amain():
    agenerator = consumer()
    await agenerator.asend(None)

    fa = asyncio.create_task(agenerator.asend('A'))
    fb = asyncio.create_task(agenerator.asend('B'))
    await fa
    await fb

asyncio.run(amain())
```

출력:

```python
received A
Traceback (most recent call last):
  File "test.py", line 38, in <module>
    asyncio.run(amain())
    ~~~~~~~~~~~^^^^^^^^^
  File "Lib/asyncio/runners.py", line 204, in run
    return runner.run(main)
           ~~~~~~~~~~^^^^^^
  File "Lib/asyncio/runners.py", line 127, in run
    return self._loop.run_until_complete(task)
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^
  File "Lib/asyncio/base_events.py", line 719, in run_until_complete
    return future.result()
           ~~~~~~~~~~~~~^^
  File "test.py", line 36, in amain
    await fb
RuntimeError: anext(): asynchronous generator is already running
```

따라서, 병렬 태스크에서나 여러 이벤트 루프에 걸쳐 비동기 제너레이터를 사용하는 것을 피하는 것이 좋습니다.
