<!-- 원문: https://docs.python.org/3.15/library/asyncio-task.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 코루틴과 태스크

이 절에서는 코루틴과 태스크로 작업하기 위한 고급 asyncio API에 관해 설명합니다.

- [코루틴](#coroutines)
- [어웨이터블](#awaitables)
- [태스크 만들기](#creating-tasks)
- [태스크 취소](#task-cancellation)
- [태스크 그룹](#task-groups)
- [잠자기](#sleeping)
- [동시에 태스크 실행하기](#running-tasks-concurrently)
- [즉시 태스크 팩토리](#eager-task-factory)
- [취소로부터 보호하기](#shielding-from-cancellation)
- [시간제한](#timeouts)
- [대기 프리미티브](#waiting-primitives)
- [스레드에서 실행하기](#running-in-threads)
- [다른 스레드에서 예약하기](#scheduling-from-other-threads)
- [인트로스펙션](#introspection)
- [Task 객체](#task-object)

## [코루틴](#id3)

**소스 코드:** [Lib/asyncio/coroutines.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/coroutines.py)

---

async/await 문법으로 선언된 [코루틴](../glossary.md#term-coroutine)은 asyncio 응용 프로그램을 작성하는 기본 방법입니다. 예를 들어, 다음 코드 조각은 “hello”를 인쇄하고, 1초 동안 기다린 다음, “world”를 인쇄합니다:

```python
>>> import asyncio

>>> async def main():
...     print('hello')
...     await asyncio.sleep(1)
...     print('world')

>>> asyncio.run(main())
hello
world
```

단지 코루틴을 호출하는 것으로 실행되도록 예약하는 것은 아닙니다:

```python
>>> main()
<coroutine object main at 0x1053bb7c8>
```

코루틴을 실제로 실행하기 위해, asyncio가 다음과 같은 메커니즘을 제공합니다:

- 최상위 진입점 “main()” 함수를 실행하는 [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run") 함수 (위의 예를 보세요.)
- 코루틴을 기다리기. 다음 코드 조각은 1초를 기다린 후 “hello”를 인쇄한 다음 *또* 2초를 기다린 후 “world”를 인쇄합니다:

  ```python
  import asyncio
  import time

  async def say_after(delay, what):
      await asyncio.sleep(delay)
      print(what)

  async def main():
      print(f"started at {time.strftime('%X')}")

      await say_after(1, 'hello')
      await say_after(2, 'world')

      print(f"finished at {time.strftime('%X')}")

  asyncio.run(main())
  ```

  예상 출력:

  ```python
  started at 17:13:52
  hello
  world
  finished at 17:13:55
  ```
- 코루틴을 asyncio [`태스크`](#asyncio.Task "asyncio.Task")로 동시에 실행하는 [`asyncio.create_task()`](#asyncio.create_task "asyncio.create_task") 함수.

  위의 예를 수정해서 두 개의 `say_after` 코루틴을 *동시에* 실행해 봅시다:

  ```python
  async def main():
      task1 = asyncio.create_task(
          say_after(1, 'hello'))

      task2 = asyncio.create_task(
          say_after(2, 'world'))

      print(f"started at {time.strftime('%X')}")

      # 두 태스크가 모두 완료할 때까지 기다립니다 (2초 정도
      # 걸려야 합니다.)
      await task1
      await task2

      print(f"finished at {time.strftime('%X')}")
  ```

  예상 출력은 이제 코드 조각이 이전보다 1초 빠르게 실행되었음을 보여줍니다:

  ```python
  started at 17:14:32
  hello
  world
  finished at 17:14:34
  ```
- [`asyncio.TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup") 클래스는 [`create_task()`](#asyncio.create_task "asyncio.create_task")에 대한 더 현대적인 대안을 제공합니다. 이 API를 사용하면, 마지막 예제는 다음과 같이 됩니다:

  ```python
  async def main():
      async with asyncio.TaskGroup() as tg:
          task1 = tg.create_task(
              say_after(1, 'hello'))

          task2 = tg.create_task(
              say_after(2, 'world'))

          print(f"started at {time.strftime('%X')}")

      # 컨텍스트 매니저를 빠져나갈 때 어웨이트는 묵시적입니다.

      print(f"finished at {time.strftime('%X')}")
  ```

  시간과 출력은 이전 버전과 같아야 합니다.

  버전 3.11에 추가: [`asyncio.TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup").

## [어웨이터블](#id4)

우리는 객체가 [`await`](../reference/expressions.md#await) 표현식에서 사용될 수 있을 때 **어웨이터블** 객체라고 말합니다. 많은 asyncio API는 어웨이터블을 받아들이도록 설계되었습니다.

*어웨이터블* 객체에는 세 가지 주요 유형이 있습니다: **코루틴**, **태스크** 및 **퓨처**.

코루틴

파이썬 코루틴은 *어웨이터블*이므로 다른 코루틴에서 기다릴 수 있습니다:

```python
import asyncio

async def nested():
    return 42

async def main():
    # 단지 "nested()" 를 호출하면 아무 일도 일어나지 않습니다.
    # 코루틴 객체가 생성되었지만 기다리지 않았습니다.
    # 따라서 *전혀 실행되지 않습니다*.
    nested()  # will raise a "RuntimeWarning".

    # 이제 다른 식으로 해봅시다, 기다립니다:
    print(await nested())  # "42" 를 인쇄합니다.

asyncio.run(main())
```

중요

이 설명서에서 “코루틴” 이라는 용어는 두 가지 밀접한 관련 개념에 사용될 수 있습니다:

- *코루틴 함수*: [`async def`](../reference/compound_stmts.md#async-def) 함수;
- *코루틴 객체*: *코루틴 함수*를 호출하여 반환된 객체.

태스크

*태스크*는 코루틴을 *동시에* 예약하는 데 사용됩니다.

코루틴이 [`asyncio.create_task()`](#asyncio.create_task "asyncio.create_task")와 같은 함수를 사용하여 *태스크*로 싸일 때 코루틴은 곧 실행되도록 자동으로 예약됩니다:

```python
import asyncio

async def nested():
    return 42

async def main():
    # nested()가 곧 "main()" 과 동시에 실행되도록
    # 예약합니다.
    task = asyncio.create_task(nested())

    # "task" 는 이제 "nested()" 를 취소하는 데 사용하거나,
    # 단순히 완료할 때까지 기다릴 수 있습니다:
    await task

asyncio.run(main())
```

퓨처

[`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")는 비동기 연산의 **최종 결과**를 나타내는 특별한 **저수준** 어웨이터블 객체입니다.

Future 객체를 *기다릴* 때, 그것은 코루틴이 Future가 다른 곳에서 해결될 때까지 기다릴 것을 뜻합니다.

콜백 기반 코드를 async/await와 함께 사용하려면 asyncio의 Future 객체가 필요합니다.

일반적으로 응용 프로그램 수준 코드에서 Future 객체를 만들 **필요는 없습니다**.

때때로 라이브러리와 일부 asyncio API에 의해 노출되는 Future 객체를 기다릴 수 있습니다:

```python
async def main():
    await function_that_returns_a_future_object()

    # 이것도 유효합니다:
    await asyncio.gather(
        function_that_returns_a_future_object(),
        some_python_coroutine()
    )
```

Future 객체를 반환하는 저수준 함수의 좋은 예는 [`loop.run_in_executor()`](asyncio-eventloop.md#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor")입니다.

## [태스크 만들기](#id5)

**소스 코드:** [Lib/asyncio/tasks.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/tasks.py)

---

**asyncio.create_task(*coro*, *, *name=None*, *context=None*, *eager_start=None*, *kwargs*)**
  *coro* [코루틴](#coroutine)을 [`Task`](#asyncio.Task "asyncio.Task")로 감싸고 실행을 예약합니다. Task 객체를 반환합니다.

  전체 함수 서명은 [`Task`](#asyncio.Task "asyncio.Task") 생성자(또는 팩토리)의 서명과 거의 같습니다 - 이 함수에 대한 모든 키워드 인자는 그 인터페이스로 전달됩니다.

  선택적 키워드 전용 *context* 인자를 사용하면 *coro*가 실행될 사용자 정의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")를 지정할 수 있습니다. *context*가 제공되지 않으면 현재 컨텍스트의 복사본이 만들어집니다.

  선택적 키워드 전용 *eager_start* 인자를 사용하면 태스크를 create_task 호출 중에 즉시(eagerly) 실행할지, 아니면 나중에 예약할지 지정할 수 있습니다. *eager_start*를 전달하지 않으면 [`loop.set_task_factory()`](asyncio-eventloop.md#asyncio.loop.set_task_factory "asyncio.loop.set_task_factory")로 설정한 모드가 사용됩니다.

  [`get_running_loop()`](asyncio-eventloop.md#asyncio.get_running_loop "asyncio.get_running_loop")에 의해 반환된 루프에서 태스크가 실행되고, 현재 스레드에 실행 중인 루프가 없으면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다.

  참고

  [`asyncio.TaskGroup.create_task()`](#asyncio.TaskGroup.create_task "asyncio.TaskGroup.create_task")는 구조적 동시성을 활용하는 새로운 대안입니다; 강력한 안전 보장과 함께 관련된 태스크 그룹을 기다릴 수 있습니다.

  중요

  실행 중에 태스크가 사라지는 것을 피하려면 이 함수의 결과에 대한 참조를 저장하세요. 이벤트 루프는 태스크에 대한 약한 참조만 유지합니다. 다른 곳에서 참조되지 않는 태스크는 완료되기 전이라도 언제든지 가비지 수집될 수 있습니다. 신뢰할 수 있는 “실행 후 망각(fire-and-forget)” 배경 태스크를 원하면, 컬렉션에 모으세요:

  ```python
  background_tasks = set()

  for i in range(10):
      task = asyncio.create_task(some_coro(param=i))

      # 태스크를 집합에 추가합니다. 이는 강한 참조를 만듭니다.
      background_tasks.add(task)

      # 완료된 태스크에 대한 참조를 영원히 유지하지 않도록 하려면,
      # 각 태스크가 완료 후에 집합에서 자신의 참조를 제거하도록
      # 하십시오:
      task.add_done_callback(background_tasks.discard)
  ```

  이 접근 방식은 태스크를 절대 await 하지 않으므로, 태스크가 실패하면 예외가 결코 회수되지 않고, 태스크가 가비지 수집될 때 asyncio는 “Task exception was never retrieved” 메시지를 로그 합니다. 이를 피하려면, 각 태스크에 대한 강한 참조를 유지하고, 태스크를 await 하며, 예외를 전파하는 [`asyncio.TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup")을 사용하세요:

  ```python
  async with asyncio.TaskGroup() as tg:
      for i in range(10):
          tg.create_task(some_coro(param=i))
  ```

  버전 3.7에 추가.

  버전 3.8에서 변경: *name* 매개 변수가 추가되었습니다.

  버전 3.11에서 변경: *context* 매개 변수가 추가되었습니다.

  버전 3.14에서 변경: 모든 *kwargs*를 전달하는 방식으로 *eager_start* 매개변수가 추가되었습니다.

## [태스크 취소](#id6)

태스크는 쉽고 안전하게 취소할 수 있습니다. 태스크가 취소되면, 다음 기회에 태스크에서 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")가 발생합니다.

코루틴은 정리 로직을 견고하게 수행하기 위해 `try/finally` 블록을 사용하는 것이 좋습니다. [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 명시적으로 잡는 경우, 일반적으로 정리가 완료되면 전파해야 합니다. `asyncio.CancelledError`는 [`BaseException`](../builtins/exceptions.md#BaseException "BaseException")을 직접 서브 클래싱하므로 대부분의 코드는 이를 인식할 필요가 없습니다.

[`asyncio.TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup")과 [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout")처럼 구조적 동시성을 가능하게 하는 asyncio 구성 요소는 내부적으로 취소를 사용하여 구현되었으며, 코루틴이 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 삼키면 오작동할 수 있습니다. 마찬가지로, 사용자 코드는 일반적으로 [`uncancel`](#asyncio.Task.uncancel "asyncio.Task.uncancel")을 호출하지 않아야 합니다. 하지만, `asyncio.CancelledError`를 억제하는 것이 정말로 필요한 경우에는, 취소 상태를 완전히 제거하기 위해 `uncancel()`도 호출해야 합니다.

## [태스크 그룹](#id7)

태스크 그룹은 태스크 생성 API와 그룹의 모든 태스크가 완료될 때까지 기다리는 편리하고 신뢰할 수 있는 방법을 결합합니다.

**class asyncio.TaskGroup**
  태스크 그룹을 담는 [비동기 컨텍스트 관리자](../reference/datamodel.md#async-context-managers). [`create_task()`](#asyncio.create_task "asyncio.create_task")를 사용하여 그룹에 태스크를 추가할 수 있습니다. 컨텍스트 관리자가 종료될 때 모든 태스크를 await 합니다.

  버전 3.11에 추가.

  **create_task(*coro*, *, *name=None*, *context=None*, *eager_start=None*, *kwargs*)**
    이 태스크 그룹에 태스크를 만듭니다. 서명은 [`asyncio.create_task()`](#asyncio.create_task "asyncio.create_task")의 서명과 일치합니다. 태스크 그룹이 비활성 상태이면(예를 들어 아직 진입하지 않았거나, 이미 완료되었거나, 종료하는 중이면), 주어진 `coro`를 닫고 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다.

    버전 3.13에서 변경: 태스크 그룹이 활성 상태가 아니면 주어진 코루틴을 닫습니다.

    버전 3.14에서 변경: 모든 *kwargs*를 [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task")에 전달합니다

  **cancel()**
    태스크 그룹을 취소합니다. 이것은 예외가 아닌, 태스크 그룹 수명의 조기 종료입니다 – 그룹의 목표가 달성되었거나 그룹의 서비스가 더는 필요하지 않을 때 유용합니다.

    그룹에서 아직 완료되지 않은 모든 태스크와 그룹의 부모(본문)에 대해 [`cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel")이 호출됩니다. 태스크 그룹 컨텍스트 관리자는 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 발생시키지 *않고* 종료합니다.

    태스크 그룹에 진입하기 전에 [`cancel()`](#asyncio.TaskGroup.cancel "asyncio.TaskGroup.cancel")을 호출하면, 진입 시 그룹이 취소됩니다. 이는 한 코드가 사용되지 않은 [`asyncio.TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup") 인스턴스를 다른 코드에 전달하여 그룹 안에서 실행되는 모든 것을 취소할 수 있게 하는 패턴에 유용합니다.

    [`cancel()`](#asyncio.TaskGroup.cancel "asyncio.TaskGroup.cancel")은 멱등적이며 태스크 그룹이 이미 종료된 후에 호출할 수도 있습니다.

    [`cancel()`](#asyncio.TaskGroup.cancel "asyncio.TaskGroup.cancel")을 사용하는 몇 가지 방법:

    - 어떤 조건이나 이벤트에 따라 태스크 그룹 본문에서 호출하기
    - [`create_task()`](#asyncio.create_task "asyncio.create_task")를 통해 태스크 그룹 인스턴스를 자식 태스크에 전달하여, 자식 태스크가 조건에 따라 전체 그룹을 취소할 수 있게 하기
    - 태스크 그룹을 열기 *전에* 태스크 그룹 인스턴스나 결합한(bound) [`cancel()`](#asyncio.TaskGroup.cancel "asyncio.TaskGroup.cancel") 메서드를 다른 태스크에 전달하여, 원격 취소를 허용하기

    버전 3.15에 추가.

예:

```python
async def main():
    async with asyncio.TaskGroup() as tg:
        task1 = tg.create_task(some_coro(...))
        task2 = tg.create_task(another_coro(...))
    print(f"Both tasks have completed now: {task1.result()}, {task2.result()}")
```

`async with` 문은 그룹의 모든 태스크가 완료될 때까지 기다립니다. 기다리는 동안에도 새 태스크를 그룹에 추가할 수 있습니다 (예를 들어, `tg`를 코루틴 중 하나에 전달하고 그 코루틴에서 `tg.create_task()`를 호출하여). 또한 어떤 조건에 따라 `tg.cancel()`로 전체 태스크 그룹의 종료를 요청할 기회도 있습니다. 마지막 태스크가 완료되고 `async with` 블록이 종료되면, 그룹에 새 태스크를 추가할 수 없습니다.

그룹에 속한 태스크 중 하나가 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 이외의 예외로 처음 실패하면, 그룹의 나머지 태스크가 취소됩니다. 그 이후에는 그룹에 태스크를 더 추가할 수 없습니다. 이 시점에 `async with` 문의 본문이 아직 활성 상태이면(즉, [`__aexit__()`](../reference/datamodel.md#object.__aexit__ "object.__aexit__")가 아직 호출되지 않았으면), `async with` 문을 직접 포함하는 태스크도 취소됩니다. 결과로 발생하는 `asyncio.CancelledError`는 `await`를 인터럽트하지만, 이를 포함하는 `async with` 문 밖으로 전파되지는 않습니다.

모든 태스크가 완료된 후, [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 이외의 예외로 실패한 태스크가 있으면, 그 예외들은 [`ExceptionGroup`](../builtins/exceptions.md#ExceptionGroup "ExceptionGroup") 또는 [`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup")(적절한 것으로; 해당 설명서를 참조하세요)으로 결합되어 발생합니다.

두 가지 베이스 예외는 특별하게 취급됩니다: 어떤 태스크가 [`KeyboardInterrupt`](../builtins/exceptions.md#KeyboardInterrupt "KeyboardInterrupt") 또는 [`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit")로 실패하면, 태스크 그룹은 여전히 나머지 태스크를 취소하고 기다리지만, 그런 다음 [`ExceptionGroup`](../builtins/exceptions.md#ExceptionGroup "ExceptionGroup")이나 [`BaseExceptionGroup`](../builtins/exceptions.md#BaseExceptionGroup "BaseExceptionGroup") 대신 처음의 `KeyboardInterrupt` 또는 `SystemExit`를 다시 발생시킵니다.

`async with` 문의 본문이 예외로 종료되면(그래서 예외가 설정된 상태로 [`__aexit__()`](../reference/datamodel.md#object.__aexit__ "object.__aexit__")가 호출되면), 태스크 중 하나가 실패한 것과 같게 취급됩니다: 나머지 태스크를 취소한 다음 기다리고, 취소가 아닌 예외들을 예외 그룹으로 묶어 발생시킵니다. `__aexit__()`에 전달된 예외도 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")가 아닌 한 예외 그룹에 포함됩니다. 앞 단락에서와 같이 [`KeyboardInterrupt`](../builtins/exceptions.md#KeyboardInterrupt "KeyboardInterrupt")와 [`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit")에 대해서는 같은 특별한 경우가 적용됩니다. `async with`의 본문에만 적용되는 추가적인 특별한 경우가 있습니다: 본문이 [`GeneratorExit`](../builtins/exceptions.md#GeneratorExit "GeneratorExit")를 발생시키고 다른 태스크 중 어느 것도 보고될 예외를 발생시키지 않으면, `GeneratorExit`가 다시 발생합니다.

태스크 그룹은 자신의 [`__aexit__()`](../reference/datamodel.md#object.__aexit__ "object.__aexit__")를 “깨우기” 위해 사용하는 내부 취소와, 자신이 실행되는 태스크에 대해 다른 당사자가 한 취소 요청을 혼동하지 않도록 주의합니다. 특히, 한 태스크 그룹이 다른 태스크 그룹에 문법적으로 중첩되어 있고 둘 다 자식 태스크 중 하나에서 동시에 예외를 겪으면, 안쪽 태스크 그룹이 자신의 예외를 처리한 다음, 바깥쪽 태스크 그룹이 또 다른 취소를 받아 자신의 예외를 처리합니다.

태스크 그룹이 외부에서 취소되고 [`ExceptionGroup`](../builtins/exceptions.md#ExceptionGroup "ExceptionGroup")도 발생시켜야 하는 경우, 부모 태스크의 [`cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel") 메서드를 호출합니다. 이렇게 하면 다음 [`await`](../reference/expressions.md#await)에서 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")가 발생하므로, 취소가 유실되지 않습니다.

태스크 그룹은 [`asyncio.Task.cancelling()`](#asyncio.Task.cancelling "asyncio.Task.cancelling")이 보고하는 취소 횟수를 보존합니다.

버전 3.13에서 변경: 동시에 일어나는 내부 및 외부 취소의 처리와 취소 횟수의 올바른 보존이 개선되었습니다.

버전 3.15에서 변경: [`GeneratorExit`](../builtins/exceptions.md#GeneratorExit "GeneratorExit")에 대한 특별한 경우가 추가되었습니다.

## [잠자기](#id8)

**async asyncio.sleep(*delay*, *result=None*)**
  *delay* 초 동안 블록합니다.

  *result*가 제공되면, 코루틴이 완료될 때 호출자에게 반환됩니다.

  `sleep()`은 항상 현재 태스크를 일시 중단해서 다른 태스크를 실행할 수 있도록 합니다.

  지연을 0으로 설정하면 다른 태스크가 실행될 수 있도록 하는 최적화된 경로를 제공합니다. 오래 실행되는 함수가 함수 호출의 전체 기간 동안 이벤트 루프를 블록하는 것을 피하는 데 사용할 수 있습니다.

  5초 동안 현재 날짜를 매초 표시하는 코루틴의 예:

  ```python
  import asyncio
  import datetime as dt

  async def display_date():
      loop = asyncio.get_running_loop()
      end_time = loop.time() + 5.0
      while True:
          print(dt.datetime.now())
          if (loop.time() + 1.0) >= end_time:
              break
          await asyncio.sleep(1)

  asyncio.run(display_date())
  ```

  버전 3.10에서 변경: *loop* 매개 변수를 제거했습니다.

  버전 3.13에서 변경: *delay*가 [`nan`](math.md#math.nan "math.nan")이면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

## [동시에 태스크 실행하기](#id9)

**awaitable asyncio.gather(aws*, *return_exceptions=False*)**
  *aws* 시퀀스에 있는 [어웨이터블 객체](#asyncio-awaitables)를 *동시에* 실행합니다.

  *aws*에 있는 어웨이터블이 코루틴이면 자동으로 태스크로 예약됩니다.

  모든 어웨이터블이 성공적으로 완료되면, 결과는 반환된 값들이 합쳐진 리스트입니다. 결괏값의 순서는 *aws*에 있는 어웨이터블의 순서와 일치합니다.

  *return_exceptions*가 `False`(기본값)면, 첫 번째 발생한 예외가 `gather()`를 기다리는 태스크로 즉시 전파됩니다. *aws* 시퀀스의 다른 어웨이터블은 **취소되지 않고** 계속 실행됩니다.

  *return_exceptions*가 `True`면, 예외는 성공적인 결과처럼 처리되고, 결과 리스트에 집계됩니다.

  `gather()`가 *취소되면*, 모든 제출된 (아직 완료되지 않은) 어웨이터블도 *취소됩니다*.

  *aws* 시퀀스의 Task나 Future가 *취소되면*, 그것이 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 일으킨 것처럼 처리됩니다 – 이때 `gather()` 호출은 취소되지 **않습니다**. 이것은 제출된 태스크/퓨처 하나를 취소하는 것이 다른 태스크/퓨처를 취소하게 되는 것을 막기 위한 것입니다.

  참고

  태스크를 동시에 만들고 실행하며 완료를 기다리는 새로운 대안은 [`asyncio.TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup")입니다. *TaskGroup*은 중첩된 하위 태스크를 예약할 때 *gather*보다 더 강력한 안전 보장을 제공합니다: 태스크(또는 하위 태스크, 즉 태스크가 예약한 태스크)가 예외를 발생시키면, *TaskGroup*은 나머지 예약된 태스크를 취소하지만 *gather*는 취소하지 않습니다.

  예:

  ```python
  import asyncio

  async def factorial(name, number):
      f = 1
      for i in range(2, number + 1):
          print(f"Task {name}: Compute factorial({number}), currently i={i}...")
          await asyncio.sleep(1)
          f *= i
      print(f"Task {name}: factorial({number}) = {f}")
      return f

  async def main():
      # 3개의 호출을 *동시에* 예약합니다:
      L = await asyncio.gather(
          factorial("A", 2),
          factorial("B", 3),
          factorial("C", 4),
      )
      print(L)

  asyncio.run(main())

  # 예상 출력:
  #
  #     Task A: Compute factorial(2), currently i=2...
  #     Task B: Compute factorial(3), currently i=2...
  #     Task C: Compute factorial(4), currently i=2...
  #     Task A: factorial(2) = 2
  #     Task B: Compute factorial(3), currently i=3...
  #     Task C: Compute factorial(4), currently i=3...
  #     Task B: factorial(3) = 6
  #     Task C: Compute factorial(4), currently i=4...
  #     Task C: factorial(4) = 24
  #     [2, 6, 24]
  ```

  참고

  *return_exceptions*가 거짓이면, 완료로 표시된 후 gather()를 취소하는 것은 제출된 어웨이터블을 취소하지 않습니다. 예를 들어, 예외를 호출자에게 전파한 후 gather가 완료된 것으로 표시될 수 있습니다, 따라서 gather에서 (어웨이터블 중 하나에 의해 발생한) 예외를 포착한 후 `gather.cancel()`을 호출하는 것은 다른 어웨이터블을 취소하지 않습니다.

  버전 3.7에서 변경: *gather* 자체가 취소되면, *return_exceptions*와 관계없이 취소가 전파됩니다.

  버전 3.10에서 변경: *loop* 매개 변수를 제거했습니다.

  버전 3.10부터 폐지됨: 위치 인자가 제공되지 않거나 모든 위치 인자가 퓨처류 객체는 아니며 실행 중인 이벤트 루프가 없으면 폐지 경고가 발생합니다.

## [즉시 태스크 팩토리](#id10)

**asyncio.eager_task_factory(*loop*, *coro*, *, *name=None*, *context=None*)**
  즉시(eager) 태스크 실행을 위한 태스크 팩토리.

  이 팩토리를 ([`loop.set_task_factory(asyncio.eager_task_factory)`](asyncio-eventloop.md#asyncio.loop.set_task_factory "asyncio.loop.set_task_factory")를 통해) 사용하면, 코루틴은 [`Task`](#asyncio.Task "asyncio.Task") 생성 중에 동기적으로 실행을 시작합니다. 태스크는 블록되는 경우에만 이벤트 루프에 예약됩니다. 동기적으로 완료되는 코루틴에 대해 루프 예약의 오버헤드를 피할 수 있으므로 성능이 향상될 수 있습니다.

  이것이 유익한 일반적인 예는 가능하면 실제 I/O를 피하기 위해 캐싱이나 메모이제이션을 사용하는 코루틴입니다.

  참고

  코루틴의 즉각적인 실행은 의미상의 변경입니다. 코루틴이 반환하거나 예외를 발생시키면, 태스크는 이벤트 루프에 결코 예약되지 않습니다. 코루틴 실행이 블록되면, 태스크는 이벤트 루프에 예약됩니다. 이 변경은 기존 응용 프로그램의 동작을 바꿀 수 있습니다. 예를 들어, 응용 프로그램의 태스크 실행 순서가 바뀔 가능성이 큽니다.

  버전 3.12에 추가.

**asyncio.create_eager_task_factory(*custom_task_constructor*)**
  새 태스크를 만들 때 기본 [`Task`](#asyncio.Task "asyncio.Task") 대신 제공된 *custom_task_constructor*를 사용하는, [`eager_task_factory()`](#asyncio.eager_task_factory "asyncio.eager_task_factory")와 비슷한 즉시 태스크 팩토리를 만듭니다.

  *custom_task_constructor*는 서명이 [`Task.__init__`](#asyncio.Task "asyncio.Task")의 서명과 일치하는 *콜러블*이어야 합니다. 콜러블은 [`asyncio.Task`](#asyncio.Task "asyncio.Task") 호환 객체를 반환해야 합니다.

  이 함수는 [`loop.set_task_factory(factory)`](asyncio-eventloop.md#asyncio.loop.set_task_factory "asyncio.loop.set_task_factory")를 통해 이벤트 루프의 태스크 팩토리로 사용하기 위한 *콜러블*을 반환합니다.

  버전 3.12에 추가.

## [취소로부터 보호하기](#id11)

**awaitable asyncio.shield(*aw*)**
  [어웨이터블 객체](#asyncio-awaitables)를 [`취소`](#asyncio.Task.cancel "asyncio.Task.cancel")로부터 보호합니다.

  *aw*가 코루틴이면 자동으로 태스크로 예약됩니다.

  다음 문장:

  ```python
  task = asyncio.create_task(something())
  res = await shield(task)
  ```

  은 다음과 동등합니다:

  ```python
  res = await something()
  ```

  *단*, 그것을 포함하는 코루틴이 취소되면, `something()`에서 실행 중인 태스크는 취소되지 않는다는 것만 예외입니다. `something()`의 관점에서는, 취소가 일어나지 않았습니다. 호출자는 여전히 취소되었고, “await” 표현식은 여전히 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 발생시킵니다.

  `something()`가 다른 수단(즉, 그 안에서 스스로)에 의해 취소되면, `shield()`도 취소됩니다.

  취소를 완전히 무시하려면(권장되지 않습니다), 다음과 같이 `shield()` 함수를 try/except 절과 결합해야 합니다:

  ```python
  task = asyncio.create_task(something())
  try:
      res = await shield(task)
  except CancelledError:
      res = None
  ```

  중요

  실행 중에 태스크가 사라지는 것을 피하려면 이 함수에 전달된 태스크에 대한 참조를 저장하세요. 이벤트 루프는 태스크에 대한 약한 참조만 유지합니다. 다른 곳에서 참조되지 않는 태스크는 완료되기 전이라도 언제든지 가비지 수집될 수 있습니다.

  버전 3.10에서 변경: *loop* 매개 변수를 제거했습니다.

  버전 3.10부터 폐지됨: *aw*가 퓨처류 객체가 아니고 실행 중인 이벤트 루프가 없으면 폐지 경고가 발생합니다.

## [시간제한](#id12)

**asyncio.timeout(*delay*)**
  무언가를 기다리는 데 소비하는 시간을 제한하는 데 사용할 수 있는 [비동기 컨텍스트 관리자](../reference/datamodel.md#async-context-managers)를 반환합니다.

  *delay*는 `None` 또는 대기할 float/int 초 수입니다. *delay*가 `None`이면, 시간 제한이 적용되지 않습니다; 컨텍스트 관리자가 만들어질 때 지연 시간이 아려지지 않은 경우 유용할 수 있습니다.

  어느 경우든, 컨텍스트 관리자는 만들어진 후 [`Timeout.reschedule()`](#asyncio.Timeout.reschedule "asyncio.Timeout.reschedule")을 사용하여 일정을 변경할 수 있습니다.

  예:

  ```python
  async def main():
      async with asyncio.timeout(10):
          await long_running_task()
  ```

  `long_running_task`가 완료되는 데 10초 넘게 걸리면, 컨텍스트 관리자는 현재 태스크를 취소하고 그 결과로 발생하는 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 내부적으로 처리하여, 잡아서 처리할 수 있는 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")로 변환합니다.

  참고

  [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout") 컨텍스트 관리자가 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")로 변환하므로, `TimeoutError`는 컨텍스트 관리자 *바깥에서만* 잡을 수 있습니다.

  [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")를 잡는 예:

  ```python
  async def main():
      try:
          async with asyncio.timeout(10):
              await long_running_task()
      except TimeoutError:
          print("The long operation timed out, but we've handled it.")

      print("This statement will run regardless.")
  ```

  [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout")이 생성한 컨텍스트 관리자는 다른 마감 시간으로 일정을 변경하고 검사할 수 있습니다.

  **class asyncio.Timeout(*when*)**
    기한이 지난 코루틴을 취소하기 위한 [비동기 컨텍스트 관리자](../reference/datamodel.md#async-context-managers).

    `Timeout`을 직접 인스턴스화하기보다 [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout")이나 [`asyncio.timeout_at()`](#asyncio.timeout_at "asyncio.timeout_at")을 사용하는 것이 좋습니다.

    `when`은 이벤트 루프의 시계로 측정한, 컨텍스트가 시간 초과되어야 하는 절대 시간이어야 합니다:

    - `when`이 `None`이면, 시간제한은 결코 발동하지 않습니다.
    - `when < loop.time()`이면, 시간제한은 이벤트 루프의 다음 이터레이션에서 발동합니다.

    > **when() → [float](../builtins/functions.md#float "float") | [None](../builtins/constants.md#None "None")**
    >   현재 마감 시간을 반환하거나, 현재 마감 시간이 설정되지 않았으면 `None`을 반환합니다.
    >
    > **reschedule(*when: [float](../builtins/functions.md#float "float") | [None](../builtins/constants.md#None "None")*)**
    >   시간제한의 일정을 변경합니다.
    >
    > **expired() → [bool](../builtins/functions.md#bool "bool")**
    >   컨텍스트 관리자가 마감 시간을 초과했는지(만료되었는지) 여부를 반환합니다.

  예:

  ```python
  async def main():
      try:
          # 시작 시 시간 제한을 알 수 없어서 ``None`` 을 전달합니다.
          async with asyncio.timeout(None) as cm:
              # 이제 시간 제한을 알게되어, 재조정합니다.
              new_deadline = get_running_loop().time() + 10
              cm.reschedule(new_deadline)

              await long_running_task()
      except TimeoutError:
          pass

      if cm.expired():
          print("Looks like we haven't finished on time.")
  ```

  시간제한 컨텍스트 관리자는 안전하게 중첩될 수 있습니다.

  버전 3.11에 추가.

**asyncio.timeout_at(*when*)**
  *when*이 기다리기를 중단할 절대 시간이거나 `None`이라는 점을 제외하고 [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout")과 비슷합니다.

  예:

  ```python
  async def main():
      loop = get_running_loop()
      deadline = loop.time() + 20
      try:
          async with asyncio.timeout_at(deadline):
              await long_running_task()
      except TimeoutError:
          print("The long operation timed out, but we've handled it.")

      print("This statement will run regardless.")
  ```

  버전 3.11에 추가.

**async asyncio.wait_for(*aw*, *timeout*)**
  *aw* [어웨이터블](#asyncio-awaitables)이 제한된 시간 내에 완료될 때까지 기다립니다.

  *timeout*은 `None` 또는 대기할 float 나 int 초 수입니다. *timeout*이 `None`이면 퓨처가 완료될 때까지 블록합니다.

  시간 초과가 발생하면, *aw*를 취소하고 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")를 발생시킵니다.

  *aw*가 취소되는 것을 방지하려면, [`shield()`](#asyncio.shield "asyncio.shield")로 감싸세요.

  이 함수는 퓨처가 실제로 취소될 때까지 대기하므로, 총 대기 시간이 *timeout*을 초과할 수 있습니다. 취소하는 동안 예외가 발생하면, 전파됩니다.

  대기가 취소되면, 퓨처 *aw*도 취소됩니다.

  예:

  ```python
  async def eternity():
      # 1시간 동안 잠잡니다
      await asyncio.sleep(3600)
      print('yay!')

  async def main():
      # 최대 1초간 대기합니다
      try:
          await asyncio.wait_for(eternity(), timeout=1.0)
      except TimeoutError:
          print('timeout!')

  asyncio.run(main())

  # 예상 출력:
  #
  #     timeout!
  ```

  버전 3.7에서 변경: 시간 초과로 인해 *aw*가 취소되면, `wait_for`는 *aw*가 취소될 때까지 대기합니다. 이전에는 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")가 즉시 발생했습니다.

  버전 3.10에서 변경: *loop* 매개 변수를 제거했습니다.

  버전 3.11에서 변경: [`asyncio.TimeoutError`](asyncio-exceptions.md#asyncio.TimeoutError "asyncio.TimeoutError") 대신 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")를 발생시킵니다.

  버전 3.12에서 변경: [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout")을 사용하여 구현되었습니다. *timeout*이 양수일 때 *aw*로 전달된 코루틴은 더는 [`Task`](#asyncio.Task "asyncio.Task")로 감싸지지 않습니다.

## [대기 프리미티브](#id13)

**async asyncio.wait(*aws*, *, *timeout=None*, *return_when=ALL_COMPLETED*)**
  *aws* 이터러블에 있는 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")와 [`Task`](#asyncio.Task "asyncio.Task") 인스턴스를 동시에 실행하고, *return_when*에 의해 지정된 조건을 만족할 때까지 블록합니다.

  *aws* 이터러블은 비어있을 수 없습니다.

  두 집합의 태스크/퓨처를 반환합니다: `(done, pending)`.

  사용법:

  ```python
  done, pending = await asyncio.wait(aws)
  ```

  *timeout*(float나 int)을 지정하면, 반환하기 전에 대기할 최대 시간(초)을 제어할 수 있습니다.

  이 함수는 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")를 발생시키지 않음에 유의하십시오. 시간 초과가 발생할 때 완료되지 않은 퓨처나 태스크는 단순히 두 번째 집합으로 반환됩니다.

  *return_when*는 이 함수가 언제 반환해야 하는지 나타냅니다. 다음 상수 중 하나여야 합니다:

  | 상수 | 설명 |
  | --- | --- |
  | **asyncio.FIRST_COMPLETED** | 퓨처가 하나라도 끝나거나 취소될 때 함수가 반환됩니다. |
  | **asyncio.FIRST_EXCEPTION** | 퓨처가 하나라도 예외를 일으켜 끝나면 함수가 반환됩니다. 어떤 퓨처도 예외를 일으키지 않으면 [`ALL_COMPLETED`](#asyncio.ALL_COMPLETED "asyncio.ALL_COMPLETED")와 같습니다. |
  | **asyncio.ALL_COMPLETED** | 모든 퓨처가 끝나거나 취소되면 함수가 반환됩니다. |

  [`wait_for()`](#asyncio.wait_for "asyncio.wait_for")와 달리, `wait()`는 시간 초과가 발생할 때 퓨처를 취소하지 않습니다.

  `wait()`가 취소되어도, *aws*의 퓨처는 취소되지 않고 계속 실행됩니다.

  버전 3.10에서 변경: *loop* 매개 변수를 제거했습니다.

  버전 3.11에서 변경: 코루틴 객체를 `wait()`로 직접 전달하는 것은 금지됩니다.

  버전 3.12에서 변경: 태스크를 산출하는 제너레이터에 대한 지원이 추가되었습니다.

**asyncio.as_completed(*aws*, *, *timeout=None*)**
  *aws* 이터러블에 있는 [어웨이터블 객체](#asyncio-awaitables)를 동시에 실행합니다. 코루틴의 이터레이터를 반환합니다. 반환된 객체는 어웨이터블이 완료될 때마다 그 결과를 얻기 위해 이터레이트 할 수 있습니다.

  `as_completed()`가 반환하는 객체는 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator) 또는 일반 [이터레이터](../glossary.md#term-iterator)로 이터레이트할 수 있습니다. 비동기 이터레이션을 사용하면, 원래 제공된 어웨이터블이 태스크나 퓨처인 경우 그것들이 산출됩니다. 이렇게 하면 이전에 예약된 태스크를 그 결과와 쉽게 연관 지을 수 있습니다. 예:

  ```python
  ipv4_connect = create_task(open_connection("127.0.0.1", 80))
  ipv6_connect = create_task(open_connection("::1", 80))
  tasks = [ipv4_connect, ipv6_connect]

  async for earliest_connect in as_completed(tasks):
      # earliest_connect 가 완료했습니다. 결과는 어웨이트하거나
      # earliest_connect.result() 를 호출해서 얻을 수 있습니다.
      reader, writer = await earliest_connect

      if earliest_connect is ipv6_connect:
          print("IPv6 connection established.")
      else:
          print("IPv4 connection established.")
  ```

  비동기 이터레이션 중에, 제공된 어웨이터블이 태스크나 퓨처가 아니면 암시적으로 만들어진 태스크가 산출됩니다.

  일반 이터레이터로 사용하면, 각 이터레이션은 다음으로 완료된 어웨이터블의 결과를 반환하거나 예외를 발생시키는 새 코루틴을 산출합니다. 이 패턴은 3.13 이전의 파이썬 버전과 호환됩니다:

  ```python
  ipv4_connect = create_task(open_connection("127.0.0.1", 80))
  ipv6_connect = create_task(open_connection("::1", 80))
  tasks = [ipv4_connect, ipv6_connect]

  for next_connect in as_completed(tasks):
      # next_connect 는 원래 태스크 객체 중 하나가 아닙니다.
      # 결과 값을 얻거나 다음에 완료되는 어웨이터블의 예외를 발생시키려면
      # 반드시 어웨이트해야 합니다.
      reader, writer = await next_connect
  ```

  모든 어웨이터블이 완료되기 전에 시간 초과가 발생하면 [`TimeoutError`](../builtins/exceptions.md#TimeoutError "TimeoutError")가 발생합니다. 비동기 이터레이션 중에는 `async for` 루프가, 일반 이터레이션 중에는 산출된 코루틴이 이를 발생시킵니다.

  `as_completed()`는 제공된 어웨이터블을 실행하는 태스크를 취소하지 않습니다: 시간 초과가 발생하거나 이터레이션이 취소되면, 나머지 태스크는 계속 실행됩니다.

  버전 3.10에서 변경: *loop* 매개 변수를 제거했습니다.

  버전 3.10부터 폐지됨: *aws* 이터러블의 모든 어웨이터블 객체가 퓨처류 객체는 아니며 실행 중인 이벤트 루프가 없으면 폐지 경고가 발생합니다.

  버전 3.12에서 변경: 태스크를 산출하는 제너레이터에 대한 지원이 추가되었습니다.

  버전 3.13에서 변경: 이제 결과를 [비동기 이터레이터](../glossary.md#term-asynchronous-iterator) 또는 일반 [이터레이터](../glossary.md#term-iterator)로 사용할 수 있습니다 (이전에는 일반 이터레이터로만 사용할 수 있었습니다).

## [스레드에서 실행하기](#id14)

**async asyncio.to_thread(*func*, */*, args*, *kwargs*)**
  별도의 스레드에서 *func* 함수를 비동기적으로 실행합니다.

  이 함수에 제공된 모든 *args 와 **kwargs 는 *func*로 직접 전달됩니다. 또한, 현재 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")가 전파되어, 이벤트 루프 스레드의 컨텍스트 변수가 별도의 스레드에서 액세스 될 수 있습니다.

  *func*의 최종 결과를 얻기 위해 어웨이트 할 수 있는 코루틴을 반환합니다.

  이 코루틴 함수는 메인 스레드에서 실행된다면 이벤트 루프를 블록할 IO 병목 함수/메서드를 실행하는 데 주로 사용됩니다. 예를 들면:

  ```python
  def blocking_io():
      print(f"start blocking_io at {time.strftime('%X')}")
      # time.sleep()은 파일 연산과 같은 임의의 블로킹 IO 병목 연산으로 대체될
      # 수 있음에 유의하십시오.
      time.sleep(1)
      print(f"blocking_io complete at {time.strftime('%X')}")

  async def main():
      print(f"started main at {time.strftime('%X')}")

      await asyncio.gather(
          asyncio.to_thread(blocking_io),
          asyncio.sleep(1))

      print(f"finished main at {time.strftime('%X')}")

  asyncio.run(main())

  # 예상 출력:
  #
  # started main at 19:50:53
  # start blocking_io at 19:50:53
  # blocking_io complete at 19:50:54
  # finished main at 19:50:54
  ```

  코루틴에서 `blocking_io()`를 직접 호출하면 그동안 이벤트 루프가 블록 되어 추가 1초의 실행 시간이 발생합니다. 대신, `asyncio.to_thread()`를 사용하면, 이벤트 루프를 블록하지 않고 별도의 스레드에서 실행할 수 있습니다.

  참고

  [GIL](../glossary.md#term-GIL)로 인해, `asyncio.to_thread()`는 일반적으로 IO 병목 함수를 비 블로킹으로 만드는 데만 사용할 수 있습니다. 그러나, GIL을 반납하는 확장 모듈이나 GIL이 없는 대체 파이썬 구현의 경우, `asyncio.to_thread()`를 CPU 병목 함수에도 사용할 수 있습니다.

  버전 3.9에 추가.

## [다른 스레드에서 예약하기](#id15)

**asyncio.run_coroutine_threadsafe(*coro*, *loop*)**
  주어진 이벤트 루프에 코루틴을 제출합니다. 스레드 안전합니다.

  다른 OS 스레드에서 결과를 기다리는 [`concurrent.futures.Future`](concurrent.futures.md#concurrent.futures.Future "concurrent.futures.Future")를 반환합니다.

  이 함수는 이벤트 루프가 실행 중인 스레드가 아닌, 다른 OS 스레드에서 호출하기 위한 것입니다. 예:

  ```python
  def in_thread(loop: asyncio.AbstractEventLoop) -> None:
      # Run some blocking IO
      pathlib.Path("example.txt").write_text("hello world", encoding="utf8")

      # Create a coroutine
      coro = asyncio.sleep(1, result=3)

      # Submit the coroutine to a given loop
      future = asyncio.run_coroutine_threadsafe(coro, loop)

      # Wait for the result with an optional timeout argument
      assert future.result(timeout=2) == 3

  async def amain() -> None:
      # Get the running loop
      loop = asyncio.get_running_loop()

      # Run something in a thread
      await asyncio.to_thread(in_thread, loop)
  ```

  반대 방향으로 실행하는 것도 가능합니다. 예:

  ```python
  @contextlib.contextmanager
  def loop_in_thread() -> Generator[asyncio.AbstractEventLoop]:
      loop_fut = concurrent.futures.Future[asyncio.AbstractEventLoop]()
      stop_event = asyncio.Event()

      async def main() -> None:
          loop_fut.set_result(asyncio.get_running_loop())
          await stop_event.wait()

      with concurrent.futures.ThreadPoolExecutor(1) as tpe:
          complete_fut = tpe.submit(asyncio.run, main())
          for fut in concurrent.futures.as_completed((loop_fut, complete_fut)):
              if fut is loop_fut:
                  loop = loop_fut.result()
                  try:
                      yield loop
                  finally:
                      loop.call_soon_threadsafe(stop_event.set)
              else:
                  fut.result()

  # Create a loop in another thread
  with loop_in_thread() as loop:
      # Create a coroutine
      coro = asyncio.sleep(1, result=3)

      # Submit the coroutine to a given loop
      future = asyncio.run_coroutine_threadsafe(coro, loop)

      # Wait for the result with an optional timeout argument
      assert future.result(timeout=2) == 3
  ```

  코루틴에서 예외가 발생하면, 반환된 Future에 통지됩니다. 또한, 이벤트 루프에서 태스크를 취소하는 데 사용할 수 있습니다:

  ```python
  try:
      result = future.result(timeout)
  except TimeoutError:
      print('The coroutine took too long, cancelling the task...')
      future.cancel()
  except Exception as exc:
      print(f'The coroutine raised an exception: {exc!r}')
  else:
      print(f'The coroutine returned: {result!r}')
  ```

  설명서의 [동시성과 다중 스레드](asyncio-dev.md#asyncio-multithreading) 절을 참조하십시오.

  다른 asyncio 함수와 달리, 이 함수는 *loop* 인자가 명시적으로 전달되어야 합니다.

  버전 3.5.1에 추가.

## [인트로스펙션](#id16)

**asyncio.current_task(*loop=None*)**
  현재 실행 중인 [`Task`](#asyncio.Task "asyncio.Task") 인스턴스를 반환하거나 태스크가 실행되고 있지 않으면 `None`을 반환합니다.

  *loop*가 `None`이면, 현재 루프를 가져오는 데 [`get_running_loop()`](asyncio-eventloop.md#asyncio.get_running_loop "asyncio.get_running_loop")가 사용됩니다.

  버전 3.7에 추가.

**asyncio.all_tasks(*loop=None*)**
  루프에 의해 실행되는 아직 완료되지 않은 [`Task`](#asyncio.Task "asyncio.Task") 객체 집합을 반환합니다.

  *loop*가 `None`이면, 현재 루프를 가져오는 데 [`get_running_loop()`](asyncio-eventloop.md#asyncio.get_running_loop "asyncio.get_running_loop")가 사용됩니다.

  버전 3.7에 추가.

**asyncio.iscoroutine(*obj*)**
  *obj*가 코루틴 객체면 `True`를 반환합니다.

  버전 3.4에 추가.

## [Task 객체](#id17)

**class asyncio.Task(*coro*, *, *loop=None*, *name=None*, *context=None*, *eager_start=False*)**
  파이썬 [코루틴](#coroutine)을 실행하는 [`퓨처류`](asyncio-future.md#asyncio.Future "asyncio.Future") 객체입니다. 스레드 안전하지 않습니다.

  태스크는 이벤트 루프에서 코루틴을 실행하는 데 사용됩니다. 만약 코루틴이 Future를 기다리고 있다면, 태스크는 코루틴의 실행을 일시 중지하고 Future의 완료를 기다립니다. 퓨처가 *완료*되면, 감싸진 코루틴의 실행이 다시 시작됩니다.

  이벤트 루프는 협업 스케줄링을 사용합니다: 이벤트 루프는 한 번에 하나의 Task를 실행합니다. Task가 Future의 완료를 기다리는 동안, 이벤트 루프는 다른 태스크, 콜백을 실행하거나 IO 연산을 수행합니다.

  테스크를 만들려면 고수준 [`asyncio.create_task()`](#asyncio.create_task "asyncio.create_task") 함수를 사용하거나, 저수준 [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task") 나 [`ensure_future()`](asyncio-future.md#asyncio.ensure_future "asyncio.ensure_future") 함수를 사용하십시오. 태스크의 인스턴스를 직접 만드는 것은 권장되지 않습니다.

  실행 중인 Task를 취소하려면 [`cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel") 메서드를 사용하세요. 이를 호출하면 Task가 감싼 코루틴으로 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 예외를 던집니다. 취소하는 동안 코루틴이 퓨처류 객체를 기다리고 있으면, 기다리던 객체가 취소됩니다.

  [`cancelled()`](#asyncio.Task.cancelled "asyncio.Task.cancelled")는 태스크가 취소되었는지 확인하는 데 사용할 수 있습니다. 이 메서드는 감싼 코루틴이 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 예외를 억제하지 않고 실제로 취소되었으면 `True`를 반환합니다.

  [`asyncio.Task`](#asyncio.Task "asyncio.Task")는 [`Future.set_result()`](asyncio-future.md#asyncio.Future.set_result "asyncio.Future.set_result")와 [`Future.set_exception()`](asyncio-future.md#asyncio.Future.set_exception "asyncio.Future.set_exception")을 제외한 모든 API를 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")에서 상속받습니다.

  선택적 키워드 전용 *context* 인자를 사용하면 *coro*가 실행될 사용자 정의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")를 지정할 수 있습니다. *context*가 제공되지 않으면, Task는 현재 컨텍스트를 복사하고 나중에 복사된 컨텍스트에서 코루틴을 실행합니다.

  선택적 키워드 전용 *eager_start* 인자를 사용하면 태스크 생성 시점에 [`asyncio.Task`](#asyncio.Task "asyncio.Task")의 실행을 즉시 시작할 수 있습니다. `True`로 설정되고 이벤트 루프가 실행 중이면, 태스크는 코루틴이 처음 블록될 때까지 즉시 코루틴을 실행하기 시작합니다. 코루틴이 블록되지 않고 반환하거나 예외를 발생시키면, 태스크는 즉시 완료되고 이벤트 루프에 예약하는 것을 건너뜁니다.

  태스크는 감싼 코루틴의 반환형에 대한 [제네릭](typing.md#generics)입니다.

  버전 3.7에서 변경: [`contextvars`](contextvars.md#module-contextvars "contextvars: Context Variables") 모듈에 대한 지원이 추가되었습니다.

  버전 3.8에서 변경: *name* 매개 변수가 추가되었습니다.

  버전 3.10부터 폐지됨: *loop*가 지정되지 않았고 실행 중인 이벤트 루프가 없으면 폐지 경고가 발생합니다.

  버전 3.11에서 변경: *context* 매개 변수가 추가되었습니다.

  버전 3.12에서 변경: *eager_start* 매개 변수가 추가되었습니다.

  **done()**
    Task가 *완료(done)*되었으면 `True`를 반환합니다.

    감싼 코루틴이 값을 반환하거나 예외를 일으키거나, Task가 취소되면 Task는 *완료(done)*됩니다.

  **result()**
    Task의 결과를 반환합니다.

    Task가 *완료(done)*되었으면 감싼 코루틴의 결과가 반환됩니다 (또는 코루틴이 예외를 발생시켰으면 해당 예외가 다시 발생합니다).

    태스크가 *취소(cancelled)*되었으면, 이 메서드는 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 예외를 발생시킵니다.

    태스크 결과를 아직 사용할 수 없으면, 이 메서드는 [`InvalidStateError`](asyncio-exceptions.md#asyncio.InvalidStateError "asyncio.InvalidStateError") 예외를 발생시킵니다.

  **exception()**
    Task의 예외를 반환합니다.

    감싼 코루틴이 예외를 발생시키면, 그 예외가 반환됩니다. 감싼 코루틴이 정상적으로 반환되면, 이 메서드는 `None`을 반환합니다.

    태스크가 *취소(cancelled)*되었으면, 이 메서드는 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 예외를 발생시킵니다.

    태스크가 아직 *완료(done)*되지 않았으면, 이 메서드는 [`InvalidStateError`](asyncio-exceptions.md#asyncio.InvalidStateError "asyncio.InvalidStateError") 예외를 발생시킵니다.

  **add_done_callback(*callback*, *, *context=None*)**
    태스크가 *완료(done)*될 때 실행할 콜백을 추가합니다.

    이 메서드는 저수준 콜백 기반 코드에서만 사용해야 합니다.

    자세한 내용은 [`Future.add_done_callback()`](asyncio-future.md#asyncio.Future.add_done_callback "asyncio.Future.add_done_callback") 설명서를 참조하십시오.

  **remove_done_callback(*callback*)**
    콜백 목록에서 *callback*을 제거합니다.

    이 메서드는 저수준 콜백 기반 코드에서만 사용해야 합니다.

    자세한 내용은 [`Future.remove_done_callback()`](asyncio-future.md#asyncio.Future.remove_done_callback "asyncio.Future.remove_done_callback") 설명서를 참조하십시오.

  **get_stack(*, *limit=None*)**
    이 Task의 스택 프레임 리스트를 돌려줍니다.

    감싼 코루틴이 완료되지 않았으면, 일시 정지된 곳의 스택을 반환합니다. 코루틴이 성공적으로 완료되었거나 취소되었으면 빈 리스트가 반환됩니다. 코루틴이 예외로 종료되었으면, 이것은 트레이스백 프레임의 리스트를 반환합니다.

    프레임은 항상 가장 오래된 것부터 순서대로 정렬됩니다.

    일시 정지된 코루틴에서는 하나의 스택 프레임만 반환됩니다.

    선택적 *limit* 인자는 반환할 최대 프레임 수를 설정합니다; 기본적으로 사용 가능한 모든 프레임이 반환됩니다. 반환되는 리스트의 순서는 스택과 트레이스백 중 어느 것이 반환되는지에 따라 다릅니다: 스택은 최신 프레임이 반환되지만, 트레이스백은 가장 오래된 프레임이 반환됩니다. (이는 traceback 모듈의 동작과 일치합니다.)

  **print_stack(*, *limit=None*, *file=None*)**
    이 Task의 스택이나 트레이스백을 인쇄합니다.

    이것은 [`get_stack()`](#asyncio.Task.get_stack "asyncio.Task.get_stack")으로 얻은 프레임에 대해 traceback 모듈과 유사한 출력을 생성합니다.

    *limit* 인자는 [`get_stack()`](#asyncio.Task.get_stack "asyncio.Task.get_stack")에 직접 전달됩니다.

    *file* 인자는 출력이 기록되는 I/O 스트림입니다; 기본적으로 출력은 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")에 기록됩니다.

  **get_coro()**
    [`Task`](#asyncio.Task "asyncio.Task")로 싸인 코루틴 객체를 반환합니다.

    참고

    이미 즉시 완료된 Task에 대해서는 `None`을 반환합니다. [즉시 태스크 팩토리](#eager-task-factory)를 참조하세요.

    버전 3.8에 추가.

    버전 3.12에서 변경: 새로 추가된 즉시 태스크 실행으로 인해 결과가 `None`일 수 있습니다.

  **get_context()**
    태스크와 연결된 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context") 객체를 반환합니다.

    버전 3.12에 추가.

  **get_name()**
    Task의 이름을 반환합니다.

    Task에 명시적으로 이름이 지정되지 않으면, 기본 asyncio Task 구현은 인스턴스화 중에 기본 이름을 생성합니다.

    버전 3.8에 추가.

  **set_name(*value*)**
    Task의 이름을 설정합니다.

    *value* 인자는 모든 객체가 될 수 있으며, 문자열로 변환됩니다.

    기본 Task 구현에서, 이름은 태스크 객체의 [`repr()`](../builtins/functions.md#repr "repr") 출력에 표시됩니다.

    버전 3.8에 추가.

  **cancel(*msg=None*)**
    Task 취소를 요청합니다.

    Task가 이미 *완료*되었거나 *취소*되었으면 `False`를 반환하고, 그렇지 않으면 `True`를 반환합니다.

    이 메서드는 이벤트 루프의 다음 사이클에서 감싼 코루틴으로 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 예외를 던져넣도록 합니다.

    그러면 코루틴은 [`try`](../reference/compound_stmts.md#try) … … `except CancelledError` … [`finally`](../reference/compound_stmts.md#finally) 블록으로 정리하거나 예외를 억제하여 요청을 거부할 수 있습니다. 따라서, [`Future.cancel()`](asyncio-future.md#asyncio.Future.cancel "asyncio.Future.cancel")와 달리 [`Task.cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel")은 Task가 취소됨을 보장하지는 않습니다. 하지만 취소를 완전히 억제하는 것은 일반적이지 않고, 그렇게 하지 말도록 적극적으로 권합니다. 그럼에도 불구하고 코루틴이 취소를 억제하기로 결정한 경우, 예외를 잡는 것 외에 [`Task.uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel") 호출도 해야 합니다.

    취소되는 Task가 현재 퓨처류 객체를 기다리고 있으면, 그 객체도 취소됩니다. 이 취소는 기다리는 객체의 전체 체인을 따라 아래로 전파됩니다.

    버전 3.9에서 변경: *msg* 매개 변수가 추가되었습니다.

    버전 3.11에서 변경: `msg` 매개변수는 취소된 태스크에서 이를 기다리는 쪽으로 전파됩니다.

    다음 예는 코루틴이 취소 요청을 가로채는 방법을 보여줍니다:

    ```python
    async def cancel_me():
        print('cancel_me(): before sleep')

        try:
            # 1시간 동안 기다립니다
            await asyncio.sleep(3600)
        except asyncio.CancelledError:
            print('cancel_me(): cancel sleep')
            raise
        finally:
            print('cancel_me(): after sleep')

    async def main():
        # "cancel_me" Task를 만듭니다
        task = asyncio.create_task(cancel_me())

        # 1초 동안 기다립니다
        await asyncio.sleep(1)

        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            print("main(): cancel_me is cancelled now")

    asyncio.run(main())

    # 예상 출력:
    #
    #     cancel_me(): before sleep
    #     cancel_me(): cancel sleep
    #     cancel_me(): after sleep
    #     main(): cancel_me is cancelled now
    ```

  **cancelled()**
    Task가 *취소(cancelled)*되었으면 `True`를 반환합니다.

    Task는 [`cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel")로 취소가 요청되고 감싼 코루틴이 자신에게 전달된 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") 예외를 확산할 때 *최소(cancelled)*됩니다.

  **uncancel()**
    이 Task에 대한 취소 요청 횟수를 감소시킵니다.

    남은 취소 요청 횟수를 반환합니다.

    취소된 태스크의 실행이 완료된 후에는, [`uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel")을 더 호출해도 효과가 없습니다.

    버전 3.11에 추가.

    이 메서드는 asyncio 내부에서 사용되며 최종 사용자 코드에서 사용할 것으로 기대되지 않습니다. 특히, Task의 취소가 성공적으로 해제되면, [태스크 그룹](#taskgroups)와 [`asyncio.timeout()`](#asyncio.timeout "asyncio.timeout") 같은 구조적 동시성 요소가 계속 실행되어 취소를 해당하는 구조적 블록으로 격리할 수 있습니다. 예를 들면:

    ```python
    async def make_request_with_timeout():
        try:
            async with asyncio.timeout(1):
                # 시간 제한의 영향을 받는 구조화된 블록:
                await make_request()
                await make_another_request()
        except TimeoutError:
            log("There was a timeout")
        # 시간 제한의 영향을 받지 않는 바깥 코드:
        await unrelated_code()
    ```

    `make_request()`와 `make_another_request()`가 있는 블록은 시간제한으로 인해 취소될 수 있지만, `unrelated_code()`는 시간 초과가 발생하더라도 계속 실행되어야 합니다. 이는 [`uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel")로 구현됩니다. [`TaskGroup`](#asyncio.TaskGroup "asyncio.TaskGroup") 컨텍스트 관리자도 비슷한 방식으로 [`uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel")을 사용합니다.

    최종 사용자 코드가 어떤 이유로 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 잡아 취소를 억제한다면, 취소 상태를 제거하기 위해 이 메서드를 호출해야 합니다.

    이 메서드가 취소 횟수를 0으로 감소시키면, 이전 [`cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel") 호출이 태스크로 [`CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 던지도록 준비했는지 확인합니다. 아직 던져지지 않았다면, 그 준비는 (내부 `_must_cancel` 플래그를 재설정하여) 철회됩니다.

  버전 3.13에서 변경: 0에 도달하면 계류 중인 취소 요청을 철회하도록 변경되었습니다.

  **cancelling()**
    이 Task에 대한 계류 중인 취소 요청의 수, 즉 [`cancel()`](#asyncio.Task.cancel "asyncio.Task.cancel") 호출 수에서 [`uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel") 호출 수를 뺀 값을 반환합니다.

    이 숫자가 0보다 크지만 Task가 아직 실행 중이면, [`cancelled()`](#asyncio.Task.cancelled "asyncio.Task.cancelled")는 여전히 `False`를 반환합니다. 이 숫자는 [`uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel")을 호출하여 낮출 수 있고, 취소 요청이 0으로 내려가면 결국 태스크가 취소되지 않을 수 있기 때문입니다.

    이 메서드는 asyncio 내부에서 사용되며 최종 사용자 코드에서 사용할 것으로 기대되지 않습니다. 자세한 내용은 [`uncancel()`](#asyncio.Task.uncancel "asyncio.Task.uncancel")을 참조하세요.

    버전 3.11에 추가.
