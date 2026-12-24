<!-- 원문: https://docs.astral.sh/ruff/rules/except-with-non-exception-classes/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# except-with-non-exception-classes (B030)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.255">v0.0.255</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27except-with-non-exception-classes%27%20OR%20B030)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fexcept_with_non_exception_classes.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

예외가 아닌 클래스를 잡는 예외 핸들러를 검사합니다.

## 왜 나쁜가요?

`BaseException`을 상속하지 않는 클래스를 잡으면 `TypeError`가 발생합니다.

## 예제

```python
try:
    1 / 0
except 1:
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
- [Python 문서: 내장 예외](https://docs.python.org/3/library/exceptions.html#built-in-exceptions)
