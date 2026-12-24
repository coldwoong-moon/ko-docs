<!-- 원문: https://docs.astral.sh/ruff/rules/functional-typed-dict/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# functional-typed-dict (UP013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.155">v0.0.155</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27functional-typed-dict%27%20OR%20UP013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Ffunctional_typed_dict.rs#L66" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

함수형 문법을 사용하는 `TypedDict` 선언을 검사합니다.

## 왜 나쁜가요?

`TypedDict` 타입은 함수형 문법(`Foo = TypedDict(...)`) 또는 클래스 문법(`class Foo(TypedDict): ...`)으로 정의할 수 있습니다.

클래스 문법이 더 읽기 쉬우며 일반적으로 함수형 문법보다 선호됩니다.

그렇지만 클래스 기반 문법을 사용할 수 없는 상황도 있습니다. 이 규칙은 그런 경우에는 적용되지 않습니다. 구체적으로, `TypedDict` 필드 중 하나라도 다음에 해당하면 클래스 기반 문법을 사용할 수 없습니다.

- 유효한 [Python 식별자][python identifiers]가 아닌 것(예: `@x`)
- `in`과 같은 [Python 키워드][Python keywords]
- 클래스 기반 문법을 사용하면 런타임에 [이름 맹글링][name mangling]이 적용될
    `__id`와 같은 [비공개 이름][Private names]
- 클래스 기반 문법으로 사용하면 타입 검사기를 혼란스럽게 할 수 있는
    `__int__`와 같은 [던더 이름][Dunder names].

## 예제

```python
from typing import TypedDict

Foo = TypedDict("Foo", {"a": int, "b": str})
```

다음과 같이 고칩니다.

```python
from typing import TypedDict


class Foo(TypedDict):
    a: int
    b: str
```

## 수정 안전성

`TypedDict` 정의 범위 안에 주석이 있으면 자동 수정 시 그 주석이 사라지므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `typing.TypedDict`](https://docs.python.org/3/library/typing.html#typing.TypedDict)

[dunder names]: https://docs.python.org/3/reference/lexical_analysis.html#reserved-classes-of-identifiers
[name mangling]: https://docs.python.org/3/reference/expressions.html#private-name-mangling
[private names]: https://docs.python.org/3/tutorial/classes.html#private-variables
[python identifiers]: https://docs.python.org/3/reference/lexical_analysis.html#identifiers
[python keywords]: https://docs.python.org/3/reference/lexical_analysis.html#keywords
