<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-parameters/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-parameters (PLR0913)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.238">v0.0.238</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-parameters%27%20OR%20PLR0913)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_parameters.rs#L60" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

매개변수가 너무 많은 함수 정의를 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-args`][lint.pylint.max-args] 옵션의 구성에 따라 매개변수를 최대 5개까지 허용합니다.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 제외합니다. 서브클래스 메서드의 시그니처를 변경하여 메서드가 슈퍼클래스에 정의된 메서드를 호환되지 않게 재정의하면 타입 검사기가 리스코프 치환 원칙(Liskov Substitution Principle) 위반을 지적할 수 있습니다. 재정의하는 메서드를 명시적으로 `@override`로 데코레이트하면, 이 메서드가 슈퍼클래스의 메서드를 재정의하기 위한 것이고 타입 검사기가 이를 강제한다는 사실을 Ruff에 알립니다. 따라서 Ruff는 메서드의 매개변수가 너무 많은지에 대한 규칙을 적용하지 않아야 함을 알 수 있습니다.

## 왜 나쁜가요?

매개변수가 많은 함수는 이해하고 유지 관리하고 호출하기 어렵습니다. 매개변수가 많은 함수를 매개변수가 더 적은 작은 함수로 리팩터링하거나, 객체를 사용하여 관련된 값을 묶는 것을 고려하세요.

## 예제

```python
def calculate_position(x_pos, y_pos, z_pos, x_vel, y_vel, z_vel, time):
    new_x = x_pos + x_vel * time
    new_y = y_pos + y_vel * time
    new_z = z_pos + z_vel * time
    return new_x, new_y, new_z
```

다음과 같이 고칩니다.

```python
from typing import NamedTuple


class Vector(NamedTuple):
    x: float
    y: float
    z: float


def calculate_position(pos: Vector, vel: Vector, time: float) -> Vector:
    return Vector(*(p + v * time for p, v in zip(pos, vel)))
```

## 옵션

- [`lint.pylint.max-args`][lint.pylint.max-args]

[lint.pylint.max-args]: ../settings.md#lint_pylint_max-args
[override]: https://docs.python.org/3/library/typing.html#typing.override
