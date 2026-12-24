<!-- 원문: https://docs.astral.sh/ruff/rules/try-consider-else/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# try-consider-else (TRY300)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.229">v0.0.229</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27try-consider-else%27%20OR%20TRY300)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Ftry_consider_else.rs#L54" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

`try` 블록 안의 `return` 문을 검사합니다.

## 왜 나쁜가요?

`try`-`except` 문에는 예외가 발생하지 않은 *경우에만* 실행해야 하는 코드를 위한 `else` 절이 있습니다. `try` 블록 안의 return은 `except` 및 `finally` 블록의 제어 흐름에 의해 재정의되거나 의도치 않게 예외를 억제하는 등 혼란스럽거나 원하지 않는 동작을 보일 수 있습니다.

## 예제

```python
import logging


def reciprocal(n):
    try:
        rec = 1 / n
        print(f"reciprocal of {n} is {rec}")
        return rec
    except ZeroDivisionError:
        logging.exception("Exception occurred")
        raise
```

다음과 같이 고칩니다.

```python
import logging


def reciprocal(n):
    try:
        rec = 1 / n
    except ZeroDivisionError:
        logging.exception("Exception occurred")
        raise
    else:
        print(f"reciprocal of {n} is {rec}")
        return rec
```

## 참고 자료

- [Python 문서: 에러와 예외](https://docs.python.org/3/tutorial/errors.html)
