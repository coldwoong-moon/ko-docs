<!-- 원문: https://docs.astral.sh/ruff/rules/non-lowercase-parameter-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-lowercase-parameter-name (N803)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.77">v0.0.77</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-lowercase-parameter-name%27%20OR%20N803)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fnon_lowercase_parameter_name.rs#L49" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

소문자가 아닌 매개변수 이름을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 함수 이름을 소문자로 쓰고 밑줄로 구분하도록(`snake_case`라고도 합니다) 권장합니다.

> 함수 이름은 소문자여야 하며, 가독성을 높이는 데 필요하면
> 단어를 밑줄로 구분합니다.
>
> 변수 이름은 함수 이름과 같은 규칙을 따릅니다.
>
> mixedCase는 하위 호환성을 유지하기 위해, 이미 그것이
> 지배적인 스타일인 맥락(예: threading.py)에서만 허용됩니다.

[`@typing.override`][override]로 데코레이트된 메서드는 무시됩니다.

## 예제

```python
def my_function(A, myArg):
    pass
```

다음과 같이 고칩니다.

```python
def my_function(a, my_arg):
    pass
```

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[override]: https://docs.python.org/3/library/typing.html#typing.override
[pep 8]: https://peps.python.org/pep-0008/#function-and-method-arguments
