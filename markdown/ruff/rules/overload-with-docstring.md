<!-- 원문: https://docs.astral.sh/ruff/rules/overload-with-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# overload-with-docstring (D418)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.71">v0.0.71</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27overload-with-docstring%27%20OR%20D418)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fif_needed.rs#L76" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

docstring이 포함된 `@overload` 함수 정의를 검사합니다.

## 왜 나쁜가요?

`@overload` 데코레이터는 타입 검사를 지원하기 위해 주어진 함수에 대해 호환되는 여러 시그니처를 정의하는 데 사용합니다. 일련의 `@overload` 정의 뒤에는 함수의 구현을 담은, 데코레이터가 없는 정의가 하나 있어야 합니다.

`@overload` 함수 정의에는 docstring이 포함되어서는 안 됩니다. 대신 구현을 담은, 데코레이터가 없는 정의에 docstring을 두어야 합니다.

이 규칙은 구현을 포함하지 않는 스텁 파일에는 적용되지 않습니다.

## 예제

```python
from typing import overload


@overload
def factorial(n: int) -> int:
    """Return the factorial of n."""


@overload
def factorial(n: float) -> float:
    """Return the factorial of n."""


def factorial(n):
    """Return the factorial of n."""


factorial.__doc__  # "Return the factorial of n."
```

다음과 같이 고칩니다.

```python
from typing import overload


@overload
def factorial(n: int) -> int: ...


@overload
def factorial(n: float) -> float: ...


def factorial(n):
    """Return the factorial of n."""


factorial.__doc__  # "Return the factorial of n."
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)
- [Python 문서: `typing.overload`](https://docs.python.org/3/library/typing.html#typing.overload)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
