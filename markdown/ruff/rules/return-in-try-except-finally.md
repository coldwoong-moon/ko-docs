<!-- 원문: https://docs.astral.sh/ruff/rules/return-in-try-except-finally/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# return-in-try-except-finally (SIM107)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27return-in-try-except-finally%27%20OR%20SIM107)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Freturn_in_try_except_finally.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

## 하는 일

`try`-`except` 및 `finally` 블록에 있는 `return` 문을 검사합니다.

## 왜 나쁜가요?

`finally` 블록의 `return` 문은 `try` 또는 `except` 블록에서 예외가 발생하더라도 항상 실행됩니다. 이는 예기치 않은 동작으로 이어질 수 있습니다.

## 예제

```python
import logging


def read_count(stream):
    try:
        return int(stream.readline())
    except ValueError:
        logging.warning("Invalid count")
    finally:
        stream.close()
        return -1  # Overrides the parsed count.
```

다음과 같이 고칩니다.

```python
import logging


def read_count(stream):
    try:
        return int(stream.readline())
    except ValueError:
        logging.warning("Invalid count")
    finally:
        stream.close()
    return -1
```

## 참고 자료

- [Python 문서: 정리 동작 정의하기](https://docs.python.org/3/tutorial/errors.html#defining-clean-up-actions)
