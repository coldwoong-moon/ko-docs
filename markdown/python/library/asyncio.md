<!-- 원문: https://docs.python.org/3.15/library/asyncio.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `asyncio` — 비동기 I/O

---

Hello World!

```python
import asyncio

async def main():
    print('Hello ...')
    await asyncio.sleep(1)
    print('... World!')

asyncio.run(main())
```

asyncio는 **async/await** 구문을 사용하여 **동시성** 코드를 작성하는 라이브러리입니다.

asyncio는 고성능 네트워크 및 웹 서버, 데이터베이스 연결 라이브러리, 분산 작업 큐 등을 제공하는 여러 파이썬 비동기 프레임워크의 기반으로 사용됩니다.

asyncio는 종종 IO 병목이면서 고수준의 **구조화된** 네트워크 코드에 가장 적합합니다.

더 보기

**[asyncio의 개념적 개요](../howto/a-conceptual-overview-of-asyncio.md#a-conceptual-overview-of-asyncio)**
  asyncio의 기본 원리에 대한 설명.

asyncio는 다음과 같은 작업을 위한 **고수준** API 집합을 제공합니다:

- [파이썬 코루틴들](asyncio-task.md#coroutine)을 동시에 실행하고 실행을 완전히 제어할 수 있습니다.
- [네트워크 IO와 IPC](asyncio-stream.md#asyncio-streams)를 수행합니다;
- [자식 프로세스](asyncio-subprocess.md#asyncio-subprocess)를 제어합니다;
- [큐](asyncio-queue.md#asyncio-queues)를 통해 작업을 분산합니다;
- 동시성 코드를 [동기화](asyncio-sync.md#asyncio-sync)합니다;

**인트로스펙션(introspection)**을 위해, asyncio는 다음을 위한 API와 도구를 제공합니다:

- 태스크와 퓨처의 [비동기 호출 그래프](asyncio-graph.md#asyncio-graph) 검사;
- [명령 줄 도구](asyncio-tools.md#asyncio-introspection-tools)를 사용하여 실행 중인 다른 파이썬 프로세스의 태스크 검사;

또한, *라이브러리와 프레임워크 개발자*가 다음과 같은 작업을 할 수 있도록 하는 **저수준** API가 있습니다:

- [네트워킹](asyncio-eventloop.md#loop-create-server), [자식 프로세스](asyncio-eventloop.md#loop-subprocess-exec) 실행, [OS 시그널](asyncio-eventloop.md#loop-add-signal-handler) 처리 등의 비동기 API를 제공하는 [이벤트 루프](asyncio-eventloop.md#asyncio-event-loop)를 만들고 관리합니다.
- [트랜스포트](asyncio-protocol.md#asyncio-transports-protocols)를 사용하여 효율적인 프로토콜을 구현합니다.
- 콜백 기반 라이브러리와 async/await 구문을 사용한 코드 간에 [다리를 놓습니다](asyncio-future.md#asyncio-futures).

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

asyncio REPL

[REPL](../glossary.md#term-REPL)에서 `asyncio` 동시성 컨텍스트를 실험해 볼 수 있습니다:

```pycon
$ python -m asyncio
asyncio REPL ...
Use "await" directly instead of "asyncio.run()".
Type "help", "copyright", "credits" or "license" for more information.
>>> import asyncio
>>> await asyncio.sleep(10, result='hello')
'hello'
```

이 REPL은 [`PYTHON_BASIC_REPL`](../using/cmdline.md#envvar-PYTHON_BASIC_REPL)과의 제한적인 호환성을 제공합니다. 전체 기능과 최신 기능을 사용하려면 기본 REPL을 사용하는 것이 좋습니다.

인자 없이 [감사 이벤트](sys.md#auditing) `cpython.run_stdin`을 발생시킵니다.

버전 3.12.5에서 변경: (3.11.10, 3.10.15, 3.9.20 및 3.8.20에서도) 감사 이벤트를 발생시킵니다.

버전 3.13에서 변경: 가능하면 PyREPL을 사용하며, 이 경우 [`PYTHONSTARTUP`](../using/cmdline.md#envvar-PYTHONSTARTUP)도 실행됩니다. 감사 이벤트를 발생시킵니다.

레퍼런스

고수준 API

- [실행기](asyncio-runner.md)
- [코루틴과 태스크](asyncio-task.md)
- [스트림](asyncio-stream.md)
- [동기화 프리미티브](asyncio-sync.md)
- [서브 프로세스](asyncio-subprocess.md)
- [큐](asyncio-queue.md)
- [예외](asyncio-exceptions.md)

인트로스펙션 API

- [호출 그래프 인트로스펙션](asyncio-graph.md)
- [명령 줄 인트로스펙션 도구](asyncio-tools.md)

저수준 API

- [이벤트 루프](asyncio-eventloop.md)
- [퓨처](asyncio-future.md)
- [트랜스포트와 프로토콜](asyncio-protocol.md)
- [정책](asyncio-policy.md)
- [플랫폼 지원](asyncio-platforms.md)
- [확장하기](asyncio-extending.md)

가이드 및 자습서

- [고수준 API 색인](asyncio-api-index.md)
- [저수준 API 색인](asyncio-llapi-index.md)
- [asyncio로 개발하기](asyncio-dev.md)
- [asyncio와 자유 스레드 파이썬](asyncio-threading.md)

참고

asyncio의 소스 코드는 [Lib/asyncio/](https://github.com/python/cpython/tree/3.15/Lib/asyncio/)에서 찾을 수 있습니다.
