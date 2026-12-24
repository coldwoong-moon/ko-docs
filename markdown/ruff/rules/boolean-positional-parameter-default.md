<!-- 원문: https://docs.astral.sh/ruff/rules/boolean-positional-parameter-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# boolean-positional-parameter-default (FBT002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.127">v0.0.127</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27boolean-positional-parameter-default%27%20OR%20FBT002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_boolean_trap%2Frules%2Fboolean_positional_parameter_default.rs#L102" target="_blank">소스 보기</a>
</small>

**[flake8-boolean-trap](../rules.md#flake8-boolean-trap-fbt)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 정의에서 불리언 위치 매개변수를 사용하는지 검사합니다. 불리언 기본값이 있는지를 기준으로 판단합니다.

## 왜 나쁜가요?

불리언 위치 인수로 함수를 호출하면 불리언 값의 의미가 호출자와 이후 코드를 읽는 사람에게 분명하지 않으므로 혼란스럽습니다.

또한 불리언을 사용하면 함수가 가능한 동작이 두 가지로만 제한되어 향후 함수를 확장하기 어려워집니다.

대신 `True`와 `False`의 경우를 별도의 구현으로 리팩터링하거나, `Enum`을 사용하거나, 매개변수를 키워드 전용으로 만들어 호출자가 인수를 제공할 때 명시적으로 지정하도록 하는 것을 고려하세요.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 예외로 둡니다. 상위 클래스 메서드를 재정의하는 하위 클래스 메서드의 시그니처를 변경하면 타입 검사기가 리스코프 치환 원칙 위반을 지적할 수 있기 때문입니다.

## 예제

```python
from math import ceil, floor


def round_number(number, up=True):
    return ceil(number) if up else floor(number)


round_number(1.5, True)  # What does `True` mean?
round_number(1.5, False)  # What does `False` mean?
```

대신 별도의 구현으로 리팩터링하세요.

```python
from math import ceil, floor


def round_up(number):
    return ceil(number)


def round_down(number):
    return floor(number)


round_up(1.5)
round_down(1.5)
```

또는 `Enum`을 사용하도록 리팩터링하세요.

```python
from enum import Enum


class RoundingMethod(Enum):
    UP = 1
    DOWN = 2


def round_number(value, method):
    return ceil(number) if method is RoundingMethod.UP else floor(number)


round_number(1.5, RoundingMethod.UP)
round_number(1.5, RoundingMethod.DOWN)
```

또는 매개변수를 키워드 전용으로 만드세요.

```python
from math import ceil, floor


def round_number(number, *, up=True):
    return ceil(number) if up else floor(number)


round_number(1.5, up=True)
round_number(1.5, up=False)
```

## 참고 자료

- [Python 문서: 호출](https://docs.python.org/3/reference/expressions.html#calls)
- [Adam Johnson의 _“불리언 함정”을 피하는 방법_](https://adamj.eu/tech/2021/07/10/python-type-hints-how-to-avoid-the-boolean-trap/)

[override]: https://docs.python.org/3/library/typing.html#typing.override
