<!-- 원문: https://docs.astral.sh/ruff/rules/logging-config-insecure-listen/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-config-insecure-listen (S612)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-config-insecure-listen%27%20OR%20S612)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Flogging_config_insecure_listen.rs#L28" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

안전하지 않은 `logging.config.listen` 호출을 검사합니다.

## 왜 나쁜가요?

`logging.config.listen`은 로깅 구성 요청을 수신하는 서버를 시작합니다. 구성의 일부가 임의의 코드를 실행하는 데 사용될 수 있는 내장 함수 `eval`에 전달되므로 이는 안전하지 않습니다.

## 예제

```python
import logging

logging.config.listen(9999)
```

## 참고 자료

- [Python 문서: `logging.config.listen()`](https://docs.python.org/3/library/logging.config.html#logging.config.listen)
