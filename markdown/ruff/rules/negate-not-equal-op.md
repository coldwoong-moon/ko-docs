<!-- 원문: https://docs.astral.sh/ruff/rules/negate-not-equal-op/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# negate-not-equal-op (SIM202)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.213">v0.0.213</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27negate-not-equal-op%27%20OR%20SIM202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_unary_op.rs#L79" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

부정된 `!=` 연산자를 검사합니다.

## 왜 나쁜가요?

`==` 연산자는 이중 부정을 피하므로, 부정된 `!=` 연산자는 이보다 읽기 어렵습니다.

## 예제

```python
not a != b
```

다음과 같이 고칩니다.

```python
a == b
```

## 수정 안전성

`a`와 `b` 중 하나 이상이 불리언을 반환하지 않도록 `__ne__`/`__eq__`를 재정의한 경우 동작이 바뀔 수 있으므로, 이 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
