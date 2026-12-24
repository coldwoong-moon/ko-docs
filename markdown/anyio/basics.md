<!-- 원문: https://anyio.readthedocs.io/en/stable/basics.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 기초

AnyIO를 실행하려면 Python 3.10 이상이 필요합니다. AnyIO로 개발하거나 실험할 때는 [virtualenv](https://docs.python-guide.org/dev/virtualenvs/)를 설정하는 것이 좋습니다.

## 설치

AnyIO를 설치하려면 다음을 실행하세요:

```bash
pip install anyio
```

지원되는 버전의 [Trio](https://github.com/python-trio/trio)를 설치하려면, 다음과 같이 추가 항목으로 설치할 수 있습니다:

```bash
pip install anyio[trio]
```

## 비동기 프로그램 실행하기

가장 간단한 AnyIO 프로그램은 다음과 같습니다:

```python
from anyio import run

async def main() -> None:
    print("Hello, world!")

run(main)
```

이렇게 하면 위의 프로그램이 기본 백엔드(asyncio)에서 실행됩니다. 실행할 백엔드를 명시적으로 지정하려면 다음과 같이 `backend` 인자를 사용할 수 있습니다:

```python
run(main, backend='trio')
run(main, backend='asyncio')
```

그러나 AnyIO 코드를 반드시 [`run()`](api.md#anyio.run "anyio.run")으로 실행해야 하는 것은 아닙니다. 백엔드 라이브러리의 네이티브 `run()` 함수를 사용해도 됩니다:

```python
import sniffio
import trio

from anyio import sleep

async def main() -> None:
    print("Hello")
    await sleep(1)
    print("I'm running on", sniffio.current_async_library())

trio.run(main)
```

버전 4.0.0에서 변경: `asyncio` 백엔드에서, `anyio.run()`은 이제 3.11보다 오래된 Python에서 백포트된 버전의 [`asyncio.Runner`](../python/library/asyncio-runner.md#asyncio.Runner "(in Python v3.15)")를 사용합니다.

## 백엔드별 옵션

특정 백엔드에만 해당하는 옵션은 [`run()`](api.md#anyio.run "anyio.run")에 `backend_options` 인자로 전달할 수 있습니다:

```python
run(main, backend="asyncio", backend_options={"debug": True})
run(
    main,
    backend="trio",
    backend_options={"restrict_keyboard_interrupt_to_checkpoints": True}
)
```

다음은 각 백엔드에서 지원되는 옵션의 목록입니다:

**Asyncio**:

- [`asyncio.Runner`](../python/library/asyncio-runner.md#asyncio.Runner "(in Python v3.15)") 문서에서 다루는 옵션
- `use_uvloop`(`bool`, 기본값=False): 더 빠른 [uvloop](https://pypi.org/project/uvloop/) 이벤트 루프 구현을 사용합니다(이는 `loop_factory=uvloop.new_event_loop`, 또는 Windows를 사용하는 경우 `loop_factory=winloop.new_event_loop`를 전달하는 것의 축약이며, `loop_factory`에 `None`이 아닌 값이 전달되면 무시됩니다)

`use_uvloop=True`로 설정하려면 [uvloop](https://pypi.org/project/uvloop/)가, Windows에서는 [winloop](https://pypi.org/project/winloop/)가 설치되어 있어야 합니다. 이들은 선택적 의존성이며 AnyIO와 함께 설치되지 않습니다. `pip install uvloop`나 `pip install winloop`로 적절한 패키지를 설치하세요. 패키지가 없으면, 이벤트 루프를 시작할 때 표준 asyncio 이벤트 루프로 폴백하지 않고 [`ModuleNotFoundError`](../python/builtins/exceptions.md#ModuleNotFoundError "(in Python v3.15)")가 발생합니다. 표준 이벤트 루프를 사용하려면 `use_uvloop`를 기본값인 `False`로 두세요.

**Trio**: [공식 문서](https://trio.readthedocs.io/en/stable/reference-core.html#trio.run)에서 다루는 옵션

버전 3.2.0에서 변경: `use_uvloop`의 기본값이 `False`로 변경되었습니다.

버전 4.0.0에서 변경: `policy` 옵션이 `loop_factory`로 대체되었습니다.

## 네이티브 비동기 라이브러리 사용하기

AnyIO를 사용하면 AnyIO용으로 작성된 코드와 원하는 비동기 프레임워크용으로 작성된 코드를 섞어서 사용할 수 있습니다. 다만 명심해야 할 몇 가지 규칙이 있습니다:

- 실행 중인 백엔드의 “네이티브” 라이브러리만 사용할 수 있습니다. 예를 들어, [Trio](https://github.com/python-trio/trio)용으로 작성된 라이브러리를 asyncio용으로 작성된 라이브러리와 함께 사용할 수 없습니다.
- [Trio](https://github.com/python-trio/trio) 이외의 백엔드에서 이러한 “네이티브” 라이브러리가 생성한 태스크는 AnyIO가 강제하는 취소 규칙의 적용을 받지 않습니다
- AnyIO 외부에서 생성된 스레드는 [`from_thread.run()`](api.md#anyio.from_thread.run "anyio.from_thread.run")을 사용하여 비동기 코드를 호출할 수 없습니다

더 보기

[asyncio와 AnyIO의 취소 의미론 차이](cancellation.md#asyncio-cancellation)
