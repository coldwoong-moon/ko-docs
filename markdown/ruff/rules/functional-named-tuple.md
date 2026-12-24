<!-- 원문: https://docs.astral.sh/ruff/rules/functional-named-tuple/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# functional-named-tuple (UP014)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27functional-named-tuple%27%20OR%20UP014)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Ffunctional_named_tuple.rs#L55" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

함수형 문법을 사용하는 `NamedTuple` 선언을 검사합니다.

## 왜 나쁜가요?

`NamedTuple` 서브클래스는 함수형 문법(`Foo = NamedTuple(...)`) 또는 클래스 문법(`class Foo(NamedTuple): ...`)으로 정의할 수 있습니다.

클래스 문법이 더 읽기 쉬우며, 주로 `collections.namedtuple`과의 하위 호환성을 위해 존재하는 함수형 문법보다 일반적으로 선호됩니다.

## 예제

```python
from typing import NamedTuple

Foo = NamedTuple("Foo", [("a", int), ("b", str)])
```

다음과 같이 고칩니다.

```python
from typing import NamedTuple


class Foo(NamedTuple):
    a: int
    b: str
```

## 수정 안전성

`NamedTuple` 정의 범위 안에 주석이 있으면 자동 수정 시 그 주석이 사라지므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `typing.NamedTuple`](https://docs.python.org/3/library/typing.html#typing.NamedTuple)
