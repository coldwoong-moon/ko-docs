<!-- 원문: https://docs.python.org/3.15/library/asyncio-runner.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 실행기

**소스 코드:** [Lib/asyncio/runners.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/runners.py)

이 절에서는 asyncio 코드를 실행하기 위한 고수준 asyncio 프리미티브를 설명합니다.

이들은 흔히 널리 쓰이는 시나리오에서 비동기 코드 사용을 단순화하기 위해 [이벤트 루프](asyncio-eventloop.md#asyncio-event-loop) 위에 구축되었습니다.

- [asyncio 프로그램 실행하기](#running-an-asyncio-program)
- [실행기 컨텍스트 관리자](#runner-context-manager)
- [키보드 인터럽트 처리하기](#handling-keyboard-interruption)

## [asyncio 프로그램 실행하기](#id2)

**asyncio.run(*coro*, *, *debug=None*, *loop_factory=None*)**
  asyncio 이벤트 루프에서 *coro*를 실행하고 결과를 반환합니다.

  인자는 모든 어웨이터블 객체가 될 수 있습니다.

  이 함수는 어웨이터블을 실행하고, asyncio 이벤트 루프의 관리, *비동기 제너레이터의 파이널라이즈*, 그리고 실행기(executor)를 닫는 일을 처리합니다.

  같은 스레드에서 다른 asyncio 이벤트 루프가 실행 중일 때는 이 함수를 호출할 수 없습니다.

  *debug*가 `True`이면, 이벤트 루프가 디버그 모드로 실행됩니다. `False`는 디버그 모드를 명시적으로 비활성화합니다. `None`은 전역 [디버그 모드](asyncio-dev.md#asyncio-debug-mode) 설정을 따르기 위해 사용됩니다.

  *loop_factory*가 `None`이 아니면, 새 이벤트 루프를 만드는 데 사용됩니다; 그렇지 않으면 [`asyncio.new_event_loop()`](asyncio-eventloop.md#asyncio.new_event_loop "asyncio.new_event_loop")가 사용됩니다. 루프는 마지막에 닫힙니다. 이 함수는 asyncio 프로그램의 메인 진입점으로 사용해야 하며, 이상적으로는 한 번만 호출해야 합니다. 정책 대신 *loop_factory*를 사용하여 이벤트 루프를 구성하는 것이 좋습니다. [`asyncio.EventLoop`](asyncio-eventloop.md#asyncio.EventLoop "asyncio.EventLoop")를 전달하면 정책 시스템 없이 asyncio를 실행할 수 있습니다.

  실행기에는 종료하는 데 5분의 시간제한이 주어집니다. 실행기가 그 시간 안에 완료되지 않으면, 경고가 발생하고 실행기가 닫힙니다.

  예:

  ```python
  async def main():
      await asyncio.sleep(1)
      print('hello')

  asyncio.run(main())
  ```

  버전 3.7에 추가.

  버전 3.9에서 변경: [`loop.shutdown_default_executor()`](asyncio-eventloop.md#asyncio.loop.shutdown_default_executor "asyncio.loop.shutdown_default_executor")를 사용하도록 갱신되었습니다.

  버전 3.10에서 변경: 전역 디버그 모드 설정을 따르기 위해 *debug*는 기본적으로 `None`입니다.

  버전 3.12에서 변경: *loop_factory* 매개변수가 추가되었습니다.

  버전 3.14에서 변경: *coro*는 모든 어웨이터블 객체가 될 수 있습니다.

  참고

  `asyncio` 정책 시스템은 폐지되었으며 파이썬 3.16에서 제거될 예정입니다; 그때부터는 이벤트 루프를 구성하는 데 명시적인 *loop_factory*가 필요합니다.

## [실행기 컨텍스트 관리자](#id3)

**class asyncio.Runner(*, *debug=None*, *loop_factory=None*)**
  같은 컨텍스트에서 *여러* 비동기 함수 호출을 단순화하는 컨텍스트 관리자.

  때로는 여러 최상위 비동기 함수를 같은 [이벤트 루프](asyncio-eventloop.md#asyncio-event-loop)와 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")에서 호출해야 합니다.

  *debug*가 `True`이면, 이벤트 루프가 디버그 모드로 실행됩니다. `False`는 디버그 모드를 명시적으로 비활성화합니다. `None`은 전역 [디버그 모드](asyncio-dev.md#asyncio-debug-mode) 설정을 따르기 위해 사용됩니다.

  *loop_factory*는 루프 생성을 재정의하는 데 사용할 수 있습니다. 만들어진 루프를 현재 루프로 설정하는 것은 *loop_factory*의 책임입니다. 기본적으로 *loop_factory*가 `None`이면 [`asyncio.new_event_loop()`](asyncio-eventloop.md#asyncio.new_event_loop "asyncio.new_event_loop")가 사용되고 [`asyncio.set_event_loop()`](asyncio-eventloop.md#asyncio.set_event_loop "asyncio.set_event_loop")로 현재 이벤트 루프로 설정됩니다.

  기본적으로, [`asyncio.run()`](#asyncio.run "asyncio.run") 예제는 실행기를 사용하여 다시 작성할 수 있습니다:

  ```python
  async def main():
      await asyncio.sleep(1)
      print('hello')

  with asyncio.Runner() as runner:
      runner.run(main())
  ```

  버전 3.11에 추가.

  **run(*coro*, *, *context=None*)**
    내장된 이벤트 루프에서 *coro*를 실행합니다.

    인자는 모든 어웨이터블 객체가 될 수 있습니다.

    인자가 코루틴이면, 태스크로 감쌉니다.

    선택적 키워드 전용 *context* 인자를 사용하면 코드가 실행될 사용자 정의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")를 지정할 수 있습니다. context가 `None`이면 실행기의 기본 컨텍스트가 사용됩니다.

    어웨이터블의 결과를 반환하거나 예외를 발생시킵니다.

    같은 스레드에서 다른 asyncio 이벤트 루프가 실행 중일 때는 이 함수를 호출할 수 없습니다.

    버전 3.14에서 변경: *coro*는 모든 어웨이터블 객체가 될 수 있습니다.

  **close()**
    실행기를 닫습니다.

    비동기 제너레이터를 파이널라이즈하고, 기본 실행기(executor)를 종료하고, 이벤트 루프를 닫고, 내장된 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")를 해제합니다.

  **get_loop()**
    실행기 인스턴스와 연결된 이벤트 루프를 반환합니다.

  참고

  [`Runner`](#asyncio.Runner "asyncio.Runner")는 지연 초기화 전략을 사용하며, 생성자는 하부의 저수준 구조를 초기화하지 않습니다.

  내장된 *loop*와 *context*는 [`with`](../reference/compound_stmts.md#with) 본문에 진입할 때 또는 [`run()`](#asyncio.run "asyncio.run")이나 [`get_loop()`](#asyncio.Runner.get_loop "asyncio.Runner.get_loop")를 처음 호출할 때 만들어집니다.

## [키보드 인터럽트 처리하기](#id4)

버전 3.11에 추가.

`Ctrl`-`C`로 [`signal.SIGINT`](signal.md#signal.SIGINT "signal.SIGINT")가 발생하면, 기본적으로 메인 스레드에서 [`KeyboardInterrupt`](../builtins/exceptions.md#KeyboardInterrupt "KeyboardInterrupt") 예외가 발생합니다. 하지만 이것은 asyncio 내부를 인터럽트하여 프로그램이 종료되지 못하고 멈추게 할 수 있기 때문에 [`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")에서는 제대로 동작하지 않습니다.

이 문제를 완화하기 위해, [`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")는 [`signal.SIGINT`](signal.md#signal.SIGINT "signal.SIGINT")를 다음과 같이 처리합니다:

1. [`asyncio.Runner.run()`](#asyncio.Runner.run "asyncio.Runner.run")은 사용자 코드가 실행되기 전에 사용자 정의 [`signal.SIGINT`](signal.md#signal.SIGINT "signal.SIGINT") 처리기를 설치하고 함수를 빠져나올 때 제거합니다.
2. [`Runner`](#asyncio.Runner "asyncio.Runner")는 전달된 코루틴을 실행하기 위한 메인 태스크를 만듭니다.
3. `Ctrl`-`C`로 [`signal.SIGINT`](signal.md#signal.SIGINT "signal.SIGINT")가 발생하면, 사용자 정의 시그널 처리기는 [`asyncio.Task.cancel()`](asyncio-task.md#asyncio.Task.cancel "asyncio.Task.cancel")을 호출하여 메인 태스크를 취소하고, 이는 메인 태스크 안에서 [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError")를 발생시킵니다. 그러면 파이썬 스택이 되감기며, `try/except`와 `try/finally` 블록을 자원 정리에 사용할 수 있습니다. 메인 태스크가 취소된 후, [`asyncio.Runner.run()`](#asyncio.Runner.run "asyncio.Runner.run")은 [`KeyboardInterrupt`](../builtins/exceptions.md#KeyboardInterrupt "KeyboardInterrupt")를 발생시킵니다.
4. 사용자가 [`asyncio.Task.cancel()`](asyncio-task.md#asyncio.Task.cancel "asyncio.Task.cancel")로 인터럽트할 수 없는 빡빡한 루프를 작성할 수도 있습니다. 이 경우 두 번째로 뒤따르는 `Ctrl`-`C`는 메인 태스크를 취소하지 않고 즉시 [`KeyboardInterrupt`](../builtins/exceptions.md#KeyboardInterrupt "KeyboardInterrupt")를 발생시킵니다.
