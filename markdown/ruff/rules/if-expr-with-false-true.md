<!-- 원문: https://docs.astral.sh/ruff/rules/if-expr-with-false-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-expr-with-false-true (SIM211)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.214">v0.0.214</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-expr-with-false-true%27%20OR%20SIM211)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_ifexp.rs#L89" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

주어진 조건을 부정하는 것으로 바꿀 수 있는 `if` 표현식을 검사합니다.

## 왜 나쁜가요?

조건이 참이면 `False`로, 거짓이면 `True`로 평가되는 `if` 표현식은 더 간결하고 읽기 쉬운 `not` 연산자로 바꿀 수 있습니다.

## 예제

```python
False if a else True
```

다음과 같이 고칩니다.

```python
not a
```

## 참고 자료

- [Python 문서: 진릿값 검사](https://docs.python.org/3/library/stdtypes.html#truth-value-testing)
