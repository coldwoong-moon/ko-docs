<!-- 원문: https://anyio.readthedocs.io/en/stable/signals.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 운영 체제 시그널 받기

애플리케이션으로 전송된 시그널을 의미 있는 방식으로 받는 것이 유용할 때가 있습니다. 예를 들어, `signal.SIGTERM` 시그널을 받으면 애플리케이션은 우아하게 종료될 것으로 기대됩니다. 마찬가지로 `SIGHUP`은 애플리케이션에 구성을 다시 로드하도록 요청하는 수단으로 자주 사용됩니다.

AnyIO는 관심 있는 시그널을 받을 수 있는 간단한 메커니즘을 제공합니다:

```python
import signal

from anyio import open_signal_receiver, run

async def main() -> None:
    with open_signal_receiver(signal.SIGTERM, signal.SIGHUP) as signals:
        async for signum in signals:
            if signum == signal.SIGTERM:
                return
            elif signum == signal.SIGHUP:
                print("Reloading configuration")

run(main)
```

참고

시그널 핸들러는 메인 스레드에만 설치할 수 있으므로, 예를 들어 이벤트 루프가 [`BlockingPortal`](api.md#anyio.from_thread.BlockingPortal "anyio.from_thread.BlockingPortal")을 통해 실행되는 경우에는 동작하지 않습니다.

참고

Windows는 시그널을 네이티브로 지원하지 않으므로, 크로스 플랫폼 애플리케이션에서 이에 의존하지 마세요.

## KeyboardInterrupt와 SystemExit 처리하기

기본적으로 백엔드마다 Ctrl+C(Windows에서는 Ctrl+Break) 키 조합과 외부 종료(각각 [`KeyboardInterrupt`](../python/builtins/exceptions.md#KeyboardInterrupt "(in Python v3.15)")와 [`SystemExit`](../python/builtins/exceptions.md#SystemExit "(in Python v3.15)"))를 다르게 처리합니다. Trio는 애플리케이션 내부에서 관련 예외를 발생시키는 반면, asyncio는 모든 태스크를 종료하고 빠져나갑니다. 이러한 상황에서 자체적인 정리를 수행해야 한다면 시그널 핸들러를 설치해야 합니다:

```python
import signal

from anyio import CancelScope, create_task_group, open_signal_receiver, run

async def signal_handler(scope: CancelScope) -> None:
    with open_signal_receiver(signal.SIGINT, signal.SIGTERM) as signals:
        async for signum in signals:
            if signum == signal.SIGINT:
                print("Ctrl+C pressed!")
            else:
                print("Terminated!")

            scope.cancel()
            return

async def main() -> None:
    async with create_task_group() as tg:
        tg.start_soon(signal_handler, tg.cancel_scope)
        ...  # proceed with starting the actual application logic

run(main)
```

참고

Windows는 [`SIGTERM`](../python/library/signal.md#signal.SIGTERM "(in Python v3.15)") 시그널을 지원하지 않으므로, Windows에서 우아한 종료를 위한 메커니즘이 필요하다면 다른 방법을 찾아야 합니다.
