<!-- 원문: https://docs.astral.sh/ruff/rules/comparison-of-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# comparison-of-constant (PLR0133)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.221">v0.0.221</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27comparison-of-constant%27%20OR%20PLR0133)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fcomparison_of_constant.rs#L30" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

상수 간의 비교를 검사합니다.

## 왜 나쁜가요?

두 상수를 비교하면 항상 같은 값으로 평가되므로 비교가 불필요합니다. 대신 표현식을 비교 결과로 바꿔야 합니다.

## 예제

```python
foo = 1 == 1
```

다음과 같이 고칩니다.

```python
foo = True
```

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
