<!-- 원문: https://docs.astral.sh/ruff/rules/deprecated-log-warn/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# deprecated-log-warn (PGH002)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27deprecated-log-warn%27%20OR%20PGH002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpygrep_hooks%2Frules%2Fdeprecated_log_warn.rs#L36" target="_blank">소스 보기</a>
</small>

**[pygrep-hooks](../rules.md#pygrep-hooks-pgh)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

경우에 따라 자동으로 수정할 수 있습니다.

## 제거됨

이 규칙은 [G010]과 동일하며, 대신 해당 규칙을 사용해야 합니다.

## 하는 일

`logging` 모듈에서 사용 중단된 `warn` 메서드의 사용을 검사합니다.

## 왜 나쁜가요?

`warn` 메서드는 사용 중단되었습니다. 대신 `warning`을 사용하세요.

## 예제

```python
import logging


def foo():
    logging.warn("Something happened")
```

다음과 같이 고칩니다.

```python
import logging


def foo():
    logging.warning("Something happened")
```

## 참고 자료

- [Python 문서: `logger.Logger.warning`](https://docs.python.org/3/library/logging.html#logging.Logger.warning)

[g010]: https://docs.astral.sh/ruff/rules/logging-warn/
