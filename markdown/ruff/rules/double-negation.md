<!-- 원문: https://docs.astral.sh/ruff/rules/double-negation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# double-negation (SIM208)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.213">v0.0.213</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27double-negation%27%20OR%20SIM208)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_unary_op.rs#L123" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

이중 부정(즉 여러 개의 `not` 연산자)을 검사합니다.

## 왜 나쁜가요?

이중 부정은 불필요하며 `not` 연산자를 완전히 생략하는 것보다 읽기 어렵습니다.

## 예제

```python
not (not a)
```

다음과 같이 고칩니다.

```python
a
```

## 수정 제공 여부

불리언 컨텍스트(`if` 테스트 등) 밖에서는 피연산자가 이미 `bool`로 알려져 있지 않은 한 수정이 피연산자를 `bool(...)`로 감쌉니다. 이러한 감싸기가 필요한데 `bool`의 내장 바인딩이 가려져 있으면 이 규칙은 진단을 표시하지만 수정은 제안하지 않습니다.

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
