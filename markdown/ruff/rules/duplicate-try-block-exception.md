<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-try-block-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-try-block-exception (B025)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.67">v0.0.67</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-try-block-exception%27%20OR%20B025)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fduplicate_exceptions.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

중복된 예외 핸들러가 있는 `try-except` 블록을 검사합니다.

## 왜 나쁜가요?

첫 번째 핸들러가 예외를 잡으므로 두 번째 핸들러에는 도달할 수 없어, 중복된 예외 핸들러는 불필요합니다.

## 예제

```python
try:
    ...
except ValueError:
    ...
except ValueError:
    ...
```

다음과 같이 고칩니다.

```python
try:
    ...
except ValueError:
    ...
```

## 수정 안전성

예외 핸들러에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `except` 절](https://docs.python.org/3/reference/compound_stmts.html#except-clause)
