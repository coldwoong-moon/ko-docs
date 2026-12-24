<!-- 원문: https://docs.astral.sh/ruff/rules/custom-type-var-for-self/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# custom-type-var-for-self (PYI019)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.283">v0.0.283</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27custom-type-var-for-self%27%20OR%20PYI019)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fcustom_type_var_for_self.rs#L92" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

[`Self`][self]를 사용할 수 있는데도 어노테이션에서 사용자 지정 [`TypeVar`][typing_typevar]를 사용하는 메서드를 검사합니다.

## 왜 나쁜가요?

의미론은 대개 동일하지만, ([PEP 673]에 따르면) 사용자 지정 `TypeVar`보다 `Self`를 사용하는 편이 더 직관적이고 간결합니다. 예를 들어 `Self`를 사용하면 일반적으로 `self`와 `cls` 인수의 타입 매개변수를 생략할 수 있습니다.

이 검사는 현재 `self`를 반환하는 인스턴스 메서드, `cls`의 인스턴스를 반환하는 클래스 메서드, `cls`를 반환하는 클래스 메서드, `__new__` 메서드에 적용됩니다.

## 예제

```pyi
from typing import TypeVar

_S = TypeVar("_S", bound="Foo")

class Foo:
    def __new__(cls: type[_S], *args: str, **kwargs: int) -> _S: ...
    def foo(self: _S, arg: bytes) -> _S: ...
    @classmethod
    def bar(cls: type[_S], arg: int) -> _S: ...
```

다음과 같이 고칩니다.

```pyi
from typing import Self

class Foo:
    def __new__(cls, *args: str, **kwargs: int) -> Self: ...
    def foo(self, arg: bytes) -> Self: ...
    @classmethod
    def bar(cls, arg: int) -> Self: ...
```

## 수정 동작

이 수정은 메서드의 헤더와 본문에 있는 사용자 지정 타입 변수에 대한 모든 참조를 `Self`에 대한 참조로 바꿉니다. 모듈에 `Self`와 `typing` 중 어느 것도 이미 임포트되어 있지 않으면 `Self`의 임포트도 추가합니다. [`target-version`][target-version] 설정이 Python 3.11 이상으로 설정되어 있으면 표준 라이브러리 `typing` 모듈에서 `Self`를 임포트하고, 그렇지 않으면 서드 파티 백포트 패키지 [`typing_extensions`][typing_extensions]에서 `Self`를 임포트합니다.

사용자 지정 타입 변수가 [PEP-695] 스타일 `TypeVar`이면 수정은 메서드의 [타입 매개변수 목록][type parameter list]에서 `TypeVar` 선언도 제거합니다. 그러나 타입 변수가 이전 스타일 `TypeVar`이면 다른 함수, 메서드, 클래스에서 여전히 사용될 수 있으므로 이 규칙의 수정은 타입 변수의 선언을 제거하지 않습니다. 사용하지 않는 비공개 타입 변수를 정리하는 규칙은 [`unused-private-type-var`][pyi018]를 참고하세요.

## 수정 안전성

이 수정은 코드에서 주석을 삭제할 가능성이 있는 경우에만 안전하지 않은 것으로 표시됩니다.

## 사용 가능 여부

이 규칙은 3.11 이전의 Python 버전에서 서드 파티 `typing_extensions` 모듈에 의존하므로, [`lint.typing-extensions`][lint.typing-extensions] 린터 옵션으로 `typing_extensions` 임포트를 비활성화하면 진단이 표시되지 않고 수정도 제공되지 않습니다.

## 옵션

- [`lint.typing-extensions`][lint.typing-extensions]

[lint.typing-extensions]: ../settings.md#lint_typing-extensions
[pep 673]: https://peps.python.org/pep-0673/#motivation
[pep-695]: https://peps.python.org/pep-0695/
[pyi018]: https://docs.astral.sh/ruff/rules/unused-private-type-var/
[self]: https://docs.python.org/3/library/typing.html#typing.Self
[target-version]: ../settings.md#target-version
[type parameter list]: https://docs.python.org/3/reference/compound_stmts.html#type-params
[typing_extensions]: https://typing-extensions.readthedocs.io/en/latest/
[typing_typevar]: https://docs.python.org/3/library/typing.html#typing.TypeVar
