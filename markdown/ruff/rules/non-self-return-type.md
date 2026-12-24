<!-- 원문: https://docs.astral.sh/ruff/rules/non-self-return-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-self-return-type (PYI034)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-self-return-type%27%20OR%20PYI034)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fnon_self_return_type.rs#L117" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

고정된 반환 타입으로 어노테이션되어 있지만 대신 `Self`를 반환해야 하는 메서드를 검사합니다.

## 왜 나쁜가요?

런타임에 일반적으로 `self`를 반환하는 메서드가 고정된 반환 타입으로 어노테이션되어 있고 그 클래스가 서브클래싱되면, 타입 검사기는 올바른 반환 타입을 추론할 수 없습니다.

예를 들면 다음과 같습니다.

```python
class Shape:
    def set_scale(self, scale: float) -> Shape:
        self.scale = scale
        return self

class Circle(Shape):
    def set_radius(self, radius: float) -> Circle:
        self.radius = radius
        return self

# Type checker infers return type as `Shape`, not `Circle`.
Circle().set_scale(0.5)

# Thus, this expression is invalid, as `Shape` has no attribute `set_radius`.
Circle().set_scale(0.5).set_radius(2.7)
```

구체적으로 이 검사는 다음 메서드의 반환 타입이 `Self`이도록 강제합니다.

1. 클래스 이름을 반환하는 경우의 `__iadd__`, `__imul__` 등
    제자리 이항 연산 던더 메서드.
1. 클래스 이름을 반환하는 경우의 `__new__`, `__enter__`,
    `__aenter__`.
1. 클래스가 `Iterator`를 직접 상속하는데도 `Iterator`를 반환하는
    `__iter__` 메서드.
1. 클래스가 `AsyncIterator`를 직접 상속하는데도 `AsyncIterator`를
    반환하는 `__aiter__` 메서드.

[PEP 673]은 메타클래스에서 `Self`가 허용되지 않는다고 명시하므로, 이 규칙은 메타클래스의 메서드를 표시하지 않으려고 시도합니다. Ruff는 클래스가 `builtins.type`이나 `abc.ABCMeta`와 같은 표준 라이브러리 메타클래스를 상속하면 메타클래스로 탐지하며, 추가로 클래스에 `type.__new__`와 비슷한 시그니처의 `__new__` 메서드가 있으면 메타클래스일 수 있다고 추론합니다. 메타클래스와 비슷한 `__new__` 메서드 시그니처를 식별하는 데 사용하는 휴리스틱은 다음과 같습니다.

1. (`cls`를 포함하여) 매개변수가 정확히 5개입니다
1. 두 번째 매개변수가 `str`로 어노테이션되어 있습니다
1. 세 번째 매개변수가 `tuple` 타입으로 어노테이션되어 있습니다
1. 네 번째 매개변수가 `dict` 타입으로 어노테이션되어 있습니다
1. 다섯 번째 매개변수가 가변 키워드 매개변수(`**kwargs`)입니다

예를 들어 다음 클래스는 메타클래스로 탐지되어 이 규칙이 비활성화됩니다.

```python
class MyMetaclass(django.db.models.base.ModelBase):
    def __new__(cls, name: str, bases: tuple[Any, ...], attrs: dict[str, Any], **kwargs: Any) -> MyMetaclass:
        ...
```

## 예제

```pyi
class Foo:
    def __new__(cls, *args: Any, **kwargs: Any) -> Foo: ...
    def __enter__(self) -> Foo: ...
    async def __aenter__(self) -> Foo: ...
    def __iadd__(self, other: Foo) -> Foo: ...
```

다음과 같이 고칩니다.

```pyi
from typing_extensions import Self

class Foo:
    def __new__(cls, *args: Any, **kwargs: Any) -> Self: ...
    def __enter__(self) -> Self: ...
    async def __aenter__(self) -> Self: ...
    def __iadd__(self, other: Foo) -> Self: ...
```

## 수정 안전성

이 규칙의 수정은 타입 어노테이션의 의미를 바꾸므로 안전하지 않은 것으로 표시됩니다.

## 사용 가능 여부

이 규칙은 3.11 이전의 Python 버전에서 서드 파티 `typing_extensions` 모듈에 의존하므로, [`lint.typing-extensions`][lint.typing-extensions] 린터 옵션으로 `typing_extensions` 임포트를 비활성화하면 진단이 표시되지 않고 수정도 제공되지 않습니다.

## 옵션

- [`lint.typing-extensions`][lint.typing-extensions]

## 참고 자료

- [Python 문서: `typing.Self`](https://docs.python.org/3/library/typing.html#typing.Self)

[lint.typing-extensions]: ../settings.md#lint_typing-extensions
[pep 673]: https://peps.python.org/pep-0673/#valid-locations-for-self
