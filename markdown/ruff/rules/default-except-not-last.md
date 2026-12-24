<!-- 원문: https://docs.astral.sh/ruff/rules/default-except-not-last/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# default-except-not-last (F707)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27default-except-not-last%27%20OR%20F707)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fdefault_except_not_last.rs#L48" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

모든 예외를 처리하지만 `try` 문의 마지막 `except` 블록이 아닌 `except` 블록을 검사합니다.

## 왜 나쁜가요?

`try` 블록 안에서 예외가 발생하면 `except` 블록이 순서대로 평가되고 일치하는 첫 번째 블록이 실행됩니다. 모든 예외를 처리하는 `except` 블록이 마지막 블록이 아니면 그 뒤의 블록이 결코 실행되지 않으므로 Python은 `SyntaxError`를 발생시킵니다.

## 예제

```python
def reciprocal(n):
    try:
        reciprocal = 1 / n
    except:
        print("An exception occurred.")
    except ZeroDivisionError:
        print("Cannot divide by zero.")
    else:
        return reciprocal
```

다음과 같이 고칩니다.

```python
def reciprocal(n):
    try:
        reciprocal = 1 / n
    except ZeroDivisionError:
        print("Cannot divide by zero.")
    except:
        print("An exception occurred.")
    else:
        return reciprocal
```

## 참고 자료

- [Python 문서: `except` 절](https://docs.python.org/3/reference/compound_stmts.html#except-clause)
