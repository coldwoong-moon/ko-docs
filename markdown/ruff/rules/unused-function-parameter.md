<!-- 원문: https://docs.astral.sh/ruff/rules/unused-function-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-function-parameter (ARG001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.168">v0.0.168</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-function-parameter%27%20OR%20ARG001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_unused_arguments%2Frules%2Funused_parameters.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-unused-arguments](../rules.md#flake8-unused-arguments-arg)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 정의에 사용되지 않는 매개변수가 있는지 검사합니다.

## 왜 나쁜가요?

정의되었지만 사용되지 않는 매개변수는 실수일 가능성이 높으며 혼란을 피하기 위해 제거해야 합니다.

의도적으로 정의만 하고 사용하지 않는 변수에는 밑줄이나 [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx] 패턴을 따르는 다른 값을 접두사로 붙여야 합니다.

## 예제

```python
def foo(bar, baz):
    return bar * 2
```

다음과 같이 고칩니다.

```python
def foo(bar):
    return bar * 2
```

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
