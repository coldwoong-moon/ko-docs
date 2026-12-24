<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep695-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep695-type-alias (UP040)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.283">v0.0.283</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep695-type-alias%27%20OR%20UP040)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fpep695%2Fnon_pep695_type_alias.rs#L94" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

타입 별칭을 선언하는 데 `TypeAlias` 어노테이션과 `TypeAliasType` 할당을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

타입 별칭을 정의하기 위한 `type` 키워드가 [PEP 695]에 의해 Python 3.12에서 도입되었습니다. `type` 키워드는 더 읽기 쉽고 제네릭을 더 깔끔하게 지원합니다.

## 알려진 문제

단순 할당을 사용하는 타입 별칭과 달리, [PEP 695] `type` 문으로 만든 정의는 런타임에 문의 오른쪽 항에 있는 값 대신 그대로 바꿔 사용할 수 없습니다. 즉, 예를 들어 일부 단순한 예전 스타일 타입 별칭은 `isinstance()` 호출의 두 번째 인수로 사용할 수 있지만, [PEP 695] `type` 문으로 같은 일을 하면 런타임에 항상 `TypeError`가 발생합니다.

## 예제

```python
from typing import Annotated, TypeAlias, TypeAliasType
from annotated_types import Gt

ListOfInt: TypeAlias = list[int]
PositiveInt = TypeAliasType("PositiveInt", Annotated[int, Gt(0)])
```

다음과 같이 고칩니다.

```python
from typing import Annotated
from annotated_types import Gt

type ListOfInt = list[int]
type PositiveInt = Annotated[int, Gt(0)]
```

## 수정 안전성

이 수정은 위에서 설명한 것처럼 런타임 동작을 바꿀 수 있으므로 항상 안전하지 않은 것으로 표시됩니다. 주석을 제거할 수도 있습니다.

또한 이 규칙은 다른 모듈에 정의된 타입 변수를 검사할 수 없습니다. `TypeAlias` 어노테이션의 경우, 이는 수정이 레거시 타입 변수를 타입 매개변수로 변환하지 못하여 타입 검사기가 거부하는 코드를 만들어 낼 수 있음을 뜻합니다. `TypeAliasType`의 경우 레거시 타입 변수는 명시적인 `type_params` 인수를 통해 인식되지만, 타입 변수의 정의를 확인하여 바운드, 제약, 기본값은 물론 종류조차 보존할 수 없으므로 제약이 없는 `TypeVar`가 만들어집니다.

## 함께 보기

이 규칙은 `TypeAlias`와 `TypeAliasType`에만 적용됩니다. 제네릭 클래스와 함수에 대한 비슷한 변환은 [`non-pep695-generic-class`][up046]과 [`non-pep695-generic-function`][up047]을 참고하세요.

이 규칙은 별칭의 독립된 타입 변수를 교체하지만, 수정 후 해당 타입 변수가 사용되지 않더라도 이를 제거하지는 않습니다. 사용되지 않는 비공개 타입 변수를 정리하는 규칙은 [`unused-private-type-var`][pyi018]을 참고하세요.

새로운 타입 매개변수의 스코프가 관련 별칭으로 제한되더라도, 이 규칙은 비공개 타입 변수의 이름을 바꾸어 선행 밑줄을 제거하지 않습니다. 이런 이름을 갱신하는 규칙은 [`private-type-parameter`][up049]를 참고하세요.

## 옵션

- [`target-version`][target-version]

[pep 695]: https://peps.python.org/pep-0695/
[pyi018]: https://docs.astral.sh/ruff/rules/unused-private-type-var/
[target-version]: ../settings.md#target-version
[up046]: https://docs.astral.sh/ruff/rules/non-pep695-generic-class/
[up047]: https://docs.astral.sh/ruff/rules/non-pep695-generic-function/
[up049]: https://docs.astral.sh/ruff/rules/private-type-parameter/
