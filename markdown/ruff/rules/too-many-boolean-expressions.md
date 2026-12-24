<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-boolean-expressions/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-boolean-expressions (PLR0916)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.1">v0.1.1</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-boolean-expressions%27%20OR%20PLR0916)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_boolean_expressions.rs#L29" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`if` 문에 불리언 표현식이 너무 많은지 검사합니다.

기본적으로 이 규칙은 표현식을 최대 5개까지 허용합니다. [`lint.pylint.max-bool-expr`][lint.pylint.max-bool-expr] 옵션으로 구성할 수 있습니다.

## 왜 나쁜가요?

불리언 표현식이 많은 `if` 문은 이해하고 유지 관리하기 어렵습니다. 불리언 표현식의 결과나 그 하위 표현식의 결과를 변수에 대입하는 것을 고려하세요.

## 예제

```python
if a and b and c and d and e and f and g and h:
    ...
```

## 옵션

- [`lint.pylint.max-bool-expr`][lint.pylint.max-bool-expr]

[lint.pylint.max-bool-expr]: ../settings.md#lint_pylint_max-bool-expr
