<!-- 원문: https://docs.astral.sh/ruff/rules/root-logger-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# root-logger-call (LOG015)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27root-logger-call%27%20OR%20LOG015)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging%2Frules%2Froot_logger_call.rs#L33" target="_blank">소스 보기</a>
</small>

**[flake8-logging](../rules.md#flake8-logging-log)** 린터에서 가져온 규칙입니다.

## 하는 일

`debug`, `info`, `warn`, `warning`, `error`, `critical`, `log`, `exception`과 같은 `logging` 최상위 함수의 사용을 검사합니다.

## 왜 나쁜가요?

루트 로거를 사용하면 메시지에 출처 정보가 없어 디버깅에 덜 유용합니다.

## 예제

```python
import logging

logging.info("Foobar")
```

다음과 같이 고칩니다.

```python
import logging

logger = logging.getLogger(__name__)
logger.info("Foobar")
```
