<!-- 원문: https://docs.astral.sh/ruff/rules/suppressible-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suppressible-exception (SIM105)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suppressible-exception%27%20OR%20SIM105)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fsuppressible_exception.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`contextlib.suppress` 컨텍스트 관리자로 바꿀 수 있는 `try`-`except`-`pass` 블록을 검사합니다.

## 왜 나쁜가요?

`contextlib.suppress`를 사용하면 더 간결하며, 주어진 예외를 억제한다는 코드의 의도를 직접 전달합니다.

`contextlib.suppress`는 `try`-`except`-`pass`를 직접 사용하는 것보다 느립니다. 성능이 중요한 코드에서는 `try`-`except`-`pass` 패턴을 유지하는 것을 고려하세요.

## 예제

```python
try:
    1 / 0
except ZeroDivisionError:
    pass
```

다음과 같이 고칩니다.

```python
import contextlib

with contextlib.suppress(ZeroDivisionError):
    1 / 0
```

## 참고 자료

- [Python 문서: `contextlib.suppress`](https://docs.python.org/3/library/contextlib.html#contextlib.suppress)
- [Python 문서: `try` 문](https://docs.python.org/3/reference/compound_stmts.html#the-try-statement)
- [더 간단한 `try`/`except`(그리고 쓰지 말아야 할 수도 있는 이유)](https://www.youtube.com/watch?v=MZAJ8qnC7mk)
