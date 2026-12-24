<!-- 원문: https://docs.python.org/3.15/library/asyncio-platforms.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 플랫폼 지원

[`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 모듈은 이식성이 있도록 설계되었지만, 플랫폼의 하부 아키텍처와 기능으로 인해 일부 플랫폼에는 미묘한 차이점과 제약이 있습니다.

## 모든 플랫폼

- [`loop.add_reader()`](asyncio-eventloop.md#asyncio.loop.add_reader "asyncio.loop.add_reader")와 [`loop.add_writer()`](asyncio-eventloop.md#asyncio.loop.add_writer "asyncio.loop.add_writer")는 파일 I/O를 감시하는데 사용할 수 없습니다.
- [`loop.connect_read_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_read_pipe "asyncio.loop.connect_read_pipe")와 [`loop.connect_write_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_write_pipe "asyncio.loop.connect_write_pipe")는 일반 파일에 사용할 수 없습니다. 각 플랫폼에서 허용되는 객체는 [지원되는 파이프 객체](asyncio-eventloop.md#asyncio-pipe-objects)를 참조하세요.

## 윈도우

**소스 코드:** [Lib/asyncio/proactor_events.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/proactor_events.py), [Lib/asyncio/windows_events.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/windows_events.py), [Lib/asyncio/windows_utils.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/windows_utils.py)

---

버전 3.8에서 변경: 윈도우에서, [`ProactorEventLoop`](asyncio-eventloop.md#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")는 이제 기본 이벤트 루프입니다.

윈도우의 모든 이벤트 루프는 다음 메서드를 지원하지 않습니다:

- [`loop.create_unix_connection()`](asyncio-eventloop.md#asyncio.loop.create_unix_connection "asyncio.loop.create_unix_connection") 와 [`loop.create_unix_server()`](asyncio-eventloop.md#asyncio.loop.create_unix_server "asyncio.loop.create_unix_server")는 지원되지 않습니다. [`socket.AF_UNIX`](socket.md#socket.AF_UNIX "socket.AF_UNIX") 소켓 패밀리는 유닉스에만 적용됩니다.
- [`loop.add_signal_handler()`](asyncio-eventloop.md#asyncio.loop.add_signal_handler "asyncio.loop.add_signal_handler")와 [`loop.remove_signal_handler()`](asyncio-eventloop.md#asyncio.loop.remove_signal_handler "asyncio.loop.remove_signal_handler")는 지원되지 않습니다.

[`SelectorEventLoop`](asyncio-eventloop.md#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")에는 다음과 같은 제약이 있습니다:

- [`SelectSelector`](selectors.md#selectors.SelectSelector "selectors.SelectSelector")는 소켓 이벤트를 기다리는 데 사용됩니다: 소켓을 지원하며 512개의 소켓으로 제한됩니다.
- [`loop.add_reader()`](asyncio-eventloop.md#asyncio.loop.add_reader "asyncio.loop.add_reader")와 [`loop.add_writer()`](asyncio-eventloop.md#asyncio.loop.add_writer "asyncio.loop.add_writer")는 소켓 핸들만 받아들입니다 (예를 들어, 파이프 파일 기술자는 지원되지 않습니다).
- 파이프는 지원되지 않으므로, [`loop.connect_read_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_read_pipe "asyncio.loop.connect_read_pipe")와 [`loop.connect_write_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_write_pipe "asyncio.loop.connect_write_pipe") 메서드는 구현되지 않습니다.
- [서브 프로세스](asyncio-subprocess.md#asyncio-subprocess)는 지원되지 않습니다, 즉, [`loop.subprocess_exec()`](asyncio-eventloop.md#asyncio.loop.subprocess_exec "asyncio.loop.subprocess_exec") 와 [`loop.subprocess_shell()`](asyncio-eventloop.md#asyncio.loop.subprocess_shell "asyncio.loop.subprocess_shell") 메서드가 구현되지 않습니다.

[`ProactorEventLoop`](asyncio-eventloop.md#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")에는 다음과 같은 제약이 있습니다:

- [`loop.add_reader()`](asyncio-eventloop.md#asyncio.loop.add_reader "asyncio.loop.add_reader")와 [`loop.add_writer()`](asyncio-eventloop.md#asyncio.loop.add_writer "asyncio.loop.add_writer") 메서드는 지원되지 않습니다.
- [`loop.connect_read_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_read_pipe "asyncio.loop.connect_read_pipe")와 [`loop.connect_write_pipe()`](asyncio-eventloop.md#asyncio.loop.connect_write_pipe "asyncio.loop.connect_write_pipe")는 중첩(overlapped) I/O용으로 열린 핸들만 받아들입니다. 어떤 객체가 지원되는지는 [지원되는 파이프 객체](asyncio-eventloop.md#asyncio-pipe-objects)를 참조하세요.

윈도우에서 단조 시계의 해상도는 대개 15.6 밀리초 근처입니다. 최상의 해상도는 0.5 밀리초입니다. 해상도는 하드웨어([HPET](https://en.wikipedia.org/wiki/High_Precision_Event_Timer)이 사용 가능한지)와 윈도우 구성에 따라 다릅니다.

### 윈도우에서의 서브 프로세스 지원

윈도우에서, 기본 이벤트 루프 [`ProactorEventLoop`](asyncio-eventloop.md#asyncio.ProactorEventLoop "asyncio.ProactorEventLoop")는 서브 프로세스를 지원하지만, [`SelectorEventLoop`](asyncio-eventloop.md#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")는 그렇지 않습니다.

## macOS

최신 macOS 버전은 완전하게 지원됩니다.

macOS <= 10.8

macOS 10.6, 10.7 및 10.8에서, 기본 이벤트 루프는 [`selectors.KqueueSelector`](selectors.md#selectors.KqueueSelector "selectors.KqueueSelector")를 사용하는데, 이 버전에서는 문자 장치를 지원하지 않습니다. 이러한 이전 버전의 macOS에서 문자 장치를 지원하려면, [`SelectorEventLoop`](asyncio-eventloop.md#asyncio.SelectorEventLoop "asyncio.SelectorEventLoop")가 [`SelectSelector`](selectors.md#selectors.SelectSelector "selectors.SelectSelector") 나 [`PollSelector`](selectors.md#selectors.PollSelector "selectors.PollSelector")를 사용하도록 수동으로 구성할 수 있습니다. 예:

```python
import asyncio
import selectors

selector = selectors.SelectSelector()
loop = asyncio.SelectorEventLoop(selector)
asyncio.set_event_loop(loop)
```
