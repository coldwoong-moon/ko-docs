<!-- 원문: https://docs.astral.sh/ruff/rules/logging-warn-constant/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-warn-constant (LOG009)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-warn-constant%27%20OR%20LOG009)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging%2Frules%2Flogging_warn_constant.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-logging](../rules.md#flake8-logging-log)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`logging.WARN`의 사용을 검사합니다.

## 왜 나쁜가요?

`logging.WARN` 상수는 문서화되지 않은 `logging.WARNING`의 별칭입니다.

명시적으로 사용 중단되지는 않았지만 `logging.WARN`은 `logging` 문서에 언급되어 있지 않습니다. 대신 `logging.WARNING`을 사용하세요.

## 예제

```python
import logging


logging.basicConfig(level=logging.WARN)
```

다음과 같이 고칩니다.

```python
import logging


logging.basicConfig(level=logging.WARNING)
```
