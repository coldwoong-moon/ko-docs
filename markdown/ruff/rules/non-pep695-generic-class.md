<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep695-generic-class/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep695-generic-class (UP046)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep695-generic-class%27%20OR%20UP046)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fpep695%2Fnon_pep695_generic_class.rs#L134" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

제네릭 클래스에서 독립된 타입 변수와 매개변수 명세를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

제네릭 클래스를 정의하기 위한 특별한 타입 매개변수 문법이 [PEP 695]에 의해 Python 3.12에서 도입되었습니다. 이 문법은 더 읽기 쉽고 제네릭을 더 깔끔하게 지원합니다.

특히 예전 스타일의 `TypeVar` 변수는 보통 모듈 스코프에 할당되지만, 그 의미는 제네릭 클래스, 함수 또는 타입 별칭의 맥락 안에서만 유효합니다. [PEP 695]는 타입 매개변수를 사용하는 지점에서 선언하여 이러한 [혼란의 원인][source of confusion]을 없앱니다.

## 알려진 문제

현재 이 규칙은 다른 함수나 클래스 안에 중첩된 제네릭 클래스를 건너뜁니다. 또한 [PEP 696]에서 도입되고 Python 3.13에서 구현된 `default` 인수가 있는 타입 매개변수도 건너뜁니다.

이 규칙은 클래스 정의의 모든 제네릭 타입이 현재 모듈에 정의되어 있는 경우에만 수정을 제공할 수 있습니다. 외부 타입 매개변수의 경우에는 제안된 수정 없이 진단만 나옵니다.

아직 모든 타입 검사기가 PEP 695를 완전히 지원하는 것은 아니므로, 이 규칙이 제안하는 유효한 수정도 타입 검사가 [실패][fail]하는 원인이 될 수 있습니다.

## 수정 안전성

[PEP 695]는 타입 매개변수에 `TypeVar` 변수가 사용하는 `covariant`와 `contravariant` 키워드 대신 추론된 변성(variance)을 사용하므로, 이 수정은 안전하지 않은 것으로 표시됩니다. 따라서 `TypeVar` 변수를 인라인 타입 매개변수로 바꾸면 변성이 달라질 수 있습니다.

## 예시

```python
from typing import Generic, TypeVar

T = TypeVar("T")


class GenericClass(Generic[T]):
    var: T
```

다음과 같이 고칩니다.

```python
class GenericClass[T]:
    var: T
```

여러 사용처에서 바운드를 공유하기 위해 재사용 가능한 `TypeVar`를 의도적으로 정의한 경우는 다음과 같습니다.

```python
from typing import Generic, TypeVar

ReusableT = TypeVar("ReusableT", bound=int | str | dict[int, str])


class GenericClass1(Generic[ReusableT]): ...


class GenericClass2(Generic[ReusableT]): ...


class GenericClass3(Generic[ReusableT]): ...
```

대신 바운드를 [타입 별칭][type alias]으로 추출하여 PEP 695 문법의 이점과 바운드의 재사용을 모두 유지할 수 있습니다.

```python
type ReusableTBound = int | str | dict[int, str]


class GenericClass1[ReusableT: ReusableTBound]: ...


class GenericClass2[ReusableT: ReusableTBound]: ...


class GenericClass3[ReusableT: ReusableTBound]: ...
```

## 함께 보기

이 규칙은 클래스의 독립된 타입 변수를 교체하지만, 수정 후 해당 타입 변수가 사용되지 않더라도 이를 제거하지는 않습니다. 사용되지 않는 비공개 타입 변수를 정리하는 규칙은 [`unused-private-type-var`][pyi018]을 참고하세요.

새로운 타입 매개변수의 스코프가 관련 클래스로 제한되더라도, 이 규칙은 비공개 타입 변수의 이름을 바꾸어 선행 밑줄을 제거하지 않습니다. 이런 이름을 갱신하는 규칙은 [`private-type-parameter`][up049]를 참고하세요.

[`generic-not-last-base-class`][pyi059]가 검사하는 것처럼 단일 `Generic` 기반 클래스가 인수 목록의 끝에 있는 한, 이 규칙은 기반 클래스가 여러 개인 클래스를 올바르게 처리합니다. `Generic` 기반 클래스가 마지막 위치가 아닌 곳에서 발견되면 제안된 수정 없이 진단만 나옵니다.

이 규칙은 제네릭 클래스에만 적용되며 제네릭 함수는 포함하지 않습니다. 함수 버전은 [`non-pep695-generic-function`][up047]을 참고하세요.

## 옵션

- [`target-version`][target-version]

[fail]: https://github.com/python/mypy/issues/18507
[pep 695]: https://peps.python.org/pep-0695/
[pep 696]: https://peps.python.org/pep-0696/
[pyi018]: https://docs.astral.sh/ruff/rules/unused-private-type-var/
[pyi059]: https://docs.astral.sh/ruff/rules/generic-not-last-base-class/
[source of confusion]: https://peps.python.org/pep-0695/#points-of-confusion
[target-version]: ../settings.md#target-version
[type alias]: https://docs.python.org/3/reference/simple_stmts.html#type-aliases
[up047]: https://docs.astral.sh/ruff/rules/non-pep695-generic-function/
[up049]: https://docs.astral.sh/ruff/rules/private-type-parameter/
