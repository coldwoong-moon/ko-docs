<!-- 원문: https://docs.astral.sh/ruff/rules/private-type-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# private-type-parameter (UP049)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27private-type-parameter%27%20OR%20UP049)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fpep695%2Fprivate_type_parameter.rs#L69" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

제네릭 클래스와 함수에서 선행 밑줄이 있는 [PEP 695] 타입 매개변수의 사용을 검사합니다.

## 왜 나쁜가요?

[PEP 695] 타입 매개변수의 스코프는 이미 매개변수가 나타나는 클래스나 함수로 제한되므로, 선행 밑줄은 일반적인 비공개의 이점 없이 가독성만 해칩니다.

하지만 "선더"(`_T_`) 또는 "던더"(`__T__`) 타입 매개변수 이름은 비공개로 간주되지 않으므로 진단도 수정도 나오지 않습니다.

## 예제

```python
class GenericClass[_T]:
    var: _T


def generic_function[_T](var: _T) -> list[_T]:
    return var[0]
```

다음과 같이 고칩니다.

```python
class GenericClass[T]:
    var: T


def generic_function[T](var: T) -> list[T]:
    return var[0]
```

## 수정 제공 여부

밑줄이 없는 이름이 내장 이름이나 다른 변수를 가리거나, 키워드가 되거나, 그 밖의 이유로 유효하지 않은 식별자가 된다면 수정을 사용할 수 없습니다. 이런 상황에서는 이 린트 규칙을 만족시키기 위해 후행 밑줄을 사용하거나 완전히 다른 이름을 사용하는 것을 고려할 수 있습니다.

## 함께 보기

이 규칙은 비공개 [PEP 695] 타입 매개변수의 이름을 바꾸지만, [PEP 695] 이전의 제네릭을 새로운 형식으로 변환하지는 않습니다. 이런 변환을 수행하는 규칙은 [`non-pep695-generic-function`][up047]과 [`non-pep695-generic-class`][up046]을 참고하세요. 이 규칙들은 변경 후 사용되지 않는 타입 변수를 제거하지 않으므로, [PEP 695] 제네릭으로의 전환을 완료하려면 [`unused-private-type-var`][pyi018]도 활성화하는 것을 고려해 볼 수 있습니다.

[pep 695]: https://peps.python.org/pep-0695/
[pyi018]: https://docs.astral.sh/ruff/rules/unused-private-type-var
[up046]: https://docs.astral.sh/ruff/rules/non-pep695-generic-class
[up047]: https://docs.astral.sh/ruff/rules/non-pep695-generic-function
