<!-- 원문: https://docs.python.org/3.15/library/asyncio-eventloop.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 이벤트 루프

**소스 코드:** [Lib/asyncio/events.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/events.py), [Lib/asyncio/base_events.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/base_events.py)

---

머리말

이벤트 루프는 모든 asyncio 응용 프로그램의 핵심입니다. 이벤트 루프는 비동기 태스크 및 콜백을 실행하고 네트워크 IO 연산을 수행하며 자식 프로세스를 실행합니다.

응용 프로그램 개발자는 일반적으로 [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run")과 같은 고수준의 asyncio 함수를 사용해야 하며, 루프 객체를 참조하거나 메서드를 호출할 필요가 거의 없습니다. 이 절은 주로 이벤트 루프 동작을 세부적으로 제어해야 하는 저수준 코드, 라이브러리 및 프레임워크의 작성자를 대상으로 합니다.

이벤트 루프 얻기

다음 저수준 함수를 사용하여 이벤트 루프를 가져오거나 설정하거나 만들 수 있습니다.:

**asyncio.get_running_loop()**
  현재 OS 스레드에서 실행 중인 이벤트 루프를 반환합니다.

  실행 중인 이벤트 루프가 없으면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다.

  이 함수는 코루틴이나 콜백에서만 호출할 수 있습니다.

  버전 3.7에 추가.

**asyncio.get_event_loop()**
  현재의 이벤트 루프를 가져옵니다.

  코루틴이나 콜백(예를 들어 call_soon이나 유사한 API로 예약된)에서 호출되면, 이 함수는 항상 실행 중인 이벤트 루프를 반환합니다.

  실행 중인 이벤트 루프가 설정되어 있지 않으면, 이 함수는 `get_event_loop_policy().get_event_loop()` 호출의 결과를 반환합니다.

  이 함수는 (특히 사용자 정의 이벤트 루프 정책을 사용할 때) 다소 복잡한 동작을 하므로, 코루틴과 콜백에서 [`get_event_loop()`](#asyncio.get_event_loop "asyncio.get_event_loop")보다 [`get_running_loop()`](#asyncio.get_running_loop "asyncio.get_running_loop") 함수를 사용하는 것이 좋습니다.

  위에서 언급된 바와 같이, 이 저수준 함수를 사용하여 수동으로 이벤트 루프를 만들고 닫는 대신, 고수준 [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run") 함수를 사용하는 것을 고려하십시오.

  버전 3.14에서 변경: 현재 이벤트 루프가 없으면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다.

  참고

  `asyncio` 정책 시스템은 폐지되었으며 파이썬 3.16에서 제거될 예정입니다; 그때부터 이 함수는 현재 실행 중인 이벤트 루프가 있으면 그것을 반환하고, 그렇지 않으면 [`set_event_loop()`](#asyncio.set_event_loop "asyncio.set_event_loop")로 설정된 루프를 반환합니다.

**asyncio.set_event_loop(*loop*)**
  *loop*를 현재 OS 스레드의 현재 이벤트 루프로 설정합니다.

**asyncio.new_event_loop()**
  새 이벤트 루프 객체를 만들고 반환합니다.

[`get_event_loop()`](#asyncio.get_event_loop "asyncio.get_event_loop"), [`set_event_loop()`](#asyncio.set_event_loop "asyncio.set_event_loop") 및 [`new_event_loop()`](#asyncio.new_event_loop "asyncio.new_event_loop") 함수의 동작은 [사용자 정의 이벤트 루프 정책 설정](asyncio-policy.md#asyncio-policies)에 의해 변경될 수 있음에 유의하십시오.

목차

이 설명서 페이지는 다음과 같은 절로 구성됩니다:

- [이벤트 루프 메서드](#event-loop-methods) 절은 이벤트 루프 API의 레퍼런스 설명서입니다.
- [콜백 핸들](#callback-handles) 절은 [`loop.call_soon()`](#asyncio.loop.call_soon "asyncio.loop.call_soon") 및 [`loop.call_later()`](#asyncio.loop.call_later "asyncio.loop.call_later")와 같은 예약 메서드에서 반환된 [`Handle`](#asyncio.Handle "asyncio.Handle") 및 [`TimerHandle`](#asyncio.TimerHandle "asyncio.TimerHandle") 인스턴스를 설명합니다.
- [서버 객체](#server-objects) 절은 [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server")와 같은 이벤트 루프 메서드에서 반환되는 형을 설명합니다.
- [이벤트 루프 구현](#event-loop-implementations) 절은 [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop") 및 [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop") 클래스를 설명합니다.
- [예제](#examples) 절에서는 일부 이벤트 루프 API로 작업하는 방법을 보여줍니다.

## 이벤트 루프 메서드

이벤트 루프에는 다음과 같은 **저수준** API가 있습니다:

- [루프 실행 및 중지](#running-and-stopping-the-loop)
- [콜백 예약하기](#scheduling-callbacks)
- [지연된 콜백 예약](#scheduling-delayed-callbacks)
- [퓨처와 태스크 만들기](#creating-futures-and-tasks)
- [네트워크 연결 열기](#opening-network-connections)
- [네트워크 서버 만들기](#creating-network-servers)
- [파일 전송](#transferring-files)
- [TLS 업그레이드](#tls-upgrade)
- [파일 기술자 관찰하기](#watching-file-descriptors)
- [소켓 객체로 직접 작업하기](#working-with-socket-objects-directly)
- [DNS](#dns)
- [파이프로 작업하기](#working-with-pipes)
- [유닉스 시그널](#unix-signals)
- [스레드 또는 프로세스 풀에서 코드를 실행하기](#executing-code-in-thread-or-process-pools)
- [에러 처리 API](#error-handling-api)
- [디버그 모드 활성화](#enabling-debug-mode)
- [서브 프로세스 실행하기](#running-subprocesses)

### [루프 실행 및 중지](#id2)

**loop.run_until_complete(*future*)**
  *future*([`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")의 인스턴스)가 완료할 때까지 실행합니다.

  인자가 [코루틴 객체](asyncio-task.md#coroutine) 면, [`asyncio.Task`](asyncio-task.md#asyncio.Task "asyncio.Task")로 실행되도록 묵시적으로 예약 됩니다.

  퓨처의 결과를 반환하거나 퓨처의 예외를 일으킵니다.

**loop.run_forever()**
  [`stop()`](#asyncio.loop.stop "asyncio.loop.stop")가 호출될 때까지 이벤트 루프를 실행합니다.

  [`run_forever()`](#asyncio.loop.run_forever "asyncio.loop.run_forever") 가 호출되기 전에 [`stop()`](#asyncio.loop.stop "asyncio.loop.stop") 이 호출되었으면, 루프는 시간제한 0으로 I/O 셀렉터를 한 번 폴링하고, I/O 이벤트에 따라 예약된 모든 콜백(과 이미 예약된 것들)을 실행한 다음 종료합니다.

  만약 [`stop()`](#asyncio.loop.stop "asyncio.loop.stop") 이 [`run_forever()`](#asyncio.loop.run_forever "asyncio.loop.run_forever") 가 실행 중일 때 호출되면, 루프는 현재 걸려있는 콜백들을 실행한 다음 종료합니다. 콜백에 의해 예약되는 새 콜백은 이 경우 실행되지 않습니다; 대신 그것들은 다음에 `run_forever()`나 [`run_until_complete()`](#asyncio.loop.run_until_complete "asyncio.loop.run_until_complete")가 호출될 때 실행됩니다.

**loop.stop()**
  이벤트 루프를 중지합니다.

**loop.is_running()**
  이벤트 루프가 현재 실행 중이면 `True` 를 반환합니다.

**loop.is_closed()**
  이벤트 루프가 닫혔으면 `True` 를 반환합니다.

**loop.close()**
  이벤트 루프를 닫습니다.

  이 함수를 호출할 때 루프는 반드시 실행 중이지 않아야 합니다. 계류 중인 모든 콜백을 버립니다.

  이 메서드는 모든 큐를 비우고 실행기를 종료하지만, 실행기가 완료할 때까지 기다리지 않습니다.

  이 메서드는 멱등적(itempotent)이고 되돌릴 수 없습니다. 이벤트 루프가 닫힌 후에 다른 메서드를 호출해서는 안 됩니다.

**async loop.shutdown_asyncgens()**
  현재 열려있는 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 객체를 모두 [`aclose()`](../builtins/stdtypes.md#agen.aclose "agen.aclose") 호출로 닫도록 예약 합니다. 이 메서드를 호출한 후에는, 새 비동기 생성기가 이터레이트 되면 이벤트 루프에서 경고를 보냅니다. 예약된 모든 비동기 제너레이터를 신뢰성 있게 종료하는 데 사용해야 합니다.

  [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run")가 사용될 때 이 함수를 호출할 필요는 없다는 점에 유의하세요.

  예:

  ```python
  try:
      loop.run_forever()
  finally:
      loop.run_until_complete(loop.shutdown_asyncgens())
      loop.close()
  ```

  버전 3.6에 추가.

**async loop.shutdown_default_executor(*timeout=None*)**
  기본 실행기의 닫힘을 예약하고 [`ThreadPoolExecutor`](concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")의 모든 스레드가 조인(join)될 때까지 기다립니다. 이 메서드가 호출된 후, [`loop.run_in_executor()`](#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor")로 기본 실행기를 사용하면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다.

  *timeout* 매개변수는 실행기가 조인을 완료하는 데 주어지는 시간([`float`](../builtins/functions.md#float "float") 초)을 지정합니다. 기본값인 `None`에서는, 실행기에 무제한의 시간이 허용됩니다.

  *timeout*에 도달하면, [`RuntimeWarning`](../builtins/exceptions.md#RuntimeWarning "RuntimeWarning")이 발생하고 스레드가 조인을 완료하기를 기다리지 않고 기본 실행기가 종료됩니다.

  참고

  [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run")을 사용할 때는 이 메서드를 호출하지 마세요. 후자가 기본 실행기 종료를 자동으로 처리합니다.

  버전 3.9에 추가.

  버전 3.12에서 변경: *timeout* 매개 변수가 추가되었습니다.

### [콜백 예약하기](#id3)

**loop.call_soon(*callback*, args*, *context=None*)**
  이벤트 루프의 다음 이터레이션 때 *args* 인자로 호출할 *callback* [콜백](../glossary.md#term-callback)을 예약합니다.

  [`asyncio.Handle`](#asyncio.Handle "asyncio.Handle") 인스턴스를 반환하는데, 나중에 콜백을 취소하는 데 사용할 수 있습니다.

  콜백은 등록된 순서대로 호출됩니다. 각 콜백은 정확히 한 번 호출됩니다.

  선택적인 키워드 전용 *context* 인자는 *callback* 을 실행할 사용자 정의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context") 를 지정합니다. *context* 가 제공되지 않을 때, 콜백은 현재 컨텍스트를 사용합니다.

  [`call_soon_threadsafe()`](#asyncio.loop.call_soon_threadsafe "asyncio.loop.call_soon_threadsafe")와 달리, 이 메서드는 스레드 안전하지 않습니다.

**loop.call_soon_threadsafe(*callback*, args*, *context=None*)**
  스레드 안전한 [`call_soon()`](#asyncio.loop.call_soon "asyncio.loop.call_soon") 변형입니다. `call_soon()`은 스레드 안전하지 않기 때문에, 다른 스레드에서 콜백을 예약할 때, *반드시* 이 함수를 사용해야 합니다.

  이 함수는 재진입 컨텍스트나 시그널 처리기에서 안전하게 호출할 수 있지만, 그러한 컨텍스트에서 반환된 핸들을 사용하는 것은 안전하지도 유익하지도 않습니다.

  닫힌 루프에서 호출되면 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다. 이는 메인 응용 프로그램이 종료되는 중일 때 보조 스레드에서 발생할 수 있습니다.

  설명서의 [동시성과 다중 스레딩](asyncio-dev.md#asyncio-multithreading) 절을 참고하십시오.

  버전 3.7에서 변경: *context* 키워드 전용 매개 변수가 추가되었습니다. 자세한 정보는 [**PEP 567**](https://peps.python.org/pep-0567/)을 보십시오.

참고

대부분 [`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 예약 함수는 키워드 인자 전달을 허용하지 않습니다. 그렇게 하려면 [`functools.partial()`](functools.md#functools.partial "functools.partial")을 사용하십시오:

```python
# "print("Hello", flush=True)" 를 예약합니다
loop.call_soon(
    functools.partial(print, "Hello", flush=True))
```

asyncio는 디버그 및 오류 메시지에서 partial 객체를 더욱 잘 표시할 수 있으므로, partial 객체를 사용하는 것이 람다를 사용하는 것보다 편리합니다.

### [지연된 콜백 예약](#id4)

이벤트 루프는 콜백 함수가 미래의 어떤 시점에서 호출되도록 예약하는 메커니즘을 제공합니다. 이벤트 루프는 단조 시계를 사용하여 시간을 추적합니다.

**loop.call_later(*delay*, *callback*, args*, *context=None*)**
  지정된 *delay* 초 (int 또는 float) 뒤에 *callback* 이 호출되도록 예약합니다.

  [`asyncio.TimerHandle`](#asyncio.TimerHandle "asyncio.TimerHandle") 의 인스턴스가 반환되는데, 콜백을 취소하는 데 사용할 수 있습니다.

  *callback* 은 정확히 한번 호출됩니다. 두 콜백이 정확히 같은 시간에 예약되면, 어떤 것이 먼저 호출되는지는 정의되지 않습니다.

  선택적 위치 *args*는 콜백이 호출될 때 콜백에 전달됩니다. *callback*에 [키워드 인자를 전달하려면](#asyncio-pass-keywords) [`functools.partial()`](functools.md#functools.partial "functools.partial")을 사용하세요.

  선택적인 키워드 전용 *context* 인자는 *callback* 을 실행할 사용자 정의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context") 를 지정할 수 있게 합니다. *context* 가 제공되지 않을 때는 현재 컨텍스트가 사용됩니다.

  참고

  성능을 위해, [`loop.call_later()`](#asyncio.loop.call_later "asyncio.loop.call_later")로 예약된 콜백은 최대 시계 해상도 한 단위만큼 일찍 실행될 수 있습니다 (`time.get_clock_info('monotonic').resolution`을 참조하세요).

  버전 3.7에서 변경: *context* 키워드 전용 매개 변수가 추가되었습니다. 자세한 정보는 [**PEP 567**](https://peps.python.org/pep-0567/)을 보십시오.

  버전 3.8에서 변경: 파이썬 3.7 및 이전 버전에서 기본 이벤트 루프 구현을 사용할 때, *delay*는 하루를 초과할 수 없었습니다. 이 문제는 파이썬 3.8에서 수정되었습니다.

**loop.call_at(*when*, *callback*, args*, *context=None*)**
  지정된 절대 타임스탬프 *when*(int 또는 float)에 *callback* 이 호출되도록 예약합니다. [`loop.time()`](#asyncio.loop.time "asyncio.loop.time") 과 같은 시간 참조를 사용하십시오.

  이 메서드의 동작은 [`call_later()`](#asyncio.loop.call_later "asyncio.loop.call_later")와 같습니다.

  [`asyncio.TimerHandle`](#asyncio.TimerHandle "asyncio.TimerHandle") 의 인스턴스가 반환되는데, 콜백을 취소하는 데 사용할 수 있습니다.

  참고

  성능을 위해, [`loop.call_at()`](#asyncio.loop.call_at "asyncio.loop.call_at")으로 예약된 콜백은 최대 시계 해상도 한 단위만큼 일찍 실행될 수 있습니다 (`time.get_clock_info('monotonic').resolution`을 참조하세요).

  버전 3.7에서 변경: *context* 키워드 전용 매개 변수가 추가되었습니다. 자세한 정보는 [**PEP 567**](https://peps.python.org/pep-0567/)을 보십시오.

  버전 3.8에서 변경: 파이썬 3.7 및 이전 버전에서 기본 이벤트 루프 구현을 사용할 때, *when*와 현재 시각의 차이는 하루를 초과할 수 없었습니다. 이 문제는 파이썬 3.8에서 수정되었습니다.

**loop.time()**
  이벤트 루프의 내부 단조 시계에 따라, [`float`](../builtins/functions.md#float "float") 값으로 현재 시각을 반환합니다.

참고

버전 3.8에서 변경: 파이썬 3.7 및 이전 버전에서 제한 시간(상대적인 *delay* 나 절대적인 *when*)은 1일을 초과하지 않아야 했습니다. 이 문제는 파이썬 3.8에서 수정되었습니다.

더 보기

[`asyncio.sleep()`](asyncio-task.md#asyncio.sleep "asyncio.sleep") 함수.

### [퓨처와 태스크 만들기](#id5)

**loop.create_future()**
  이벤트 루프에 연결된 [`asyncio.Future`](asyncio-future.md#asyncio.Future "asyncio.Future") 객체를 만듭니다.

  이것이 asyncio에서 퓨처를 만드는 데 선호되는 방법입니다. 이렇게 하면 제삼자 이벤트 루프가 Future 객체의 다른 구현(더 나은 성능이나 계측(instrumentation))을 제공할 수 있습니다

  버전 3.5.2에 추가.

**loop.create_task(*coro*, *, *name=None*, *context=None*, *eager_start=None*, *kwargs*)**
  [코루틴](asyncio-task.md#coroutine) *coro*의 실행을 예약합니다. [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 객체를 반환합니다.

  제삼자 이벤트 루프는 상호 운용성을 위해 자신만의 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 의 서브 클래스를 사용할 수 있습니다. 이 경우, 결과 형은 `Task` 의 서브 클래스입니다.

  전체 함수 서명은 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 생성자(또는 팩토리)의 서명과 거의 같습니다 - 이 함수에 대한 모든 키워드 인자는 그 인터페이스로 전달됩니다.

  *name* 인자가 제공되고 `None`이 아니면, [`Task.set_name()`](asyncio-task.md#asyncio.Task.set_name "asyncio.Task.set_name")을 사용하여 태스크의 이름으로 설정됩니다.

  선택적인 키워드 전용 *context* 인자는 *coro* 를 실행할 사용자 정의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context") 를 지정할 수 있게 합니다. *context* 가 제공되지 않을 때는 현재 컨텍스트 사본이 만들어집니다.

  선택적 키워드 전용 *eager_start* 인자를 사용하면 태스크를 create_task 호출 중에 즉시(eagerly) 실행할지, 아니면 나중에 예약할지 지정할 수 있습니다. *eager_start*를 전달하지 않으면 [`loop.set_task_factory()`](#asyncio.loop.set_task_factory "asyncio.loop.set_task_factory")로 설정한 모드가 사용됩니다.

  버전 3.8에서 변경: *name* 매개 변수가 추가되었습니다.

  버전 3.11에서 변경: *context* 매개 변수가 추가되었습니다.

  버전 3.13.3에서 변경: `name`과 `context`를 포함한 임의의 추가 매개변수를 전달하는 `kwargs`가 추가되었습니다.

  버전 3.13.4에서 변경: *name*과 *context*를 (None인 경우) 전달하는 변경 사항을 되돌렸지만, 다른 임의의 키워드 인자는 여전히 전달합니다 (3.13.3과의 과거 호환성을 깨뜨리지 않기 위해).

  버전 3.14에서 변경: 이제 모든 *kwargs*가 전달됩니다. *eager_start* 매개변수는 즉시 태스크 팩토리에서 작동합니다.

**loop.set_task_factory(*factory*)**
  [`loop.create_task()`](#asyncio.loop.create_task "asyncio.loop.create_task") 에 의해 사용되는 태스크 팩토리를 설정합니다.

  *factory* 가 `None` 이면 기본 태스크 팩토리가 설정됩니다. 그렇지 않으면, *factory* 는 반드시 *콜러블* 이어야 하고, `\ (loop, coro, **kwargs)` 과 일치하는 서명을 가져야 합니다. 여기서 *loop* 는 활성 이벤트 루프에 대한 참조가 되고, *coro* 는 코루틴 객체가 됩니다. 콜러블은 모든 *kwargs* 를 전달해야 하며, [`asyncio.Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 호환 객체를 반환해야 합니다.

  버전 3.13.3에서 변경: 모든 *kwargs*를 [`asyncio.Task`](asyncio-task.md#asyncio.Task "asyncio.Task")로 전달해야 합니다.

  버전 3.13.4에서 변경: *name*은 더는 태스크 팩토리에 전달되지 않습니다. *context*가 `None`이면 더는 태스크 팩토리에 전달되지 않습니다.

  버전 3.14에서 변경: 이제 *name*과 *context*가 다시 무조건 태스크 팩토리에 전달됩니다.

**loop.get_task_factory()**
  태스크 팩토리를 반환하거나, 기본값이 사용 중이면 `None` 을 반환합니다.

### [네트워크 연결 열기](#id6)

**async loop.create_connection(*protocol_factory*, *host=None*, *port=None*, *, *ssl=None*, *family=0*, *proto=0*, *flags=0*, *sock=None*, *local_addr=None*, *server_hostname=None*, *ssl_handshake_timeout=None*, *ssl_shutdown_timeout=None*, *happy_eyeballs_delay=None*, *interleave=None*, *all_errors=False*)**
  주어진 *host* 와 *port*로 지정된 주소로의 스트리밍 트랜스포트 연결을 엽니다.

  소켓 패밀리는 *host*(또는 지정된 경우 *family*)에 따라 [`AF_INET`](socket.md#socket.AF_INET "socket.AF_INET") 또는 [`AF_INET6`](socket.md#socket.AF_INET6 "socket.AF_INET6")일 수 있습니다.

  소켓 유형은 [`SOCK_STREAM`](socket.md#socket.SOCK_STREAM "socket.SOCK_STREAM")이 됩니다.

  *protocol_factory* 는 반드시 [asyncio 프로토콜](asyncio-protocol.md#asyncio-protocol) 구현을 반환하는 콜러블이어야 합니다.

  이 메서드는 백그라운드에서 연결을 맺으려고 시도합니다. 성공하면, `(transport, protocol)` 쌍을 반환합니다.

  하부 연산의 시간순 개요는 다음과 같습니다:

  1. 연결이 맺어지고, 이를 위한 [트랜스포트(transport)](asyncio-protocol.md#asyncio-transport) 가 만들어집니다.
  2. *protocol_factory* 가 인자 없이 호출되고, [프로토콜(protocol)](asyncio-protocol.md#asyncio-protocol) 인스턴스를 반환할 것으로 기대됩니다.
  3. 프로토콜 인스턴스는 [`connection_made()`](asyncio-protocol.md#asyncio.BaseProtocol.connection_made "asyncio.BaseProtocol.connection_made") 메서드를 호출함으로써 트랜스포트와 연결됩니다.
  4. 성공하면 `(transport, protocol)` 튜플이 반환됩니다.

  만들어진 트랜스포트는 구현 의존적인 양방향 스트림입니다.

  다른 인자들:

  - *ssl*: 주어지고 거짓이 아니면, SSL/TLS 트랜스포트가 만들어집니다 (기본적으로는 평범한 TCP 트랜스포트가 만들어집니다). *ssl* 이 [`ssl.SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 객체면, 트랜스포트를 만들 때 이 컨텍스트가 사용됩니다; *ssl* 이 [`True`](../builtins/constants.md#True "True") 면, [`ssl.create_default_context()`](ssl.md#ssl.create_default_context "ssl.create_default_context") 가 반환하는 기본 컨텍스트가 사용됩니다.

    더 보기

    [SSL/TLS 보안 고려 사항](ssl.md#ssl-security)
  - *server_hostname*는 대상 서버의 인증서가 일치될 호스트 이름을 설정하거나 대체합니다. *ssl*이 `None`이 아닐 때만 전달되어야 합니다. 기본적으로 *host* 인자의 값이 사용됩니다. *host* 가 비어 있으면, 기본값이 없고 *server_hostname* 값을 전달해야 합니다. *server_hostname* 이 빈 문자열이면, 호스트 이름 일치가 비활성화됩니다 (이것은 심각한 보안 위험으로, 잠재적인 중간자 공격을 허용하게 됩니다).
  - *family*, *proto*, *flags* 는 *host* 결정을 위해 getaddrinfo() 에 전달할 선택적 주소 패밀리, 프로토콜, 플래그입니다. 주어지면, 이것들은 모두 해당하는 [`socket`](socket.md#module-socket "socket: Low-level networking interface.") 모듈 상수에 대응하는 정수여야 합니다.
  - 주어지면, *happy_eyeballs_delay*는 이 연결에 대해 Happy Eyeballs를 활성화합니다. 다음 시도를 병렬로 시작하기 전에, 연결 시도가 완료되기를 기다리는 시간(초)을 나타내는 부동 소수점 숫자여야 합니다. 이것은 [**RFC 8305**](https://datatracker.ietf.org/doc/html/rfc8305.html)에 정의된 “연결 시도 지연(Connection Attempt Delay)” 입니다. RFC에서 권장하는 적절한 기본값은 `0.25`(250밀리 초)입니다.
  - *interleave*는 호스트 이름이 여러 IP 주소로 해석될 때 주소 재정렬을 제어합니다. `0`이거나 지정되지 않으면, 재정렬이 수행되지 않고, 주소는 [`getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo")에 의해 반환된 순서대로 시도됩니다. 양의 정수가 지정되면, 주소는 주소 패밀리에 의해 인터리브 되고, 주어진 정수는 [**RFC 8305**](https://datatracker.ietf.org/doc/html/rfc8305.html)에 정의된 대로 “첫 번째 주소 패밀리 수(First Address Family Count)”로 해석됩니다. 기본값은 *happy_eyeballs_delay*가 지정되지 않으면 `0`이고, 지정되면 `1`입니다.
  - *sock* 이 주어지면, 트랜스포트가 사용할, 기존의 이미 연결된 [`socket.socket`](socket.md#socket.socket "socket.socket") 객체여야 합니다. *sock* 이 주어지면, *host*, *port*, *family*, *proto*, *flags*, *happy_eyeballs_delay*, *interleave*, *local_addr* 를 지정해서는 안 됩니다.

    참고

    *sock* 인자는 소켓의 소유권을 만들어진 트랜스포트로 이전합니다. 소켓을 닫으려면, 트랜스포트의 [`close()`](asyncio-protocol.md#asyncio.BaseTransport.close "asyncio.BaseTransport.close") 메서드를 호출하세요.
  - *local_addr* 이 주어지면, 소켓을 로컬에 바인드 하는데 사용되는 `(local_host, local_port)` 튜플이어야 합니다. *local_host* 와 *local_port* 는 *host* 및 *port* 와 유사하게 `getaddrinfo()` 를 사용하여 조회됩니다.
  - *ssl_handshake_timeout* 은 (TLS 연결의 경우) 연결을 중단하기 전에 TLS 핸드 셰이크가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `60.0` 초가 사용됩니다.
  - *ssl_shutdown_timeout* 은 연결을 중단하기 전에 SSL 종료가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `30.0` 초가 사용됩니다.
  - *all_errors*는 연결을 만들 수 없을 때 어떤 예외가 발생하는지 결정합니다. 기본적으로, 단일 `Exception`만 발생합니다: 예외가 하나뿐이거나 모든 에러의 메시지가 같으면 첫 번째 예외, 그렇지 않으면 에러 메시지를 결합한 단일 `OSError`입니다. `all_errors`가 `True`이면, 모든 예외를 포함하는 `ExceptionGroup`이 발생합니다 (예외가 하나뿐이더라도).

  버전 3.5에서 변경: [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")에 SSL/TLS에 대한 지원이 추가되었습니다.

  버전 3.6에서 변경: 소켓 옵션 [socket.TCP_NODELAY](socket.md#socket-unix-constants)는 기본적으로 모든 TCP 연결에 대해 설정됩니다.

  버전 3.7에서 변경: *ssl_handshake_timeout* 매개 변수를 추가했습니다.

  버전 3.8에서 변경: *happy_eyeballs_delay*와 *interleave* 매개 변수가 추가되었습니다.

  Happy Eyeballs 알고리즘: 듀얼 스택 호스트의 성공. 서버의 IPv4 경로와 프로토콜이 작동하지만, 서버의 IPv6 경로와 프로토콜은 작동하지 않을 때, 이중 스택 클라이언트 응용 프로그램은 IPv4 전용 클라이언트와 비교하여 상당한 연결 지연이 발생합니다. 이중 스택 클라이언트의 사용자 환경이 더 나빠지기 때문에 바람직하지 않습니다. 이 문서는 이런 사용자가 볼 수 있는 지연을 줄이고 알고리즘에 대한 요구 사항을 지정하고 알고리즘을 제공합니다.

  자세한 정보: <https://datatracker.ietf.org/doc/html/rfc6555>

  버전 3.11에서 변경: *ssl_shutdown_timeout* 매개 변수를 추가했습니다.

  버전 3.12에서 변경: *all_errors*가 추가되었습니다.

  버전 3.15에서 변경: `ssl.check_hostname`이 `True`이고 `server_hostname`이 제공되지 않으면 `ValueError`를 발생시킵니다.

  더 보기

  [`open_connection()`](asyncio-stream.md#asyncio.open_connection "asyncio.open_connection") 함수는 고수준 대안 API입니다. async/await 코드에서 직접 사용할 수 있는 ([`StreamReader`](asyncio-stream.md#asyncio.StreamReader "asyncio.StreamReader"), [`StreamWriter`](asyncio-stream.md#asyncio.StreamWriter "asyncio.StreamWriter")) 쌍을 반환합니다.

**async loop.create_datagram_endpoint(*protocol_factory*, *local_addr=None*, *remote_addr=None*, *, *family=0*, *proto=0*, *flags=0*, *reuse_port=None*, *allow_broadcast=None*, *sock=None*)**
  데이터 그램 연결을 만듭니다.

  소켓 패밀리는 *host*(또는 주어지면 *family*)에 따라 [`AF_INET`](socket.md#socket.AF_INET "socket.AF_INET"), [`AF_INET6`](socket.md#socket.AF_INET6 "socket.AF_INET6") 또는 [`AF_UNIX`](socket.md#socket.AF_UNIX "socket.AF_UNIX")일 수 있습니다.

  소켓 유형은 [`SOCK_DGRAM`](socket.md#socket.SOCK_DGRAM "socket.SOCK_DGRAM")이 됩니다.

  *protocol_factory* 는 반드시 [프로토콜](asyncio-protocol.md#asyncio-protocol) 구현을 반환하는 콜러블이어야 합니다.

  성공하면 `(transport, protocol)` 튜플이 반환됩니다.

  다른 인자들:

  - *local_addr* 이 주어지면, 소켓을 로컬에 바인드 하는 데 사용되는 `(local_host, local_port)` 튜플입니다. *local_host* 와 *local_port* 는 [`getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo")를 사용하여 조회됩니다.

    참고

    윈도우에서, `local_addr=None`으로 proactor 이벤트 루프를 사용할 때 이를 실행하면 `errno.WSAEINVAL`과 함께 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.
  - *remote_addr* 이 주어지면, 소켓을 원격 주소에 연결하는 데 사용되는 `(remote_host, remote_port)` 튜플입니다. *remote_host* 와 *remote_port* 는 [`getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo")를 사용하여 조회됩니다.
  - *family*, *proto*, *flags* 는 *host* 결정을 위해 [`getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo") 에 전달할 선택적 주소 패밀리, 프로토콜, 플래그입니다. 주어지면, 이것들은 모두 해당하는 [`socket`](socket.md#module-socket "socket: Low-level networking interface.") 모듈 상수에 대응하는 정수여야 합니다.
  - *reuse_port* 는 모두 만들 때 이 플래그를 설정하는 한, 이 말단이 다른 기존 말단이 바인드 된 것과 같은 포트에 바인드 되도록 허용하도록 커널에 알려줍니다. 이 옵션은 윈도우나 일부 유닉스에서는 지원되지 않습니다. [socket.SO_REUSEPORT](socket.md#socket-unix-constants) 상수가 정의되어 있지 않으면, 이 기능은 지원되지 않는 것입니다.
  - *allow_broadcast* 는 이 말단이 브로드캐스트 주소로 메시지를 보낼 수 있도록 커널에 알립니다.
  - *sock* 은 트랜스포트가 사용할 소켓 객체로, 기존의 이미 연결된 [`socket.socket`](socket.md#socket.socket "socket.socket") 객체를 사용하기 위해 선택적으로 지정할 수 있습니다. 지정되면 *local_addr* 과 *remote_addr* 를 생략해야 합니다 (반드시 [`None`](../builtins/constants.md#None "None") 이어야 합니다).

    참고

    *sock* 인자는 소켓의 소유권을 만들어진 트랜스포트로 이전합니다. 소켓을 닫으려면, 트랜스포트의 [`close()`](asyncio-protocol.md#asyncio.BaseTransport.close "asyncio.BaseTransport.close") 메서드를 호출하세요.

  [UDP 메아리 클라이언트 프로토콜](asyncio-protocol.md#asyncio-udp-echo-client-protocol) 과 [UDP 메아리 서버 프로토콜](asyncio-protocol.md#asyncio-udp-echo-server-protocol) 예제를 참고하세요.

  버전 3.4.4에서 변경: *family*, *proto*, *flags*, *reuse_address*, *reuse_port*, *allow_broadcast*, *sock* 매개 변수가 추가되었습니다.

  버전 3.8에서 변경: 윈도우에 대한 지원이 추가되었습니다.

  버전 3.8.1에서 변경: *reuse_address* 매개 변수는 더는 지원되지 않습니다, [socket.SO_REUSEADDR](socket.md#socket-unix-constants)를 사용하면 UDP에서 심각한 보안 문제가 발생하기 때문입니다. `reuse_address=True`를 명시적으로 전달하면 예외가 발생합니다.

  UID가 다른 여러 프로세스가 `SO_REUSEADDR`를 사용하여 소켓을 같은 UDP 소켓 주소에 할당하면, 들어오는 패킷이 소켓 간에 무작위로 분산될 수 있습니다.

  지원되는 플랫폼의 경우, *reuse_port*를 유사한 기능의 대체품으로 사용할 수 있습니다. *reuse_port*에서는 [socket.SO_REUSEPORT](socket.md#socket-unix-constants)가 대신 사용되는데, 다른 UID를 가진 프로세스가 같은 소켓 주소에 소켓을 할당하지 못하게 구체적으로 막습니다.

  버전 3.11에서 변경: 파이썬 3.8.1, 3.7.6 및 3.6.10부터 비활성화되었던 *reuse_address* 매개변수가 완전히 제거되었습니다.

**async loop.create_unix_connection(*protocol_factory*, *path=None*, *, *ssl=None*, *sock=None*, *server_hostname=None*, *ssl_handshake_timeout=None*, *ssl_shutdown_timeout=None*)**
  유닉스 연결을 만듭니다.

  소켓 패밀리는 [`AF_UNIX`](socket.md#socket.AF_UNIX "socket.AF_UNIX")가 됩니다; 소켓 유형은 [`SOCK_STREAM`](socket.md#socket.SOCK_STREAM "socket.SOCK_STREAM")이 됩니다.

  성공하면 `(transport, protocol)` 튜플이 반환됩니다.

  *path* 는 유닉스 도메인 소켓의 이름이며, *sock* 매개 변수가 지정되지 않으면 필수입니다. 추상 유닉스 소켓, [`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes"), [`Path`](pathlib.md#pathlib.Path "pathlib.Path") 경로가 지원됩니다.

  이 메서드의 인자에 관한 정보는 [`loop.create_connection()`](#asyncio.loop.create_connection "asyncio.loop.create_connection") 메서드의 설명서를 참조하십시오.

  [가용성](intro.md#availability): Unix.

  버전 3.7에서 변경: *ssl_handshake_timeout* 매개 변수를 추가했습니다. *path* 매개 변수는 이제 [경로류 객체](../glossary.md#term-path-like-object) 가 될 수 있습니다.

  버전 3.11에서 변경: *ssl_shutdown_timeout* 매개 변수를 추가했습니다.

### [네트워크 서버 만들기](#id7)

**async loop.create_server(*protocol_factory*, *host=None*, *port=None*, *, *family=socket.AF_UNSPEC*, *flags=socket.AI_PASSIVE*, *sock=None*, *backlog=100*, *ssl=None*, *reuse_address=None*, *reuse_port=None*, *keep_alive=None*, *ssl_handshake_timeout=None*, *ssl_shutdown_timeout=None*, *start_serving=True*)**
  *host* 주소의 *port* 에서 리스닝하는 TCP 서버(소켓 유형 [`SOCK_STREAM`](socket.md#socket.SOCK_STREAM "socket.SOCK_STREAM"))를 만듭니다.

  [`Server`](#asyncio.Server "asyncio.Server") 객체를 반환합니다.

  인자:

  - *protocol_factory* 는 반드시 [프로토콜](asyncio-protocol.md#asyncio-protocol) 구현을 반환하는 콜러블이어야 합니다.
  - *host* 매개 변수는 서버가 리스닝할 위치를 결정하는 여러 형으로 설정할 수 있습니다.:

    - *host*가 문자열이면, TCP 서버는 *host*로 지정된 단일 네트워크 인터페이스에 바인딩 됩니다.
    - *host*가 문자열의 시퀀스면, TCP 서버는 시퀀스로 지정된 모든 네트워크 인터페이스에 바인딩 됩니다.
    - *host*가 빈 문자열이거나 `None`이면, 모든 인터페이스가 사용되는 것으로 가정하고, 여러 소켓의 리스트가 반환됩니다 (대체로 IPv4 하나와 IPv6 하나).
  - *port* 매개변수를 설정하여 서버가 수신 대기해야 하는 포트를 지정할 수 있습니다. `0` 또는 `None`(기본값)이면, 사용되지 않는 임의의 포트가 선택됩니다 (*host*가 여러 네트워크 인터페이스로 해석되면, 인터페이스마다 다른 임의의 포트가 선택됩니다).
  - *family* 는 [`socket.AF_INET`](socket.md#socket.AF_INET "socket.AF_INET") 또는 [`AF_INET6`](socket.md#socket.AF_INET6 "socket.AF_INET6") 중 하나로 설정되어, 소켓이 IPv4 또는 IPv6을 사용하게 할 수 있습니다. 설정되지 않으면, *family* 는 호스트 이름에 의해 결정됩니다(기본값 [`AF_UNSPEC`](socket.md#socket.AF_UNSPEC "socket.AF_UNSPEC")).
  - *flags* 은 [`getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo")를 위한 비트 마스크입니다.
  - *sock* 은 기존 소켓 객체를 사용하기 위해 선택적으로 지정할 수 있습니다. 지정되면, *host* 및 *port* 는 지정할 수 없습니다.

    참고

    *sock* 인자는 소켓의 소유권을 만들어진 서버로 이전합니다. 소켓을 닫으려면, 서버의 [`close()`](#asyncio.Server.close "asyncio.Server.close") 메서드를 호출하세요.
  - *backlog* 는 [`listen()`](socket.md#socket.socket.listen "socket.socket.listen") 으로 전달되는 최대 대기 연결 수 입니다 (기본값은 100).
  - *ssl* 을 [`SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 인스턴스로 설정하면, 들어오는 연결에 TLS를 사용합니다.
  - *reuse_address* 는, 일반적인 시간제한이 만료될 때까지 기다리지 않고, `TIME_WAIT` 상태의 로컬 소켓을 재사용하도록 커널에 알려줍니다. 지정하지 않으면 유닉스에서 자동으로 `True` 로 설정됩니다.
  - *reuse_port* 는 모두 만들 때 이 플래그를 설정하는 한, 이 말단이 다른 기존 말단이 바인드 된 것과 같은 포트에 바인드 되도록 허용하도록 커널에 알려줍니다. 이 옵션은 윈도우에서 지원되지 않습니다.
  - *keep_alive*를 `True`로 설정하면 메시지의 주기적인 전송을 활성화하여 연결을 활성 상태로 유지합니다.

  버전 3.13에서 변경: *keep_alive* 매개 변수가 추가되었습니다.

  - *ssl_handshake_timeout* 은 (TLS 서버의 경우) 연결을 중단하기 전에 TLS 핸드 셰이크가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `60.0` 초가 사용됩니다.
  - *ssl_shutdown_timeout* 은 연결을 중단하기 전에 SSL 종료가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `30.0` 초가 사용됩니다.
  - *start_serving* 을 `True` (기본값) 로 설정하면, 생성된 서버가 즉시 연결을 받아들입니다. `False` 로 설정되면, 사용자는 서버가 연결을 받기 시작하도록 [`Server.start_serving()`](#asyncio.Server.start_serving "asyncio.Server.start_serving") 이나 [`Server.serve_forever()`](#asyncio.Server.serve_forever "asyncio.Server.serve_forever")를 await 해야 합니다.

  버전 3.5에서 변경: [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")에 SSL/TLS에 대한 지원이 추가되었습니다.

  버전 3.5.1에서 변경: *host* 매개 변수는 문자열의 시퀀스가 될 수 있습니다.

  버전 3.6에서 변경: *ssl_handshake_timeout* 과 *start_serving* 매개 변수를 추가했습니다. 소켓 옵션 [socket.TCP_NODELAY](socket.md#socket-unix-constants)는 기본적으로 모든 TCP 연결에 대해 설정됩니다.

  버전 3.11에서 변경: *ssl_shutdown_timeout* 매개 변수를 추가했습니다.

  더 보기

  [`start_server()`](asyncio-stream.md#asyncio.start_server "asyncio.start_server") 함수는 async/await 코드에서 사용할 수 있는 [`StreamReader`](asyncio-stream.md#asyncio.StreamReader "asyncio.StreamReader") 및 [`StreamWriter`](asyncio-stream.md#asyncio.StreamWriter "asyncio.StreamWriter") 쌍을 반환하는 고수준의 대체 API입니다.

**async loop.create_unix_server(*protocol_factory*, *path=None*, *, *sock=None*, *backlog=100*, *ssl=None*, *ssl_handshake_timeout=None*, *ssl_shutdown_timeout=None*, *start_serving=True*, *cleanup_socket=True*)**
  [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server")와 유사하지만, 소켓 패밀리 [`AF_UNIX`](socket.md#socket.AF_UNIX "socket.AF_UNIX") 용입니다.

  *path* 는 유닉스 도메인 소켓의 이름이며, *sock* 매개 변수가 제공되지 않으면 필수입니다. 추상 유닉스 소켓, [`str`](../builtins/stdtypes.md#str "str"), [`bytes`](../builtins/stdtypes.md#bytes "bytes"), [`Path`](pathlib.md#pathlib.Path "pathlib.Path") 경로가 지원됩니다.

  *cleanup_socket*이 참이면, 서버가 만들어진 후 소켓이 교체되지 않은 한 서버가 닫힐 때 유닉스 소켓이 파일 시스템에서 자동으로 제거됩니다.

  이 메서드의 인자에 대한 정보는 [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server") 메서드의 설명서를 참조하십시오.

  [가용성](intro.md#availability): Unix.

  버전 3.7에서 변경: *ssl_handshake_timeout* 과 *start_serving* 매개 변수를 추가했습니다. *path* 매개 변수는 이제 [`Path`](pathlib.md#pathlib.Path "pathlib.Path") 객체일 수 있습니다.

  버전 3.11에서 변경: *ssl_shutdown_timeout* 매개 변수를 추가했습니다.

  버전 3.13에서 변경: *cleanup_socket* 매개 변수가 추가되었습니다.

**async loop.connect_accepted_socket(*protocol_factory*, *sock*, *, *ssl=None*, *ssl_handshake_timeout=None*, *ssl_shutdown_timeout=None*)**
  이미 받아들인 연결을 트랜스포트/프로토콜 쌍으로 래핑합니다.

  이 메서드는 asyncio 밖에서 연결을 받아들이지만, 그 연결을 처리하는데 asyncio 를 사용하는 서버에서 사용됩니다.

  매개 변수:

  - *protocol_factory* 는 반드시 [프로토콜](asyncio-protocol.md#asyncio-protocol) 구현을 반환하는 콜러블이어야 합니다.
  - *sock* 은 [`socket.accept`](socket.md#socket.socket.accept "socket.socket.accept") 가 반환한 기존 소켓 객체입니다.

    참고

    *sock* 인자는 소켓의 소유권을 만들어진 트랜스포트로 이전합니다. 소켓을 닫으려면, 트랜스포트의 [`close()`](asyncio-protocol.md#asyncio.BaseTransport.close "asyncio.BaseTransport.close") 메서드를 호출하세요.
  - *ssl* 을 [`SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 로 설정하면, 들어오는 연결에 SSL을 사용합니다.
  - *ssl_handshake_timeout* 은 (SSL 연결의 경우) 연결을 중단하기 전에 SSL 핸드 셰이크가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `60.0` 초가 사용됩니다.
  - *ssl_shutdown_timeout* 은 연결을 중단하기 전에 SSL 종료가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `30.0` 초가 사용됩니다.

  `(transport, protocol)` 쌍을 반환합니다.

  버전 3.5.3에 추가.

  버전 3.7에서 변경: *ssl_handshake_timeout* 매개 변수를 추가했습니다.

  버전 3.11에서 변경: *ssl_shutdown_timeout* 매개 변수를 추가했습니다.

### [파일 전송](#id8)

**async loop.sendfile(*transport*, *file*, *offset=0*, *count=None*, *, *fallback=True*)**
  *file* 을 *transport* 로 보냅니다. 전송된 총 바이트 수를 반환합니다.

  이 메서드는 가능한 경우 고성능 [`os.sendfile()`](os.md#os.sendfile "os.sendfile") 을 사용합니다.

  *file* 는 바이너리 모드로 열린 일반 파일 객체여야 합니다.

  *offset* 은 파일 읽기 시작할 위치를 알려줍니다. *count* 를 제공하면, EOF에 도달할 때까지 파일을 보내는 대신, 전송할 총 바이트 수를 지정합니다. 파일의 위치가 갱신됩니다, 이 메서드가 에러를 일으킬 때조차. 그리고, [`file.tell()`](io.md#io.IOBase.tell "io.IOBase.tell") 는 실제 전송된 바이트 수를 얻는 데 사용될 수 있습니다.

  *fallback* 을 `True` 로 설정하면, 플랫폼이 sendfile 시스템 호출을 지원하지 않을 때 (가령 유닉스에서 SSL 소켓을 사용하거나 윈도우인 경우), asyncio 가 파일을 수동으로 읽고 보내도록 합니다.

  시스템이 *sendfile* 시스템 호출을 지원하지 않고 *fallback* 이 `False` 면 [`SendfileNotAvailableError`](asyncio-exceptions.md#asyncio.SendfileNotAvailableError "asyncio.SendfileNotAvailableError") 를 발생시킵니다.

  버전 3.7에 추가.

### [TLS 업그레이드](#id9)

**async loop.start_tls(*transport*, *protocol*, *sslcontext*, *, *server_side=False*, *server_hostname=None*, *ssl_handshake_timeout=None*, *ssl_shutdown_timeout=None*)**
  기존 트랜스포트 기반 연결을 TLS로 업그레이드합니다.

  TLS 코더/디코더 인스턴스를 만들어 *transport*와 *protocol* 사이에 삽입합니다. 코더/디코더는 *transport*를 향하는 프로토콜과 *protocol*을 향하는 트랜스포트를 모두 구현합니다.

  만들어진 두 인터페이스 인스턴스를 반환합니다. *await* 이후, *protocol*은 원래 *transport*의 사용을 중단하고 반환된 객체와만 통신해야 합니다. 코더가 *protocol* 쪽 데이터를 캐시하고 *transport*와 추가 TLS 세션 패킷을 산발적으로 교환하기 때문입니다.

  일부 상황에서는(예를 들어 전달된 트랜스포트가 이미 닫히는 중일 때) `None`을 반환할 수 있습니다.

  매개 변수:

  - [`create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server")와 [`create_connection()`](#asyncio.loop.create_connection "asyncio.loop.create_connection") 같은 메서드가 반환하는 *transport* 와 *protocol* 인스턴스.
  - *sslcontext*: 구성된 [`SSLContext`](ssl.md#ssl.SSLContext "ssl.SSLContext") 의 인스턴스.
  - ([`create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server") 에 의해 생성된 것과 같은) 서버 측 연결이 업그레이드될 때 *server_side* 에 `True` 를 전달합니다.
  - *server_hostname*: 대상 서버의 인증서가 일치될 호스트 이름을 설정하거나 대체합니다.
  - *ssl_handshake_timeout* 은 (TLS 연결의 경우) 연결을 중단하기 전에 TLS 핸드 셰이크가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `60.0` 초가 사용됩니다.
  - *ssl_shutdown_timeout* 은 연결을 중단하기 전에 SSL 종료가 완료될 때까지 대기하는 시간(초)입니다. `None` (기본값) 이면 `30.0` 초가 사용됩니다.

  버전 3.7에 추가.

  버전 3.11에서 변경: *ssl_shutdown_timeout* 매개 변수를 추가했습니다.

### [파일 기술자 관찰하기](#id10)

**loop.add_reader(*fd*, *callback*, args*)**
  *fd* 파일 기술자가 읽기 가능한지 관찰하기 시작하고, 일단 *fd*가 읽기 가능해지면 지정한 인자로 *callback* 을 호출합니다.

  *fd*에 대해 이미 등록된 콜백은 취소되고 *callback*으로 교체됩니다.

**loop.remove_reader(*fd*)**
  *fd* 파일 기술자가 읽기 가능한지 관찰하는 것을 중단합니다. *fd*가 이전에 읽기에 대해 관찰 중이었으면 `True`를 반환합니다.

**loop.add_writer(*fd*, *callback*, args*)**
  *fd* 파일 기술자의 쓰기 가용성을 모니터링하기 시작하고, *fd*가 쓰기 가능해지면 지정된 인자 *args*로 *callback*을 호출합니다.

  *fd*에 대해 이미 등록된 콜백은 취소되고 *callback*으로 교체됩니다.

  *callback* 에 [키워드 인자를 전달하려면](#asyncio-pass-keywords) [`functools.partial()`](functools.md#functools.partial "functools.partial")를 사용하십시오.

**loop.remove_writer(*fd*)**
  *fd* 파일 기술자가 쓰기 가능한지 관찰하는 것을 중단합니다. *fd*가 이전에 쓰기에 대해 관찰 중이었으면 `True`를 반환합니다.

이 메서드의 일부 제한 사항은 [플랫폼 지원](asyncio-platforms.md#asyncio-platform-support) 절을 참조하십시오.

### [소켓 객체로 직접 작업하기](#id11)

일반적으로 [`loop.create_connection()`](#asyncio.loop.create_connection "asyncio.loop.create_connection") 및 [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server")와 같은 트랜스포트 기반 API를 사용하는 프로토콜 구현은 소켓을 직접 사용하는 구현보다 빠릅니다. 그러나, 성능이 결정적이지 않고 [`socket`](socket.md#socket.socket "socket.socket") 객체로 직접 작업하는 것이 더 편리한 사용 사례가 있습니다.

**async loop.sock_recv(*sock*, *nbytes*)**
  *sock* 에서 최대 *nbytes* 를 수신합니다. [`socket.recv()`](socket.md#socket.socket.recv "socket.socket.recv") 의 비동기 버전.

  수신한 데이터를 바이트열 객체로 반환합니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.7에서 변경: 이 메서드가 항상 코루틴 메서드라고 설명되어왔지만, 파이썬 3.7 이전에는 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")를 반환했습니다. 파이썬 3.7부터, 이것은 `async def` 메서드입니다.

**async loop.sock_recv_into(*sock*, *buf*)**
  *sock* 에서 *buf* 버퍼로 데이터를 수신합니다. 블로킹 [`socket.recv_into()`](socket.md#socket.socket.recv_into "socket.socket.recv_into") 메서드를 따라 만들어졌습니다.

  버퍼에 기록된 바이트 수를 돌려줍니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.7에 추가.

**async loop.sock_recvfrom(*sock*, *bufsize*)**
  *sock* 에서 최대 *bufsize* 크기의 데이터그램을 수신합니다. [`socket.recvfrom()`](socket.md#socket.socket.recvfrom "socket.socket.recvfrom") 의 비동기 버전.

  (수신된 데이터, 원격 주소) 튜플을 반환합니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.11에 추가.

**async loop.sock_recvfrom_into(*sock*, *buf*, *nbytes=0*)**
  *sock* 에서 최대 *nbytes* 크기의 데이터그램을 *buf*로 수신합니다. [`socket.recvfrom_into()`](socket.md#socket.socket.recvfrom_into "socket.socket.recvfrom_into") 의 비동기 버전.

  (수신된 바이트 수, 원격 주소) 튜플을 반환합니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.11에 추가.

**async loop.sock_sendall(*sock*, *data*)**
  *data* 를 *sock* 소켓으로 보냅니다. [`socket.sendall()`](socket.md#socket.socket.sendall "socket.socket.sendall") 의 비동기 버전.

  이 메서드는 *data* 의 모든 데이터가 송신되거나 에러가 발생할 때까지 소켓으로 계속 송신합니다. 성공하면 `None` 이 반환됩니다. 에러가 발생하면 예외가 발생합니다. 또한, 연결의 수신 단에서 성공적으로 처리한 (있기는 하다면) 데이터의 크기를 확인하는 방법은 없습니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.7에서 변경: 이 메서드가 항상 코루틴 메서드라고 설명되어왔지만, 파이썬 3.7 이전에는 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")를 반환했습니다. 파이썬 3.7부터, 이것은 `async def` 메서드입니다.

**async loop.sock_sendto(*sock*, *data*, *address*)**
  *sock* 에서 데이터그램을 *address*로 보냅니다. [`socket.sendto()`](socket.md#socket.socket.sendto "socket.socket.sendto") 의 비동기 버전.

  보낸 바이트 수를 돌려줍니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.11에 추가.

**async loop.sock_connect(*sock*, *address*)**
  *sock*을 *address*에 있는 원격 소켓에 연결합니다.

  [`socket.connect()`](socket.md#socket.socket.connect "socket.socket.connect") 의 비동기 버전.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")에서는 *address*를 미리 해석할 필요가 없습니다: [`AF_INET`](socket.md#socket.AF_INET "socket.AF_INET")과 [`AF_INET6`](socket.md#socket.AF_INET6 "socket.AF_INET6") 소켓의 경우, `sock_connect`는 먼저 [`socket.inet_pton()`](socket.md#socket.inet_pton "socket.inet_pton")을 호출하여 *address*가 이미 해석되었는지 확인하고, 그렇지 않으면 [`loop.getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo")를 사용하여 해석합니다.

  윈도우의 기본 이벤트 루프인 [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")는 *address*를 해석하지 않습니다. 호스트는 이미 숫자 IP 주소여야 합니다; 호스트 이름을 전달하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 먼저 [`loop.getaddrinfo()`](#asyncio.loop.getaddrinfo "asyncio.loop.getaddrinfo")로 주소를 해석하거나, 모든 플랫폼에서 주소를 해석하는 [`loop.create_connection()`](#asyncio.loop.create_connection "asyncio.loop.create_connection")을 사용하세요.

  버전 3.5.2에서 변경: [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")에서는 `address`를 더는 미리 해석할 필요가 없습니다.

  더 보기

  [`loop.create_connection()`](#asyncio.loop.create_connection "asyncio.loop.create_connection")과 [`asyncio.open_connection()`](asyncio-stream.md#asyncio.open_connection "asyncio.open_connection").

**async loop.sock_accept(*sock*)**
  연결을 받아들입니다. 블로킹 [`socket.accept()`](socket.md#socket.socket.accept "socket.socket.accept") 메서드를 따라 만들어졌습니다.

  소켓은 주소에 바인드 되어 연결을 리스닝해야 합니다. 반환 값은 `(conn, address)` 쌍인데, *conn* 은 연결로 데이터를 주고받을 수 있는 *새* 소켓 객체이고, *address* 는 연결의 반대편 끝의 소켓에 바인드 된 주소입니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.7에서 변경: 이 메서드가 항상 코루틴 메서드라고 설명되어왔지만, 파이썬 3.7 이전에는 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")를 반환했습니다. 파이썬 3.7부터, 이것은 `async def` 메서드입니다.

  더 보기

  [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server")와 [`start_server()`](asyncio-stream.md#asyncio.start_server "asyncio.start_server").

**async loop.sock_sendfile(*sock*, *file*, *offset=0*, *count=None*, *, *fallback=True*)**
  가능하면 고성능 [`os.sendfile`](os.md#os.sendfile "os.sendfile") 을 사용하여 파일을 보냅니다. 전송된 총 바이트 수를 반환합니다.

  [`socket.sendfile()`](socket.md#socket.socket.sendfile "socket.socket.sendfile")의 비동기 버전.

  *sock* 은 반드시 비 블로킹 [`socket.SOCK_STREAM`](socket.md#socket.SOCK_STREAM "socket.SOCK_STREAM") [`socket`](socket.md#socket.socket "socket.socket") 이어야 합니다.

  *file* 는 바이너리 모드로 열린 일반 파일 객체여야 합니다.

  *offset* 은 파일 읽기 시작할 위치를 알려줍니다. *count* 를 제공하면, EOF에 도달할 때까지 파일을 보내는 대신, 전송할 총 바이트 수를 지정합니다. 파일의 위치가 갱신됩니다, 이 메서드가 에러를 일으킬 때조차. 그리고, [`file.tell()`](io.md#io.IOBase.tell "io.IOBase.tell") 는 실제 전송된 바이트 수를 얻는 데 사용될 수 있습니다.

  *fallback* 을 `True` 로 설정하면, 플랫폼이 sendfile 시스템 호출을 지원하지 않을 때 (가령 유닉스에서 SSL 소켓을 사용하거나 윈도우인 경우), asyncio 가 파일을 수동으로 읽고 보내도록 합니다.

  시스템이 *sendfile* 시스템 호출을 지원하지 않고 *fallback* 이 `False` 면 [`SendfileNotAvailableError`](asyncio-exceptions.md#asyncio.SendfileNotAvailableError "asyncio.SendfileNotAvailableError") 를 발생시킵니다.

  *sock* 은 반드시 비 블로킹 소켓이어야 합니다.

  버전 3.7에 추가.

### [DNS](#id12)

**async loop.getaddrinfo(*host*, *port*, *, *family=0*, *type=0*, *proto=0*, *flags=0*)**
  [`socket.getaddrinfo()`](socket.md#socket.getaddrinfo "socket.getaddrinfo") 의 비동기 버전.

**async loop.getnameinfo(*sockaddr*, *flags=0*)**
  [`socket.getnameinfo()`](socket.md#socket.getnameinfo "socket.getnameinfo") 의 비동기 버전.

참고

*getaddrinfo*와 *getnameinfo*는 모두 내부적으로 루프의 기본 스레드 풀 실행기를 통해 동기 버전을 사용합니다. 이 실행기가 포화되면, 이 메서드들이 지연될 수 있으며, 고수준 네트워킹 라이브러리는 이를 시간 초과 증가로 보고할 수 있습니다. 이를 완화하려면, 다른 사용자 태스크에 사용자 정의 실행기를 사용하거나 작업자 수가 더 많은 기본 실행기를 설정하는 것을 고려하세요.

버전 3.7에서 변경: *getaddrinfo* 와 *getnameinfo* 메서드는 모두 코루틴 메서드라고 설명되어왔지만, 파이썬 3.7 이전에 실제로는 [`asyncio.Future`](asyncio-future.md#asyncio.Future "asyncio.Future") 객체를 반환했습니다. 파이썬 3.7부터 두 가지 메서드 모두 코루틴입니다.

### [파이프로 작업하기](#id13)

**async loop.connect_read_pipe(*protocol_factory*, *pipe*)**
  이벤트 루프에 *pipe*의 읽기용 끝을 등록합니다.

  *protocol_factory* 는 반드시 [asyncio 프로토콜](asyncio-protocol.md#asyncio-protocol) 구현을 반환하는 콜러블이어야 합니다.

  *pipe*는 [파일류 객체](../glossary.md#term-file-object)입니다. *pipe*로 지원되는 객체는 [지원되는 파이프 객체](#asyncio-pipe-objects)를 참조하세요.

  쌍 `(transport, protocol)`를 반환합니다. 여기서 *transport*는 [`ReadTransport`](asyncio-protocol.md#asyncio.ReadTransport "asyncio.ReadTransport") 인터페이스를 지원하고, *protocol*은 *protocol_factory*에 의해 인스턴스로 만들어진 객체입니다.

  [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop") 이벤트 루프를 사용하면, *pipe* 는 비 블로킹 모드로 설정됩니다.

**async loop.connect_write_pipe(*protocol_factory*, *pipe*)**
  이벤트 루프에 *pipe*의 쓰기용 끝을 등록합니다.

  *protocol_factory* 는 반드시 [asyncio 프로토콜](asyncio-protocol.md#asyncio-protocol) 구현을 반환하는 콜러블이어야 합니다.

  *pipe*는 [파일류 객체](../glossary.md#term-file-object)입니다. *pipe*로 지원되는 객체는 [지원되는 파이프 객체](#asyncio-pipe-objects)를 참조하세요.

  쌍 `(transport, protocol)`를 반환합니다. 여기서 *transport*는 [`WriteTransport`](asyncio-protocol.md#asyncio.WriteTransport "asyncio.WriteTransport") 인터페이스를 지원하고, *protocol*은 *protocol_factory*에 의해 인스턴스로 만들어진 객체입니다.

  [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop") 이벤트 루프를 사용하면, *pipe* 는 비 블로킹 모드로 설정됩니다.

지원되는 파이프 객체

이 메서드들은 운영 체제가 준비 상태를 폴링하거나 중첩(overlapped) I/O를 수행할 수 있는 객체에서만 작동합니다. 디스크의 일반 파일은 어떤 플랫폼에서도 지원되지 **않습니다**. asyncio에는 비동기 파일 I/O가 없습니다; 이벤트 루프를 블록하지 않고 일반 파일을 읽고 쓰려면 [`loop.run_in_executor()`](#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor")를 사용하세요.

유닉스에서, [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")를 사용할 때, *pipe*는 다음 중 하나를 감싸야 합니다:

- [`os.pipe()`](os.md#os.pipe "os.pipe") 쌍의 한쪽 끝이나 [`os.mkfifo()`](os.md#os.mkfifo "os.mkfifo")로 만든 FIFO와 같은 파이프;
- 소켓;
- 터미널과 같은 문자 장치.

[`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")만 이 메서드들을 구현하는 윈도우에서, *pipe*는 중첩 I/O용으로 열린(즉, `FILE_FLAG_OVERLAPPED` 플래그로 만들어진) 핸들을 감싸야 합니다. 핸들이 I/O 완료 포트와 연결되어야 하기 때문입니다. 중첩 I/O용으로 열리지 않은 핸들은 거부됩니다. 특히, 표준 스트림([`sys.stdin`](sys.md#sys.stdin "sys.stdin"), [`sys.stdout`](sys.md#sys.stdout "sys.stdout") 및 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")), 콘솔 핸들, 그리고 [`os.pipe()`](os.md#os.pipe "os.pipe")로 만든 파이프는 중첩 I/O용으로 열리지 **않으므로** 이 메서드들과 함께 사용할 수 없습니다.

참고

윈도우에서 [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")는 위의 메서드들을 지원하지 않습니다. 윈도우에서는 대신 [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")를 사용하십시오.

더 보기

[`loop.subprocess_exec()`](#asyncio.loop.subprocess_exec "asyncio.loop.subprocess_exec") 와 [`loop.subprocess_shell()`](#asyncio.loop.subprocess_shell "asyncio.loop.subprocess_shell") 메서드.

### [유닉스 시그널](#id14)

**loop.add_signal_handler(*signum*, *callback*, args*)**
  *args*를 위치 인자로 전달하여, *callback*을 *signum* 시그널의 처리기로 설정합니다.

  콜백은 다른 대기 중인 콜백과 해당 이벤트 루프의 실행 가능한 코루틴과 함께 *loop*에 의해 호출됩니다. [`signal.signal()`](signal.md#signal.signal "signal.signal")을 사용하여 등록된 시그널 처리기와 달리, 이 함수로 등록된 콜백은 이벤트 루프와 상호 작용할 수 있습니다.

  시그널 번호가 유효하지 않거나 잡을 수 없으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError") 를 발생시킵니다. 처리기를 설정하는 데 문제가 있는 경우 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError") 를 발생시킵니다.

  *callback* 에 [키워드 인자를 전달하려면](#asyncio-pass-keywords) [`functools.partial()`](functools.md#functools.partial "functools.partial")를 사용하십시오.

  [`signal.signal()`](signal.md#signal.signal "signal.signal")와 마찬가지로, 이 함수는 메인 스레드에서 호출되어야 합니다.

**loop.remove_signal_handler(*sig*)**
  *sig* 시그널의 처리기를 제거합니다.

  시그널 처리기가 제거되면 `True` 를, 주어진 시그널에 처리기가 설정되지 않았으면 `False` 를 반환합니다.

  [가용성](intro.md#availability): Unix.

더 보기

[`signal`](signal.md#module-signal "signal: Set handlers for asynchronous events.") 모듈.

### [스레드 또는 프로세스 풀에서 코드를 실행하기](#id15)

**awaitable loop.run_in_executor(*executor*, *func*, args*)**
  *args*를 위치 인자로 전달하여 지정된 실행기에서 *func*가 호출되도록 합니다.

  *executor* 인자는 [`concurrent.futures.Executor`](concurrent.futures.md#concurrent.futures.Executor "concurrent.futures.Executor") 인스턴스여야 합니다. *executor*가 `None`이면 기본 실행기가 사용됩니다. 기본 실행기는 [`loop.set_default_executor()`](#asyncio.loop.set_default_executor "asyncio.loop.set_default_executor")로 설정할 수 있으며, 그렇지 않으면 필요할 때 [`run_in_executor()`](#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor")가 [`concurrent.futures.ThreadPoolExecutor`](concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")를 지연 초기화하여 사용합니다.

  예:

  ```python
  import asyncio
  import concurrent.futures

  def blocking_io():
      # File operations (such as logging) can block the
      # event loop: run them in a thread pool.
      with open('/dev/urandom', 'rb') as f:
          return f.read(100)

  def cpu_bound():
      # CPU-bound operations will block the event loop:
      # in general it is preferable to run them in a
      # process pool.
      return sum(i * i for i in range(10 ** 7))

  async def main():
      loop = asyncio.get_running_loop()

      ## Options:

      # 1. Run in the default loop's executor:
      result = await loop.run_in_executor(
          None, blocking_io)
      print('default thread pool', result)

      # 2. Run in a custom thread pool:
      with concurrent.futures.ThreadPoolExecutor() as pool:
          result = await loop.run_in_executor(
              pool, blocking_io)
          print('custom thread pool', result)

      # 3. Run in a custom process pool:
      with concurrent.futures.ProcessPoolExecutor() as pool:
          result = await loop.run_in_executor(
              pool, cpu_bound)
          print('custom process pool', result)

      # 4. Run in a custom interpreter pool:
      with concurrent.futures.InterpreterPoolExecutor() as pool:
          result = await loop.run_in_executor(
              pool, cpu_bound)
          print('custom interpreter pool', result)

  if __name__ == '__main__':
      asyncio.run(main())
  ```

  [`ProcessPoolExecutor`](concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")가 사용하는 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism.")의 특수성 때문에 옵션 3에는 진입점 가드(`if __name__ == '__main__'`)가 필요합니다. [메인 모듈의 안전한 임포트](multiprocessing.md#multiprocessing-safe-main-import)를 참조하세요.

  이 메서드는 [`asyncio.Future`](asyncio-future.md#asyncio.Future "asyncio.Future") 객체를 반환합니다.

  *func* 에 [키워드 인자를 전달하려면](#asyncio-pass-keywords) [`functools.partial()`](functools.md#functools.partial "functools.partial")를 사용하십시오.

  버전 3.5.3에서 변경: [`loop.run_in_executor()`](#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor") 는 더는 자신이 만드는 스레드 풀 실행기의 `max_workers` 를 설정하지 않습니다. 대신 스레드 풀 실행기([`ThreadPoolExecutor`](concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor"))가 스스로 기본값을 설정하도록 합니다.

**loop.set_default_executor(*executor*)**
  *executor*를 [`run_in_executor()`](#asyncio.loop.run_in_executor "asyncio.loop.run_in_executor")가 사용하는 기본 실행기로 설정합니다. *executor*는 [`InterpreterPoolExecutor`](concurrent.futures.md#concurrent.futures.InterpreterPoolExecutor "concurrent.futures.InterpreterPoolExecutor")를 포함하는 [`ThreadPoolExecutor`](concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")의 인스턴스여야 합니다.

  버전 3.11에서 변경: *executor*는 반드시 [`ThreadPoolExecutor`](concurrent.futures.md#concurrent.futures.ThreadPoolExecutor "concurrent.futures.ThreadPoolExecutor")의 인스턴스여야 합니다.

### [에러 처리 API](#id16)

이벤트 루프에서 예외를 처리하는 방법을 사용자 정의 할 수 있습니다.

**loop.set_exception_handler(*handler*)**
  *handler* 를 새 이벤트 루프 예외 처리기로 설정합니다.

  *handler*가 `None` 이면, 기본 예외 처리기가 설정됩니다. 그렇지 않으면, *handler*는 반드시 `\ (loop, context)` 와 일치하는 서명을 가진 콜러블이어야 합니다. 여기서 `loop`는 활성 이벤트 루프에 대한 참조가 될 것이고, `context` 는 예외에 관한 세부 정보를 담고 있는 `dict` 객체가 됩니다 (context에 대한 자세한 내용은 [`call_exception_handler()`](#asyncio.loop.call_exception_handler "asyncio.loop.call_exception_handler") 문서를 참조하십시오).

  처리기가 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task")나 [`Handle`](#asyncio.Handle "asyncio.Handle")을 대신하여 호출되면, 그 태스크나 콜백 핸들의 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context")에서 실행됩니다.

  버전 3.12에서 변경: 처리기는 예외가 발생한 태스크나 핸들의 [`Context`](contextvars.md#contextvars.Context "contextvars.Context")에서 호출될 수 있습니다.

**loop.get_exception_handler()**
  현재 예외 처리기를 반환하거나, 사용자 정의 예외 처리기가 설정되지 않았으면 `None` 을 반환합니다.

  버전 3.5.2에 추가.

**loop.default_exception_handler(*context*)**
  기본 예외 처리기.

  예외가 발생하고 예외 처리기가 설정되지 않았을 때 호출됩니다. 기본 동작으로 위임하려는 사용자 정의 예외 처리기가 호출할 수 있습니다.

  *context* 매개 변수는 [`call_exception_handler()`](#asyncio.loop.call_exception_handler "asyncio.loop.call_exception_handler") 에서와 같은 의미입니다.

**loop.call_exception_handler(*context*)**
  현재 이벤트 루프 예외 처리기를 호출합니다.

  *context* 는 다음 키를 포함하는 `dict` 객체입니다 (새 키가 미래의 파이썬 버전에서 추가될 수 있습니다):

  - ‘message’: 에러 메시지;
  - ‘exception’ (선택적): 예외 객체;
  - ‘future’ (선택적): [`asyncio.Future`](asyncio-future.md#asyncio.Future "asyncio.Future") 인스턴스;
  - ‘task’ (선택적): [`asyncio.Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 인스턴스;
  - ‘handle’ (선택적): [`asyncio.Handle`](#asyncio.Handle "asyncio.Handle") 인스턴스;
  - ‘protocol’ (선택적): [프로토콜](asyncio-protocol.md#asyncio-protocol) 인스턴스;
  - ‘transport’ (선택적): [트랜스포트](asyncio-protocol.md#asyncio-transport) 인스턴스;
  - ‘socket’ (선택적): [`socket.socket`](socket.md#socket.socket "socket.socket") 인스턴스;
  - ‘source_traceback’ (선택 사항): 소스의 트레이스백;
  - ‘handle_traceback’ (선택 사항): 핸들의 트레이스백;
  - ‘asyncgen’ (선택 사항): 예외를 일으킨 비동기 제너레이터.

  참고

  이 메서드는 서브 클래스 된 이벤트 루프에서 재정의되지 않아야 합니다. 사용자 정의 예외 처리를 위해서는 [`set_exception_handler()`](#asyncio.loop.set_exception_handler "asyncio.loop.set_exception_handler") 메서드를 사용하십시오.

### [디버그 모드 활성화](#id17)

**loop.get_debug()**
  이벤트 루프의 디버그 모드([`bool`](../builtins/functions.md#bool "bool"))를 가져옵니다.

  기본값은 환경 변수 [`PYTHONASYNCIODEBUG`](../using/cmdline.md#envvar-PYTHONASYNCIODEBUG) 가 비어 있지 않은 문자열로 설정되면 `True` 이고, 그렇지 않으면 `False` 입니다.

**loop.set_debug(*enabled: [bool](../builtins/functions.md#bool "bool")*)**
  이벤트 루프의 디버그 모드를 설정합니다.

  버전 3.7에서 변경: 이제 새로운 [파이썬 개발 모드](devmode.md#devmode)를 사용하여 디버그 모드를 활성화할 수도 있습니다.

**loop.slow_callback_duration**
  이 어트리뷰트는 “느린” 것으로 간주되는 최소 실행 시간(초)을 설정하는 데 사용할 수 있습니다. 디버그 모드가 활성화되면, “느린” 콜백이 로그 됩니다.

  기본값은 100밀리초입니다.

더 보기

[asyncio의 디버그 모드](asyncio-dev.md#asyncio-debug-mode).

### [서브 프로세스 실행하기](#id18)

이 하위 절에서 설명하는 메서드는 저수준입니다. 일반적인 async/await 코드에서는 대신 고수준의 [`asyncio.create_subprocess_shell()`](asyncio-subprocess.md#asyncio.create_subprocess_shell "asyncio.create_subprocess_shell") 및 [`asyncio.create_subprocess_exec()`](asyncio-subprocess.md#asyncio.create_subprocess_exec "asyncio.create_subprocess_exec") 편리 함수를 사용하는 것을 고려하십시오.

참고

윈도우에서, 기본 이벤트 루프 [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")는 자식 프로세스를 지원합니다, 반면에 [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")는 지원하지 않습니다. 자세한 내용은 [윈도우에서의 자식 프로세스 지원](asyncio-platforms.md#asyncio-windows-subprocess)을 참조하십시오.

**async loop.subprocess_exec(*protocol_factory*, args*, *stdin=subprocess.PIPE*, *stdout=subprocess.PIPE*, *stderr=subprocess.PIPE*, *kwargs*)**
  *args*로 지정된 하나 이상의 문자열 인자로 서브 프로세스를 만듭니다.

  *args*는 반드시 다음과 같은 것으로 표현되는 문자열의 목록이어야 합니다:

  - [`str`](../builtins/stdtypes.md#str "str");
  - 또는 [파일 시스템 인코딩](os.md#filesystem-encoding)으로로 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes").

  첫 번째 문자열은 프로그램 실행 파일을 지정하고, 나머지 문자열은 인자를 지정합니다. 함께, 문자열 인자들은 프로그램의 `argv`를 구성합니다.

  이것은 `shell=False`와 문자열의 목록을 첫 번째 인자로 호출된 표준 라이브러리 [`subprocess.Popen`](subprocess.md#subprocess.Popen "subprocess.Popen") 클래스와 유사합니다. 그러나 `Popen`이 문자열 목록인 단일 인자를 받아들이지만, *subprocess_exec*는 여러 문자열 인자를 받아들입니다.

  *protocol_factory*는 반드시 [`asyncio.SubprocessProtocol`](asyncio-protocol.md#asyncio.SubprocessProtocol "asyncio.SubprocessProtocol") 클래스의 서브 클래스를 반환하는 콜러블이어야 합니다.

  다른 매개 변수:

  - *stdin*은 다음 중 하나일 수 있습니다:

    - 파일류 객체
    - 기존 파일 기술자(양의 정수), 예를 들어 [`os.pipe()`](os.md#os.pipe "os.pipe")로 만든 것
    - [`subprocess.PIPE`](subprocess.md#subprocess.PIPE "subprocess.PIPE") 상수 (기본값), 새 파이프를 만들고 연결합니다,
    - 서브 프로세스가 이 프로세스의 파일 기술자를 상속하게 하는 값 `None`
    - 특수 [`os.devnull`](os.md#os.devnull "os.devnull") 파일이 사용될 것임을 나타내는 [`subprocess.DEVNULL`](subprocess.md#subprocess.DEVNULL "subprocess.DEVNULL") 상수
  - *stdout*은 다음 중 하나일 수 있습니다:

    - 파일류 객체
    - [`subprocess.PIPE`](subprocess.md#subprocess.PIPE "subprocess.PIPE") 상수 (기본값), 새 파이프를 만들고 연결합니다,
    - 서브 프로세스가 이 프로세스의 파일 기술자를 상속하게 하는 값 `None`
    - 특수 [`os.devnull`](os.md#os.devnull "os.devnull") 파일이 사용될 것임을 나타내는 [`subprocess.DEVNULL`](subprocess.md#subprocess.DEVNULL "subprocess.DEVNULL") 상수
  - *stderr*은 다음 중 하나일 수 있습니다:

    - 파일류 객체
    - [`subprocess.PIPE`](subprocess.md#subprocess.PIPE "subprocess.PIPE") 상수 (기본값), 새 파이프를 만들고 연결합니다,
    - 서브 프로세스가 이 프로세스의 파일 기술자를 상속하게 하는 값 `None`
    - 특수 [`os.devnull`](os.md#os.devnull "os.devnull") 파일이 사용될 것임을 나타내는 [`subprocess.DEVNULL`](subprocess.md#subprocess.DEVNULL "subprocess.DEVNULL") 상수
    - [`subprocess.STDOUT`](subprocess.md#subprocess.STDOUT "subprocess.STDOUT") 상수, 표준 에러 스트림을 프로세스의 표준 출력 스트림에 연결합니다
  - 다른 모든 키워드 인자는 해석 없이 [`subprocess.Popen`](subprocess.md#subprocess.Popen "subprocess.Popen")로 전달됩니다. 다만, *bufsize*, *universal_newlines*, *shell*, *text*, *encoding* 및 *errors*는 예외인데, 이것들은 지정되지 않아야 합니다.

    `asyncio` 서브 프로세스 API는 스트림을 텍스트로 디코딩하는 것을 지원하지 않습니다. [`bytes.decode()`](../builtins/stdtypes.md#bytes.decode "bytes.decode")는 스트림에서 반환된 바이트열을 텍스트로 변환하는 데 사용될 수 있습니다.

  *stdin*, *stdout* 또는 *stderr*로 전달된 파일류 객체가 파이프를 나타내면, 이 파이프의 다른 쪽을 이벤트 루프에서 사용하기 위해 [`connect_write_pipe()`](#asyncio.loop.connect_write_pipe "asyncio.loop.connect_write_pipe")나 [`connect_read_pipe()`](#asyncio.loop.connect_read_pipe "asyncio.loop.connect_read_pipe")로 등록해야 합니다.

  다른 인자에 관한 설명은 [`subprocess.Popen`](subprocess.md#subprocess.Popen "subprocess.Popen") 클래스의 생성자를 참조하십시오.

  `(transport, protocol)` 쌍을 반환합니다. 여기에서 *transport*는 [`asyncio.SubprocessTransport`](asyncio-protocol.md#asyncio.SubprocessTransport "asyncio.SubprocessTransport") 베이스 클래스를 따르고, *protocol*은 *protocol_factory*에 의해 인스턴스로 만들어진 객체입니다.

  트랜스포트가 닫히거나 가비지 수집되면, 자식 프로세스가 아직 실행 중인 경우 강제 종료됩니다.

**async loop.subprocess_shell(*protocol_factory*, *cmd*, *, *stdin=subprocess.PIPE*, *stdout=subprocess.PIPE*, *stderr=subprocess.PIPE*, *kwargs*)**
  플랫폼의 “셸” 구문을 사용하는 *cmd*로 자식 프로세스를 만듭니다. *cmd*는 [`str`](../builtins/stdtypes.md#str "str")이나 [파일 시스템 인코딩](os.md#filesystem-encoding)으로 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 일 수 있습니다.

  이것은 `shell=True`로 호출된 표준 라이브러리 [`subprocess.Popen`](subprocess.md#subprocess.Popen "subprocess.Popen") 클래스와 유사합니다.

  *protocol_factory*는 반드시 [`SubprocessProtocol`](asyncio-protocol.md#asyncio.SubprocessProtocol "asyncio.SubprocessProtocol") 클래스의 서브 클래스를 반환하는 콜러블이어야 합니다.

  나머지 인자에 관한 자세한 내용은 [`subprocess_exec()`](#asyncio.loop.subprocess_exec "asyncio.loop.subprocess_exec")를 참조하십시오.

  `(transport, protocol)` 쌍을 반환합니다. 여기서 *transport*는 [`SubprocessTransport`](asyncio-protocol.md#asyncio.SubprocessTransport "asyncio.SubprocessTransport") 베이스 클래스를 따르고, *protocol*은 *protocol_factory*에 의해 인스턴스로 만들어진 객체입니다.

  트랜스포트가 닫히거나 가비지 수집되면, 자식 프로세스가 아직 실행 중인 경우 강제 종료됩니다.

참고

[셸 주입](https://en.wikipedia.org/wiki/Shell_injection#Shell_injection) 취약점을 피하고자 모든 공백과 특수 문자를 적절하게 따옴표 처리하는 것은 응용 프로그램의 책임입니다. [`shlex.quote()`](shlex.md#shlex.quote "shlex.quote") 함수를 사용하여 셸 명령을 구성하는 데 사용될 문자열에 있는 공백 및 특수 문자를 올바르게 이스케이프 할 수 있습니다.

## 콜백 핸들

**class asyncio.Handle**
  [`loop.call_soon()`](#asyncio.loop.call_soon "asyncio.loop.call_soon"), [`loop.call_soon_threadsafe()`](#asyncio.loop.call_soon_threadsafe "asyncio.loop.call_soon_threadsafe") 에 의해 반환되는 콜백 래퍼 객체.

  **get_context()**
    핸들과 연결된 [`contextvars.Context`](contextvars.md#contextvars.Context "contextvars.Context") 객체를 반환합니다.

    버전 3.12에 추가.

  **cancel()**
    콜백을 취소합니다. 콜백이 이미 취소되었거나 실행되었다면 이 메서드는 아무 효과가 없습니다.

  **cancelled()**
    콜백이 취소되었으면 `True` 을 반환합니다.

    버전 3.7에 추가.

**class asyncio.TimerHandle**
  [`loop.call_later()`](#asyncio.loop.call_later "asyncio.loop.call_later") 및 [`loop.call_at()`](#asyncio.loop.call_at "asyncio.loop.call_at") 에 의해 반환되는 콜백 래퍼 객체.

  이 클래스는 [`Handle`](#asyncio.Handle "asyncio.Handle")의 서브 클래스입니다.

  **when()**
    예약된 콜백 시간을 [`float`](../builtins/functions.md#float "float") 초로 반환합니다.

    시간은 절대 타임스탬프입니다. [`loop.time()`](#asyncio.loop.time "asyncio.loop.time") 과 같은 시간 참조를 사용합니다.

    버전 3.7에 추가.

## 서버 객체

Server 객체는 [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server"), [`loop.create_unix_server()`](#asyncio.loop.create_unix_server "asyncio.loop.create_unix_server"), [`start_server()`](asyncio-stream.md#asyncio.start_server "asyncio.start_server"), [`start_unix_server()`](asyncio-stream.md#asyncio.start_unix_server "asyncio.start_unix_server")로 만듭니다.

[`Server`](#asyncio.Server "asyncio.Server") 클래스의 인스턴스를 직접 만들지 마십시오.

**class asyncio.Server**
  *Server* 객체는 비동기 컨텍스트 관리자입니다. `async with` 문에서 사용될 때, `async with` 문이 완료되면 서버 객체가 닫혀 있고 새 연결을 받아들이지 않는다는 것이 보장됩니다:

  ```python
  srv = await loop.create_server(...)

  async with srv:
      # 코드

  # 이 지점에서, srv 는 닫혔고 더는 새 연결을 받아들이지 않습니다.
  ```

  버전 3.7에서 변경: Server 객체는 파이썬 3.7부터 비동기 컨텍스트 관리자입니다.

  버전 3.11에서 변경: 이 클래스는 파이썬 3.9.11, 3.10.3 및 3.11에서 `asyncio.Server`로 공개적으로 노출되었습니다.

  **close()**
    서버를 중지합니다: 리스닝 소켓을 닫고 [`sockets`](#asyncio.Server.sockets "asyncio.Server.sockets") 어트리뷰트를 `None` 으로 설정합니다.

    이미 받아들여진 클라이언트 연결을 나타내는 소켓은 열린 채로 있습니다.

    서버는 비동기적으로 닫힙니다; 서버가 닫힐 때까지 (그리고 더는 활성 연결이 남아있지 않을 때까지) 대기하려면 [`wait_closed()`](#asyncio.Server.wait_closed "asyncio.Server.wait_closed") 코루틴을 사용하십시오.

  **close_clients()**
    모든 이미 받아들여진 클라이언트 연결을 답습니다.

    연결된 모든 트랜스포트에 대해 [`close()`](asyncio-protocol.md#asyncio.BaseTransport.close "asyncio.BaseTransport.close")를 호출합니다.

    서버를 닫을 때 새 클라이언트의 연결과 경쟁하는 것을 피하려면 [`close_clients()`](#asyncio.Server.close_clients "asyncio.Server.close_clients") 전에 [`close()`](#asyncio.Server.close "asyncio.Server.close")를 호출해야 합니다.

    버전 3.13에 추가.

  **abort_clients()**
    계류 중인 연산이 완료될 때까지 기다리지 않고 기존의 모든 들어오는 클라이언트 연결을 즉시 닫습니다.

    연결된 모든 트랜스포트에 대해 [`abort()`](asyncio-protocol.md#asyncio.WriteTransport.abort "asyncio.WriteTransport.abort")를 호출합니다.

    서버를 닫을 때 새 클라이언트의 연결과 경쟁하는 것을 피하려면 [`abort_clients()`](#asyncio.Server.abort_clients "asyncio.Server.abort_clients") 전에 [`close()`](#asyncio.Server.close "asyncio.Server.close")를 호출해야 합니다.

    버전 3.13에 추가.

  **get_loop()**
    서버 객체와 연관된 이벤트 루프를 반환합니다.

    버전 3.7에 추가.

  **async start_serving()**
    연결을 받아들이기 시작합니다.

    이 메서드는 멱등적이라서, 서버가 이미 시작되었을 때도 호출 할 수 있습니다.

    [`loop.create_server()`](#asyncio.loop.create_server "asyncio.loop.create_server")와 [`asyncio.start_server()`](asyncio-stream.md#asyncio.start_server "asyncio.start_server") 의 *start_serving* 키워드 전용 매개 변수는 즉시 연결을 받아들이지 않는 서버 객체를 만들 수 있도록 합니다. 이 경우 `Server.start_serving()`, 또는 [`Server.serve_forever()`](#asyncio.Server.serve_forever "asyncio.Server.serve_forever")를 사용하여 Server가 연결을 받아들이기 시작하도록 할 수 있습니다.

    버전 3.7에 추가.

  **async serve_forever()**
    코루틴이 취소될 때까지 연결을 받아들이기 시작합니다. `serve_forever` 태스크를 취소하면 서버가 닫힙니다.

    이 메서드는 서버가 이미 연결을 받아들이고 있어도 호출 할 수 있습니다. 하나의 *Server* 객체 당 하나의 `serve_forever` 태스크만 존재할 수 있습니다.

    예:

    ```python
    async def client_connected(reader, writer):
        # reader/writer 스트림으로 클라이언트와
        # 통신합니다. 예를 들어:
        await reader.readline()

    async def main(host, port):
        srv = await asyncio.start_server(
            client_connected, host, port)
        await srv.serve_forever()

    asyncio.run(main('127.0.0.1', 0))
    ```

    버전 3.7에 추가.

  **is_serving()**
    서버가 새 연결을 받아들이고 있으면 `True` 를 반환합니다.

    버전 3.7에 추가.

  **async wait_closed()**
    [`close()`](#asyncio.Server.close "asyncio.Server.close") 메서드가 완료되고 모든 활성 연결이 종료될 때까지 기다립니다.

    버전 3.12에서 변경: `wait_closed()`는 이제 서버가 닫히고 모든 활성 연결이 완료될 때까지 기다립니다. 이전에는, 연결이 아직 활성 상태이더라도 서버가 이미 닫혔으면 즉시 반환했습니다.

  **sockets**
    서버가 리스닝하고 있는 소켓류 객체 `asyncio.trsock.TransportSocket`의 리스트.

    버전 3.7에서 변경: 파이썬 3.7 이전에는 `Server.sockets` 가 서버 소켓의 내부 리스트를 직접 반환했습니다. 3.7에서는 그 리스트의 복사본이 반환됩니다.

## 이벤트 루프 구현

asyncio에는 두 가지 이벤트 루프 구현이 함께 제공됩니다: [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop") 및 [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop").

기본적으로 asyncio는 [`EventLoop`](#asyncio.EventLoop "asyncio.EventLoop")를 사용하도록 구성됩니다.

**class asyncio.SelectorEventLoop**
  [`selectors`](selectors.md#module-selectors "selectors: High-level I/O multiplexing.") 모듈을 기반으로 하는 [`AbstractEventLoop`](#asyncio.AbstractEventLoop "asyncio.AbstractEventLoop") 의 서브 클래스.

  주어진 플랫폼에서 사용할 수 있는 가장 효율적인 *selector*를 사용합니다. 정확한 셀렉터 구현을 수동으로 구성하여 사용할 수도 있습니다.:

  ```python
  import asyncio
  import selectors

  async def main():
     ...

  loop_factory = lambda: asyncio.SelectorEventLoop(selectors.SelectSelector())
  asyncio.run(main(), loop_factory=loop_factory)
  ```

  [가용성](intro.md#availability): Unix, Windows.

**class asyncio.ProactorEventLoop**
  “I/O 완료 포트”(IOCP)를 사용하는 윈도우용 [`AbstractEventLoop`](#asyncio.AbstractEventLoop "asyncio.AbstractEventLoop")의 서브 클래스.

  [가용성](intro.md#availability): Windows.

  더 보기

  [I/O 완료 포트에 관한 MSDN 설명서](https://learn.microsoft.com/windows/win32/fileio/i-o-completion-ports).

**class asyncio.EventLoop**
  > 주어진 플랫폼에서 사용할 수 있는 [`AbstractEventLoop`](#asyncio.AbstractEventLoop "asyncio.AbstractEventLoop")의 가장 효율적인 서브 클래스에 대한 별칭.
  >
  > 유닉스에서는 [`SelectorEventLoop`](#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")의, 윈도우에서는 [`ProactorEventLoop`](#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")의 별칭입니다.

  버전 3.13에 추가.

**class asyncio.AbstractEventLoop**
  asyncio 호환 이벤트 루프의 추상 베이스 클래스.

  [이벤트 루프 메서드](#asyncio-event-loop-methods) 절은 `AbstractEventLoop`의 다른 구현이 정의해야 하는 모든 메서드를 나열합니다.

**class asyncio.BaseEventLoop**
  사용자 정의 이벤트 루프 작성을 단순화하기 위해 [`AbstractEventLoop`](#asyncio.AbstractEventLoop "asyncio.AbstractEventLoop")를 부분적으로 구현하는 베이스 클래스.

  많은 [`AbstractEventLoop`](#asyncio.AbstractEventLoop "asyncio.AbstractEventLoop") 메서드의 기본 구현을 제공하므로, 서브 클래스가 직접 구현해야 하는 메서드가 줄어듭니다. 그 대신, 서브 클래스는 여러 내부 보호 메서드를 구현해야 합니다. 자세한 정보는 [사용자 정의 이벤트 루프 작성하기](asyncio-extending.md#writing-custom-event-loop)를 참조하세요.

## 예제

이 절의 모든 예는 **의도적으로** [`loop.run_forever()`](#asyncio.loop.run_forever "asyncio.loop.run_forever") 및 [`loop.call_soon()`](#asyncio.loop.call_soon "asyncio.loop.call_soon")와 같은 저수준 이벤트 루프 API를 사용하는 방법을 보여줍니다. 현대 asyncio 응용 프로그램은 거의 이런 식으로 작성할 필요가 없습니다; [`asyncio.run()`](asyncio-runner.md#asyncio.run "asyncio.run")과 같은 고수준 함수를 사용하는 것을 고려하십시오.

### call_soon()을 사용하는 Hello World

콜백을 예약하기 위해 [`loop.call_soon()`](#asyncio.loop.call_soon "asyncio.loop.call_soon") 메서드를 사용하는 예제. 콜백은 `"Hello World"` 를 표시한 다음 이벤트 루프를 중지합니다:

```python
import asyncio

def hello_world(loop):
    """A callback to print 'Hello World' and stop the event loop"""
    print('Hello World')
    loop.stop()

loop = asyncio.new_event_loop()

# hello_world() 호출을 예약합니다
loop.call_soon(hello_world, loop)

# 블로킹 호출이 loop.stop() 에 의해 중단됩니다
try:
    loop.run_forever()
finally:
    loop.close()
```

더 보기

코루틴과 [`run()`](asyncio-runner.md#asyncio.run "asyncio.run") 함수로 작성된 유사한 [Hello World](asyncio-task.md#coroutine) 예제.

### call_later()로 현재 날짜를 표시합니다.

매초 현재 날짜를 표시하는 콜백의 예. 콜백은 [`loop.call_later()`](#asyncio.loop.call_later "asyncio.loop.call_later") 메서드를 사용하여 1초 후에 자신을 다시 예약하고, 결국 이벤트 루프를 중지합니다:

```python
import asyncio
import datetime as dt

def display_date(end_time, loop):
    print(dt.datetime.now())
    if (loop.time() + 1.0) < end_time:
        loop.call_later(1, display_date, end_time, loop)
    else:
        loop.stop()

loop = asyncio.new_event_loop()

# Schedule the first call to display_date()
end_time = loop.time() + 5.0
loop.call_soon(display_date, end_time, loop)

# Blocking call interrupted by loop.stop()
try:
    loop.run_forever()
finally:
    loop.close()
```

더 보기

코루틴과 [`run()`](asyncio-runner.md#asyncio.run "asyncio.run") 함수로 작성된 유사한 [현재 날짜](asyncio-task.md#asyncio-example-sleep) 예제.

### 파일 기술자에서 읽기 이벤트를 관찰하기

[`loop.add_reader()`](#asyncio.loop.add_reader "asyncio.loop.add_reader") 메서드를 사용하여 파일 기술자가 데이터를 수신할 때까지 기다렸다가 이벤트 루프를 닫습니다:

```python
import asyncio
from socket import socketpair

# 연결된 파일 기술자 쌍을 만듭니다
rsock, wsock = socketpair()

loop = asyncio.new_event_loop()

def reader():
    data = rsock.recv(100)
    print("Received:", data.decode())

    # 할 일을 끝냈습니다: 파일 기술자를 등록 취소합니다
    loop.remove_reader(rsock)

    # 이벤트 루프를 중지합니다
    loop.stop()

# 읽기 이벤트를 위해 파일 기술자를 등록합니다
loop.add_reader(rsock, reader)

# 네트웍으로 부터의 데이터 수신을 흉내냅니다
loop.call_soon(wsock.send, 'abc'.encode())

try:
    # 이벤트 루프를 실행합니다
    loop.run_forever()
finally:
    # 할 일을 끝냈습니다, 소켓과 이벤트 루프를 닫습니다
    rsock.close()
    wsock.close()
    loop.close()
```

더 보기

- 트랜스포트, 프로토콜, [`loop.create_connection()`](#asyncio.loop.create_connection "asyncio.loop.create_connection") 메서드를 사용한 유사한 [예제](asyncio-protocol.md#asyncio-example-create-connection).
- 고수준의 [`asyncio.open_connection()`](asyncio-stream.md#asyncio.open_connection "asyncio.open_connection") 함수와 스트림을 사용하는 또 다른 유사한 [예제](asyncio-stream.md#asyncio-example-create-connection-streams).

### SIGINT 및 SIGTERM에 대한 시그널 처리기 설정

(이 `signal` 예제는 유닉스에서만 작동합니다.)

[`loop.add_signal_handler()`](#asyncio.loop.add_signal_handler "asyncio.loop.add_signal_handler") 메서드를 사용하여 [`SIGINT`](signal.md#signal.SIGINT "signal.SIGINT")와 [`SIGTERM`](signal.md#signal.SIGTERM "signal.SIGTERM") 시그널을 위한 처리기를 등록합니다:

```python
import asyncio
import functools
import os
import signal

def ask_exit(signame, loop):
    print("got signal %s: exit" % signame)
    loop.stop()

async def main():
    loop = asyncio.get_running_loop()

    for signame in {'SIGINT', 'SIGTERM'}:
        loop.add_signal_handler(
            getattr(signal, signame),
            functools.partial(ask_exit, signame, loop))

    await asyncio.sleep(3600)

print("Event loop running for 1 hour, press Ctrl+C to interrupt.")
print(f"pid {os.getpid()}: send SIGINT or SIGTERM to exit.")

asyncio.run(main())
```
