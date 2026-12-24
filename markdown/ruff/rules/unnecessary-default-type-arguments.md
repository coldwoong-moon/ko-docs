<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-default-type-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-default-type-arguments (UP043)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-default-type-arguments%27%20OR%20UP043)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_default_type_arguments.rs#L63" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

Python 3.13 이상에서 `Generator`와 `AsyncGenerator`의 불필요한 기본 타입 인수를 검사합니다.

## 왜 나쁜가요?

Python 3.13에서는 타입 매개변수에 기본값을 지정하는 기능을 도입했습니다. 이 변경에 따라 여러 표준 라이브러리 클래스가 일부 타입 매개변수에 기본값을 추가하도록 업데이트되었습니다. 예를 들어 `Generator`의 두 번째와 세 번째 타입 매개변수의 기본값이 이제 `None`이므로 `Generator[int]`는 이제 `Generator[int, None, None]`과 동등합니다.

기본값과 일치하는 타입 인수를 생략하면 코드가 더 간결하고 읽기 쉬워집니다.

## 예제

```python
from collections.abc import Generator, AsyncGenerator


def sync_gen() -> Generator[int, None, None]:
    yield 42


async def async_gen() -> AsyncGenerator[int, None]:
    yield 42
```

다음과 같이 고칩니다.

```python
from collections.abc import Generator, AsyncGenerator


def sync_gen() -> Generator[int]:
    yield 42


async def async_gen() -> AsyncGenerator[int]:
    yield 42
```

## 수정 안전성

타입 어노테이션에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [PEP 696 – Type Defaults for Type Parameters](https://peps.python.org/pep-0696/)
- [제너레이터와 코루틴 어노테이션](https://docs.python.org/3/library/typing.html#annotating-generators-and-coroutines)
- [Python 문서: `typing.Generator`](https://docs.python.org/3/library/typing.html#typing.Generator)
- [Python 문서: `typing.AsyncGenerator`](https://docs.python.org/3/library/typing.html#typing.AsyncGenerator)

[target-version]: ../settings.md#target-version
