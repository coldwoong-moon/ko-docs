<!-- 원문: https://anyio.readthedocs.io/en/stable/subprocesses.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브프로세스 사용하기

AnyIO를 사용하면 일회성 호출로, 또는 서브프로세스를 더 세밀하게 제어할 수 있는 프로세스 핸들을 여는 방식으로, 서브프로세스에서 임의의 실행 파일을 실행할 수 있습니다.

명령을 문자열로 제공하거나(이 경우 기본 셸에 전달되며, [`subprocess.run()`](../python/library/subprocess.md#subprocess.run "(in Python v3.15)")의 `shell=True`와 동등합니다), 문자열의 시퀀스로 제공할 수 있습니다(`shell=False`). 후자의 경우 실행 파일은 시퀀스의 첫 번째 항목이고 나머지는 실행 파일에 전달되는 인자입니다.

## 일회성 명령 실행하기

한 번의 호출로 외부 명령을 실행하려면 [`run_process()`](api.md#anyio.run_process "anyio.run_process")를 사용하세요:

```python
from anyio import run, run_process

async def main() -> None:
    result = await run_process("ps")
    print(result.stdout.decode())

run(main)
```

위의 코드 조각은 셸 내에서 `ps` 명령을 실행합니다. 직접 실행하려면 다음과 같이 합니다:

```python
from anyio import run, run_process

async def main() -> None:
    result = await run_process(["ps"])
    print(result.stdout.decode())

run(main)
```

## 프로세스 다루기

서브프로세스와의 상호 작용에 더 복잡한 요구 사항이 있을 때는 [`open_process()`](api.md#anyio.open_process "anyio.open_process")로 실행할 수 있습니다:

```python
from anyio import open_process, run
from anyio.streams.text import TextReceiveStream

async def main() -> None:
    async with await open_process(["ps"]) as process:
        assert process.stdout is not None
        async for text in TextReceiveStream(process.stdout):
            print(text)

run(main)
```

자세한 내용은 [`Process`](api.md#anyio.abc.Process "anyio.abc.Process")의 API 문서를 참조하세요.

## 워커 프로세스에서 함수 실행하기

CPU 집약적인 코드를 실행해야 할 때는 워커 프로세스가 스레드보다 낫습니다. Python 3.13 이상의 실험적인 자유 스레드 빌드를 제외하면, 현재 Python 구현은 여러 스레드에서 동시에 Python 코드를 실행할 수 없기 때문입니다.

이 규칙의 예외는 다음과 같습니다:

1. 블로킹 I/O 연산
2. 전역 인터프리터 록을 명시적으로 해제하는 C 확장 코드
3. [서브인터프리터 워커](subinterpreters.md)(실험적, Python 3.13 이상에서 사용 가능)

실행하려는 코드가 이 범주에 속하지 않는다면, 여러 CPU 코어를 활용하기 위해 대신 워커 프로세스를 사용하는 것이 가장 좋습니다. 이는 [`to_process.run_sync()`](api.md#anyio.to_process.run_sync "anyio.to_process.run_sync")를 사용하여 수행합니다:

```python
import time

from anyio import run, to_process

def cpu_intensive_function(arg1: str, arg2: str) -> str:
    time.sleep(1)
    return arg1 + arg2

async def main() -> None:
    result = await to_process.run_sync(cpu_intensive_function, "Hello, ", "world!")
    print(result)

# This check is important when the application uses to_process.run_sync()
if __name__ == "__main__":
    run(main)
```

### 기술적 세부 사항

전달되는 인자와 반환 값에 대해 몇 가지 제한이 있습니다:

- 인자는 (사용 가능한 가장 높은 프로토콜을 사용하여) 피클할 수 있어야 합니다
- 반환 값은 (사용 가능한 가장 높은 프로토콜을 사용하여) 피클할 수 있어야 합니다
- 대상 콜러블은 임포트할 수 있어야 합니다(람다와 내부 함수는 동작하지 않습니다)

기타 고려 사항:

- `cancellable=False` 실행이라도 요청이 워커 프로세스로 전송되기 전에는 취소될 수 있습니다
- 취소 가능한 호출이 워커 프로세스에서 실행되는 동안 취소되면, 워커 프로세스는 강제 종료됩니다
- 워커 프로세스는 부모의 `__main__` 모듈을 임포트하므로, 무한 재귀를 피하려면 `if __name__ == '__main__':`을 사용하여 임포트 시점의 부작용을 방지해야 합니다
- `sys.stdin`과 `sys.stdout`, `sys.stderr`은 `/dev/null`로 리디렉션되므로 [`print()`](../python/builtins/functions.md#print "(in Python v3.15)")와 [`input()`](../python/builtins/functions.md#input "(in Python v3.15)")은 동작하지 않습니다
- 워커 프로세스는 5분 동안 비활성 상태이거나 이벤트 루프가 끝나면 종료됩니다

  - asyncio에서 제대로 정리되려면 [`asyncio.run()`](../python/library/asyncio-runner.md#asyncio.run "(in Python v3.15)")이나 [`anyio.run()`](api.md#anyio.run "anyio.run")을 사용해야 합니다
- Multiprocessing 스타일의 동기화 프리미티브는 현재 사용할 수 없습니다
