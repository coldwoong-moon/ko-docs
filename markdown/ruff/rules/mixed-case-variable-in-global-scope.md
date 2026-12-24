<!-- 원문: https://docs.astral.sh/ruff/rules/mixed-case-variable-in-global-scope/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mixed-case-variable-in-global-scope (N816)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.89">v0.0.89</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mixed-case-variable-in-global-scope%27%20OR%20N816)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fmixed_case_variable_in_global_scope.rs#L53" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

`mixedCase` 규칙을 따르는 전역 변수 이름을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 전역 변수 이름을 소문자로 쓰고 밑줄로 구분하도록(`snake_case`라고도 합니다) 권장합니다.

> ### 전역 변수 이름
>
> (이런 변수들은 하나의 모듈 안에서만 사용하기 위한 것이기를
> 바랍니다.) 규칙은 함수의 규칙과 거의 같습니다.
>
> `from M import *`를 통해 사용하도록 설계된 모듈은
> `__all__` 메커니즘을 사용하여 전역 변수를 내보내지 않도록 하거나,
> 이런 전역 변수 앞에 밑줄을 붙이는 예전 규칙을 사용해야 합니다(이런
> 전역 변수가 “모듈 비공개”임을 나타내려고 그렇게 할 수도 있습니다).
>
> ### 함수와 변수 이름
>
> 함수 이름은 소문자여야 하며, 가독성을 높이는 데 필요하면
> 단어를 밑줄로 구분합니다.
>
> 변수 이름은 함수 이름과 같은 규칙을 따릅니다.
>
> mixedCase는 하위 호환성을 유지하기 위해, 이미 그것이
> 지배적인 스타일인 맥락(예: threading.py)에서만 허용됩니다.

## 예제

```python
myVariable = "hello"
another_variable = "world"
yet_anotherVariable = "foo"
```

다음과 같이 고칩니다.

```python
my_variable = "hello"
another_variable = "world"
yet_another_variable = "foo"
```

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/#global-variable-names
