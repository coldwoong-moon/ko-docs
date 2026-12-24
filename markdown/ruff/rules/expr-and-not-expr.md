<!-- 원문: https://docs.astral.sh/ruff/rules/expr-and-not-expr/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# expr-and-not-expr (SIM220)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27expr-and-not-expr%27%20OR%20SIM220)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_bool_op.rs#L139" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

어떤 표현식과 그 부정을 모두 포함하는 `and` 표현식을 검사합니다.

## 왜 나쁜가요?

어떤 표현식과 그 부정을 모두 포함하는 `and` 표현식은 항상 `False`로 평가됩니다.

## 예제

```python
x and not x
```

## 참고 자료

- [Python 문서: 불리언 연산](https://docs.python.org/3/reference/expressions.html#boolean-operations)
