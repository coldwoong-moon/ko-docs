<!-- 원문: https://docs.astral.sh/ruff/rules/used-dummy-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# used-dummy-variable (RUF052)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.2">0.8.2</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27used-dummy-variable%27%20OR%20RUF052)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fused_dummy_variable.rs#L71" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

실제로 사용되는 "더미 변수"(사용되지 않음을 나타내는 것처럼 이름이 지정된 변수)를 검사합니다.

기본적으로 "더미 변수"는 이름이 선행 밑줄로 시작하는 모든 변수입니다. 그러나 이는 [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx] 설정으로 사용자 지정할 수 있습니다.

## 왜 나쁜가요?

변수에 선행 밑줄을 붙이면 함수나 메서드 안에서 의도적으로 사용하지 않는다는 뜻을 전달합니다. 이러한 변수를 나중에 코드에서 참조하면 혼란이 생기고 코드의 의도를 오해할 수 있습니다. "사용되지 않음"으로 표시된 변수를 이후에 사용한다면, 변수에 더 명확한 이름을 붙일 수 있거나 코드가 실수로 잘못된 변수를 사용하고 있음을 시사합니다.

변수가 다른 변수, Python 내장 항목, Python 키워드를 가리지 않도록 선행 밑줄을 사용하는 경우도 있습니다. 그러나 [PEP 8]에서는 이런 용도로 선행 밑줄이 아니라 후행 밑줄을 사용하도록 권장합니다.

이 규칙은 던더 변수와 이름이 `_`인 변수를 무시합니다. 함수 스코프의 지역 변수만 지적합니다.

## 예제

```python
def function():
    _variable = 3
    # important: avoid shadowing the builtin `id()` function!
    _id = 4
    return _variable + _id
```

다음과 같이 고칩니다.

```python
def function():
    variable = 3
    # important: avoid shadowing the builtin `id()` function!
    id_ = 4
    return variable + id_
```

## 수정 제공 여부

이 규칙의 수정은 선행 밑줄로 시작하는 변수에 대해서만 제공됩니다. 또한 변수의 "자명한" 새 이름이, 변수가 정의된 스코프에서 이미 접근할 수 있는 알려진 다른 변수를 가리지 않는 경우에만 제공됩니다.

## 수정 안전성

이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

이 규칙의 수정에서 Ruff는 변수의 이름을 바꾸고, 변수에 대한 알려진 모든 참조가 이름이 바뀐 변수를 가리키도록 수정합니다. 그러나 일부 이름 변경에는 생성자 호출의 인수를 바꾸거나 주석을 수정하는 등 다른 변경도 필요합니다. Ruff는 이러한 사례 중 일부를 알고 있습니다. 이 규칙이 `_T` 바인딩을 지적하면 `_T = TypeVar("_T")`는 `T = TypeVar("T")`로 수정됩니다. 그러나 일반적으로 이러한 사례는 감지하기도 자동으로 수정하기도 어렵습니다.

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
[pep 8]: https://peps.python.org/pep-0008/
