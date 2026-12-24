<!-- 원문: https://docs.astral.sh/ruff/rules/any-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# any-type (ANN401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.108">v0.0.108</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27any-type%27%20OR%20ANN401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_annotations%2Frules%2Fdefinition.rs#L536" target="_blank">소스 보기</a>
</small>

**[flake8-annotations](../rules.md#flake8-annotations-ann)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 인수와 반환값에 `Any`보다 더 구체적인 타입의 어노테이션이 있는지 검사합니다.

## 왜 나쁜가요?

`Any`는 제약이 없는 타입을 나타내는 특수한 타입입니다. 표현식에 `Any` 타입 어노테이션이 있으면 타입 검사기는 그 표현식에 대한 모든 연산을 허용합니다.

표현식의 타입은 명시적으로 지정하고, `Any`는 정말로 필요할 때만 "비상구"로 사용하는 것이 좋습니다.

## 예제

```python
from typing import Any


def foo(x: Any) -> Any: ...
```

다음과 같이 고칩니다.

```python
def foo(x: int) -> int: ...
```

## 알려진 문제

타입 별칭은 지원되지 않으며 거짓 양성으로 이어질 수 있습니다. 예를 들어 다음은 의도치 않게 이 규칙을 발생시킵니다.

```python
from typing import Any

MyAny = Any


def foo(x: MyAny): ...
```

## 옵션

- [`lint.flake8-annotations.allow-star-arg-any`][lint.flake8-annotations.allow-star-arg-any]

## 참고 자료

- [타이핑 명세: `Any`](https://typing.python.org/en/latest/spec/special-types.html#any)
- [Python 문서: `typing.Any`](https://docs.python.org/3/library/typing.html#typing.Any)
- [Mypy 문서: Any 타입](https://mypy.readthedocs.io/en/stable/kinds_of_types.html#the-any-type)

[lint.flake8-annotations.allow-star-arg-any]: ../settings.md#lint_flake8-annotations_allow-star-arg-any
