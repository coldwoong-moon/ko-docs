<!-- 원문: https://docs.astral.sh/ruff/rules/type-bivariance/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# type-bivariance (PLC0131)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.278">v0.0.278</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27type-bivariance%27%20OR%20PLC0131)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftype_bivariance.rs#L57" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

타입이 공변(covariant)이면서 반공변(contravariant)인 `TypeVar` 및 `ParamSpec` 정의를 검사합니다.

## 왜 나쁜가요?

기본적으로 Python의 제네릭 타입은 불변(invariant)이지만, `covariant` 및 `contravariant` 키워드 인수를 통해 공변 또는 반공변으로 표시할 수 있습니다. API에서는 타입을 공변인 동시에 반공변으로 표시할 수 있지만, 타입 시스템에서 지원하지 않으므로 피해야 합니다.

대신 타입의 변성을 공변, 반공변, 불변 중 하나로 변경하세요. 공변성과 반공변성을 모두 나타내려면 별도의 타입 매개변수 두 개를 사용하는 것을 고려하세요.

배경 설명: "불변" 제네릭 타입은 타입 매개변수와 정확히 일치하는 값만 받아들입니다. 예를 들어 `list[Dog]`는 `list[Dog]`만 받아들이며, `list[Animal]`(슈퍼클래스)이나 `list[Bulldog]`(서브클래스)는 받아들이지 않습니다. 이것이 Python 제네릭 타입의 기본 동작입니다.

"공변" 제네릭 타입은 타입 매개변수의 서브클래스를 받아들입니다. 예를 들어 `Sequence[Animal]`은 `Sequence[Dog]`를 받아들입니다. "반공변" 제네릭 타입은 타입 매개변수의 슈퍼클래스를 받아들입니다. 예를 들어 `Callable[Dog]`는 `Callable[Animal]`을 받아들입니다.

## 예제

```python
from typing import TypeVar

T = TypeVar("T", covariant=True, contravariant=True)
```

다음과 같이 고칩니다.

```python
from typing import TypeVar

T_co = TypeVar("T_co", covariant=True)
T_contra = TypeVar("T_contra", contravariant=True)
```

## 참고 자료

- [Python 문서: `typing` - 타입 힌트 지원](https://docs.python.org/3/library/typing.html)
- [PEP 483 – The Theory of Type Hints: Covariance and Contravariance](https://peps.python.org/pep-0483/#covariance-and-contravariance)
- [PEP 484 – Type Hints: Covariance and contravariance](https://peps.python.org/pep-0484/#covariance-and-contravariance)
