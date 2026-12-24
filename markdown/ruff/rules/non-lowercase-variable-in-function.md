<!-- 원문: https://docs.astral.sh/ruff/rules/non-lowercase-variable-in-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-lowercase-variable-in-function (N806)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.89">v0.0.89</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-lowercase-variable-in-function%27%20OR%20N806)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fnon_lowercase_variable_in_function.rs#L40" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

함수에서 소문자가 아닌 변수 이름을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 모든 함수 변수에 소문자 이름을 사용하도록 권장합니다.

> 함수 이름은 소문자여야 하며, 가독성을 높이는 데 필요하면 단어를 밑줄로 구분합니다.
> 변수 이름은 함수 이름과 같은 규칙을 따릅니다. mixedCase는 하위 호환성을 유지하기 위해,
> 이미 그것이 지배적인 스타일인 맥락(예: threading.py)에서만
> 허용됩니다.

## 예제

```python
def my_function(a):
    B = a + 3
    return B
```

다음과 같이 고칩니다.

```python
def my_function(a):
    b = a + 3
    return b
```

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/#function-and-variable-names
