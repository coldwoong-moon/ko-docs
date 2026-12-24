<!-- 원문: https://docs.astral.sh/ruff/rules/jump-statement-in-finally/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# jump-statement-in-finally (B012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.116">v0.0.116</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27jump-statement-in-finally%27%20OR%20B012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fjump_statement_in_finally.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`finally` 블록에 있는 `break`, `continue`, `return` 문을 검사합니다.

## 왜 나쁜가요?

`finally` 블록에서 `break`, `continue`, `return` 문을 사용하면 예외가 드러나지 않고 묻힐 수 있습니다.

`finally` 블록은 예외 발생 여부와 관계없이 실행됩니다. `finally` 블록에서 `break`, `continue` 또는 `return` 문에 도달하면 `try`나 `except` 블록에서 발생한 예외가 모두 묻히게 됩니다.

## 예제

```python
def speed(distance, time):
    try:
        return distance / time
    except ZeroDivisionError:
        raise ValueError("Time cannot be zero")
    finally:
        return 299792458  # `ValueError` is silenced
```

다음과 같이 고칩니다.

```python
def speed(distance, time):
    try:
        return distance / time
    except ZeroDivisionError:
        raise ValueError("Time cannot be zero")
```

## 참고 자료

- [Python 문서: `try` 문](https://docs.python.org/3/reference/compound_stmts.html#the-try-statement)
