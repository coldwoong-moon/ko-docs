<!-- 원문: https://docs.astral.sh/ruff/rules/implicit-optional/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# implicit-optional (RUF013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27implicit-optional%27%20OR%20RUF013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fimplicit_optional.rs#L92" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

매개변수 기본값이 `None`일 때 타입 어노테이션에서 암시적 `Optional`을 사용하는 것을 검사합니다.

[`lint.future-annotations`][lint.future-annotations]가 `true`로 설정되어 있으면, `from __future__ import annotations`를 추가하여 3.10 이전 Python 버전에서 `|` 연산자를 사용할 수 있게 되는 경우 이 임포트를 추가합니다.

## 왜 나쁜가요?

암시적 `Optional`은 [PEP 484]에서 금지되어 있습니다. 혼란스러우며 타입 시스템의 나머지 부분과 일관되지 않습니다.

대신 `Optional[T]`를 사용하는 것이 권장됩니다. Python 3.10 이상에서는 `T | None`을 사용할 수도 있습니다.

## 예제

```python
def foo(arg: int = None):
    pass
```

다음과 같이 고칩니다.

```python
from typing import Optional


def foo(arg: Optional[int] = None):
    pass
```

또는 Python 3.10 이상에서는 다음과 같이 고칩니다.

```python
def foo(arg: int | None = None):
    pass
```

Python 3.9 이하에서 `|` 연산자를 사용하려면 future 임포트를 사용할 수 있습니다.

```python
from __future__ import annotations


def foo(arg: int | None = None):
    pass
```

## 제한 사항

타입 별칭과 기타 사용자 정의 타입은 지원되지 않으며 거짓 음성이 발생할 수 있습니다. 예를 들어 다음 코드는 표시되지 않습니다.

```python
Text = str | bytes


class Custom: ...


def foo(text_arg: Text = None, custom_arg: Custom = None):
    pass
```

## 옵션

- [`target-version`][target-version]
- [`lint.future-annotations`][lint.future-annotations]

## 수정 안전성

이 수정은 타입 힌트에 의존하는 코드의 동작을 바꿀 수 있고, 기본값이 항상 적절하다고 가정하지만 실제로는 그렇지 않을 수 있으므로 항상 안전하지 않은 것으로 표시됩니다.

[lint.future-annotations]: ../settings.md#lint_future-annotations
[pep 484]: https://peps.python.org/pep-0484/#union-types
[target-version]: ../settings.md#target-version
