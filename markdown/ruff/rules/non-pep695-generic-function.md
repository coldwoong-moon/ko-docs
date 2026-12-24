<!-- 원문: https://docs.astral.sh/ruff/rules/non-pep695-generic-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-pep695-generic-function (UP047)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-pep695-generic-function%27%20OR%20UP047)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fpep695%2Fnon_pep695_generic_function.rs#L84" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

제네릭 함수에서 독립된 타입 변수와 매개변수 명세를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

제네릭 함수를 정의하기 위한 특별한 타입 매개변수 문법이 [PEP 695]에 의해 Python 3.12에서 도입되었습니다. 이 문법은 더 읽기 쉽고 제네릭을 더 깔끔하게 지원합니다.

## 알려진 문제

현재 이 규칙은 다른 함수나 클래스 안에 중첩된 제네릭 함수와, [PEP 696]에서 도입되고 Python 3.13에서 구현된 `default` 인수를 포함하는 타입 매개변수가 있는 제네릭 함수를 건너뜁니다.

아직 모든 타입 검사기가 PEP 695를 완전히 지원하는 것은 아니므로, 이 규칙이 제안하는 유효한 수정도 타입 검사가 [실패][fail]하는 원인이 될 수 있습니다.

## 수정 안전성

이 규칙은 매개변수 어노테이션이 타입 변수에 해당하는지 판단하지 못할 수 있으므로(예: 다른 모듈에서 임포트한 타입) 이 수정은 안전하지 않은 것으로 표시됩니다. 그런 경우 수정은 해당 타입을 제네릭 타입 매개변수 목록에 추가하지 않습니다. 그 결과 함수에 예전 스타일의 타입 변수와 새 스타일의 제네릭 타입 매개변수가 섞이게 되어 타입 검사기가 이를 거부합니다.

## 예제

```python
from typing import TypeVar

T = TypeVar("T")


def generic_function(var: T) -> T:
    return var
```

다음과 같이 고칩니다.

```python
def generic_function[T](var: T) -> T:
    return var
```

## 함께 보기

이 규칙은 함수 시그니처의 독립된 타입 변수를 교체하지만, 수정 후 해당 타입 변수가 사용되지 않더라도 이를 제거하지는 않습니다. 사용되지 않는 비공개 타입 변수를 정리하는 규칙은 [`unused-private-type-var`][pyi018]을 참고하세요.

새로운 타입 매개변수의 스코프가 관련 함수로 제한되더라도, 이 규칙은 비공개 타입 변수의 이름을 바꾸어 선행 밑줄을 제거하지 않습니다. 이런 이름을 갱신하는 규칙은 [`private-type-parameter`][up049]를 참고하세요.

이 규칙은 제네릭 함수에만 적용되며 제네릭 클래스는 포함하지 않습니다. 클래스 버전은 [`non-pep695-generic-class`][up046]을 참고하세요.

## 옵션

- [`target-version`][target-version]

[fail]: https://github.com/python/mypy/issues/18507
[pep 695]: https://peps.python.org/pep-0695/
[pep 696]: https://peps.python.org/pep-0696/
[pyi018]: https://docs.astral.sh/ruff/rules/unused-private-type-var/
[target-version]: ../settings.md#target-version
[up046]: https://docs.astral.sh/ruff/rules/non-pep695-generic-class/
[up049]: https://docs.astral.sh/ruff/rules/private-type-parameter/
