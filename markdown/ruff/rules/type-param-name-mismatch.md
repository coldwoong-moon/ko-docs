<!-- 원문: https://docs.astral.sh/ruff/rules/type-param-name-mismatch/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# type-param-name-mismatch (PLC0132)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.277">v0.0.277</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27type-param-name-mismatch%27%20OR%20PLC0132)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftype_param_name_mismatch.rs#L42" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

타입 매개변수의 이름이 대입되는 변수의 이름과 일치하지 않는 `TypeVar`, `TypeVarTuple`, `ParamSpec`, `NewType` 정의를 검사합니다.

## 왜 나쁜가요?

`TypeVar`나 관련 타입 매개변수를 정의할 때 Python에서는 타입 매개변수의 이름을 지정할 수 있습니다. [PEP 484]에 따르면 `TypeVar` 생성자에 제공하는 이름은 대입되는 변수의 이름과 같아야 합니다.

## 예제

```python
from typing import TypeVar

T = TypeVar("U")
```

다음과 같이 고칩니다.

```python
from typing import TypeVar

T = TypeVar("T")
```

## 참고 자료

- [Python 문서: `typing` - 타입 힌트 지원](https://docs.python.org/3/library/typing.html)
- [PEP 484 – Type Hints: Generics](https://peps.python.org/pep-0484/#generics)

[pep 484]: https://peps.python.org/pep-0484/#generics
