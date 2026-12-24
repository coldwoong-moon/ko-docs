<!-- 원문: https://docs.astral.sh/ruff/rules/class-with-mixed-type-vars/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# class-with-mixed-type-vars (RUF053)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27class-with-mixed-type-vars%27%20OR%20RUF053)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fclass_with_mixed_type_vars.rs#L65" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

[PEP 695] [타입 매개변수 목록][type parameter lists]이 있으면서 `typing.Generic`이나 `typing_extensions.Generic`도 상속하는 클래스를 검사합니다.

## 왜 나쁜가요?

이러한 클래스는 런타임에 오류를 일으킵니다.

```python
from typing import Generic, TypeVar

U = TypeVar("U")

# TypeError: Cannot inherit from Generic[...] multiple times.
class C[T](Generic[U]): ...
```

## 예제

```python
from typing import Generic, ParamSpec, TypeVar, TypeVarTuple

U = TypeVar("U")
P = ParamSpec("P")
Ts = TypeVarTuple("Ts")


class C[T](Generic[U, P, *Ts]): ...
```

다음과 같이 고칩니다.

```python
class C[T, U, **P, *Ts]: ...
```

## 수정 안전성

이 수정은 런타임 동작을 바꾸므로 항상 안전하지 않은 것으로 표시됩니다. 또한 수정 범위 안의 주석은 보존되지 않습니다.

## 참고 자료

- [Python 문서: 사용자 정의 제네릭 타입](https://docs.python.org/3/library/typing.html#user-defined-generic-types)
- [Python 문서: 타입 매개변수 목록](https://docs.python.org/3/reference/compound_stmts.html#type-params)
- [PEP 695 - 타입 매개변수 구문](https://peps.python.org/pep-0695/)

[pep 695]: https://peps.python.org/pep-0695/
[type parameter lists]: https://docs.python.org/3/reference/compound_stmts.html#type-params
