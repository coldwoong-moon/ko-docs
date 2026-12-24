<!-- 원문: https://docs.astral.sh/ruff/rules/assert-string-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assert-string-literal (PLW0129)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assert-string-literal%27%20OR%20PLW0129)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fassert_string_literal.rs#L29" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

첫 번째 인수로 문자열 리터럴을 사용하는 `assert` 문을 검사합니다.

## 왜 나쁜가요?

비어 있지 않은 문자열 리터럴에 대한 `assert`는 항상 통과하고, 빈 문자열 리터럴에 대한 `assert`는 항상 실패합니다.

## 예제

```python
assert "always true"
```
