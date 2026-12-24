<!-- 원문: https://docs.astral.sh/ruff/rules/logging-extra-attr-clash/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-extra-attr-clash (G101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.236">v0.0.236</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-extra-attr-clash%27%20OR%20G101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging_format%2Fviolations.rs#L465" target="_blank">소스 보기</a>
</small>

**[flake8-logging-format](../rules.md#flake8-logging-format-g)** 린터에서 가져온 규칙입니다.

## 하는 일

`LogRecord` 어트리뷰트와 충돌하는 로깅 문의 `extra` 키워드를 검사합니다.

## 왜 나쁜가요?

`logging` 모듈은 `extra` 키워드 인수를 사용하여 로깅할 추가 값을 전달하는 메커니즘을 제공합니다. 이 값들은 `LogRecord` 생성자에 전달됩니다.

`LogRecord` 생성자의 어트리뷰트 중 하나와 충돌하는 값을 `extra`로 제공하면 `LogRecord`가 생성될 때 `KeyError`가 발생합니다.

## 알려진 문제

이 규칙은 휴리스틱을 사용하여 `logging` 모듈의 사용을 탐지합니다. 구체적으로 다음과 일치하는지 확인합니다.

- `logging` 모듈 자체의 사용(예: `import logging; logging.info(...)`).
- `flask.current_app.logger`의 사용(예: `from flask import current_app; current_app.logger.info(...)`).
- 이름이 `log`로 시작하거나 `logger` 또는 `logging`으로 끝나는 객체를
    정의된 파일과 같은 파일에서 사용하는 경우(예: `logger = logging.getLogger(); logger.info(...)`).
- [`lint.logger-objects`][lint.logger-objects] 설정을 통해 로거로 표시된 임포트된 객체. 이 설정을
    사용하면 공유 로거 객체에도 이러한 규칙을 강제할 수 있습니다(예: [`lint.logger-objects`][lint.logger-objects]가
    `["module.logger"]`로 설정된 경우 `from module import logger; logger.info(...)`).

## 예제

```python
import logging

logging.basicConfig(format="%(name) - %(message)s", level=logging.INFO)

username = "Maria"

logging.info("Something happened", extra=dict(name=username))
```

다음과 같이 고칩니다.

```python
import logging

logging.basicConfig(format="%(user_id)s - %(message)s", level=logging.INFO)

username = "Maria"

logging.info("Something happened", extra=dict(user_id=username))
```

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

## 참고 자료

- [Python 문서: LogRecord 어트리뷰트](https://docs.python.org/3/library/logging.html#logrecord-attributes)

[lint.logger-objects]: ../settings.md#lint_logger-objects
