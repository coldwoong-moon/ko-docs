<!-- 원문: https://docs.astral.sh/ruff/rules/type-name-incorrect-variance/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# type-name-incorrect-variance (PLC0105)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.278">v0.0.278</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27type-name-incorrect-variance%27%20OR%20PLC0105)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftype_name_incorrect_variance.rs#L46" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

연결된 타입 매개변수의 변성과 일치하지 않는 타입 이름을 검사합니다.

## 왜 나쁜가요?

[PEP 484]에서는 공변 타입 매개변수와 반공변 타입 매개변수에 각각 `_co`와 `_contra` 접미사를 사용하도록 권장합니다(불변 타입 매개변수에는 이러한 접미사가 없어야 합니다).

## 예제

```python
from typing import TypeVar

T = TypeVar("T", covariant=True)
U = TypeVar("U", contravariant=True)
V_co = TypeVar("V_co")
```

다음과 같이 고칩니다.

```python
from typing import TypeVar

T_co = TypeVar("T_co", covariant=True)
U_contra = TypeVar("U_contra", contravariant=True)
V = TypeVar("V")
```

## 참고 자료

- [Python 문서: `typing` - 타입 힌트 지원](https://docs.python.org/3/library/typing.html)
- [PEP 483 – The Theory of Type Hints: Covariance and Contravariance](https://peps.python.org/pep-0483/#covariance-and-contravariance)
- [PEP 484 – Type Hints: Covariance and contravariance](https://peps.python.org/pep-0484/#covariance-and-contravariance)

[pep 484]: https://peps.python.org/pep-0484/
