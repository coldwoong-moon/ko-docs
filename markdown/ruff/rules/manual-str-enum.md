<!-- 원문: https://docs.astral.sh/ruff/rules/manual-str-enum/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-str-enum (UP042)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-str-enum%27%20OR%20UP042)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fmanual_str_enum.rs#L84" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`str`과 `enum.Enum`을 모두 상속하는 클래스를 검사합니다.

## 왜 나쁜가요?

Python 3.11은 `enum.StrEnum`을 도입했으며, `str`과 `enum.Enum`을 모두 상속하는 것보다 이를 사용하는 것이 좋습니다.

## 예제

```python
import enum


class Foo(str, enum.Enum): ...
```

다음과 같이 고칩니다.

```python
import enum


class Foo(enum.StrEnum): ...
```

## 수정 안전성

Python 3.11은 `str`과 `enum.Enum`을 모두 상속하는 열거형에 대해 [호환성을 깨는 변경][breaking change]을 도입했습니다. 다음 열거형을 살펴보세요.

```python
from enum import Enum


class Foo(str, Enum):
    BAR = "bar"
```

Python 3.11에서 `Foo.BAR`의 서식화된 표현은 다음과 같이 바뀌었습니다.

```python
# Python 3.10
f"{Foo.BAR}"  # > bar
# Python 3.11
f"{Foo.BAR}"  # > Foo.BAR
```

`str`과 `enum.Enum`에서 `enum.StrEnum`으로 마이그레이션하면 이전 동작이 복원되어 다음과 같이 됩니다.

```python
from enum import StrEnum


class Foo(StrEnum):
    BAR = "bar"


f"{Foo.BAR}"  # > bar
```

따라서 `enum.StrEnum`으로 마이그레이션하면 Python 3.11의 동작에 의존하는 코드의 동작이 바뀝니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [enum.StrEnum](https://docs.python.org/3/library/enum.html#enum.StrEnum)

[breaking change]: https://blog.pecar.me/python-enum
[target-version]: ../settings.md#target-version
