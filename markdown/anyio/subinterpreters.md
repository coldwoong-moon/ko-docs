<!-- 원문: https://anyio.readthedocs.io/en/stable/subinterpreters.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브인터프리터 다루기

서브인터프리터는 워커 스레드와 워커 프로세스의 중간 지점을 제공합니다. 서브프로세스를 생성하는 오버헤드와 복잡성을 피하면서 여러 CPU 코어를 활용하여 Python 코드를 실행할 수 있게 합니다.

경고

서브인터프리터 지원은 **실험적**인 것으로 간주됩니다. 서브인터프리터를 관리하는 하부 Python API는 아직 확정되지 않았으며, 실제 환경에서 거의 테스트되지 않았습니다. 따라서 아직 중요한 용도로 이 기능을 사용하는 것은 권장하지 않습니다.

## 워커 인터프리터에서 함수 실행하기

워커 인터프리터에서 함수를 실행하는 것은 다음과 같은 경우에 의미가 있습니다:

- 병렬로 실행하려는 코드가 CPU 집약적인 경우
- 코드가 순수 Python 코드이거나, 전역 인터프리터 록(GIL)을 해제하지 않는 확장 코드인 경우

실행하려는 코드가 블로킹 네트워크 I/O나 파일 I/O만 수행한다면, 대신 [워커 스레드](threads.md)를 사용하는 것이 더 좋습니다.

[`to_interpreter.run_sync()`](api.md#anyio.to_interpreter.run_sync "anyio.to_interpreter.run_sync")를 사용하여 수행합니다:

```python
from yourothermodule import cpu_intensive_function

from anyio import run, to_interpreter

async def main() -> None:
    result = await to_interpreter.run_sync(cpu_intensive_function, "Hello, ", "world!")
    print(result)

run(main)
```

## 제한 사항

- 서브인터프리터는 Python 3.13 이상에서만 지원됩니다
- `__main__` 모듈의 코드는 이것으로 실행할 수 없습니다(결과적으로 이는 REPL에서 정의된 모든 함수에 적용됩니다)
- 대상 함수는 취소에 반응할 수 없습니다
- 스레드와 달리, 서브인터프리터에서 실행되는 코드는 변경 가능한 데이터를 다른 인터프리터/스레드와 공유할 수 없습니다(그러나 *변경 불가능한* 데이터를 공유하는 것은 괜찮습니다)
