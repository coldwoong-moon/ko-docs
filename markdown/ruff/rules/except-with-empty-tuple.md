<!-- 원문: https://docs.astral.sh/ruff/rules/except-with-empty-tuple/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# except-with-empty-tuple (B029)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.250">v0.0.250</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27except-with-empty-tuple%27%20OR%20B029)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fexcept_with_empty_tuple.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

빈 튜플을 잡는 예외 핸들러를 검사합니다.

## 왜 나쁜가요?

빈 튜플을 잡는 예외 핸들러는 아무것도 잡지 않으며 실수를 나타냅니다. 대신 `except` 절에 예외를 추가하세요.

## 예제

```python
try:
    1 / 0
except ():
    ...
```

다음과 같이 고칩니다.

```python
try:
    1 / 0
except ZeroDivisionError:
    ...
```

## 참고 자료

- [Python 문서: `except` 절](https://docs.python.org/3/reference/compound_stmts.html#except-clause)
