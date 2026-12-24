<!-- 원문: https://docs.astral.sh/ruff/rules/logging-f-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-f-string (G004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.236">v0.0.236</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-f-string%27%20OR%20G004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging_format%2Fviolations.rs#L339" target="_blank">소스 보기</a>
</small>

**[flake8-logging-format](../rules.md#flake8-logging-format-g)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

로깅 메시지를 서식화하는 데 f-string을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`logging` 모듈은 `extra` 키워드 인수를 사용하여 로깅할 추가 값을 전달하는 메커니즘을 제공합니다. 이는 문자열을 직접 서식화하는 것보다 더 일관되고 효율적이며 오류가 발생할 가능성이 낮습니다.

f-string을 사용하여 로깅 메시지를 서식화하면 로깅 문이 전혀 실행되지 않더라도(예: 로그 수준이 로깅 문의 수준보다 높은 경우) Python이 문자열을 미리 서식화해야 하지만, `extra` 키워드 인수를 사용하면 필요할 때까지 서식화를 미룹니다.

또한 `extra`를 사용하면 모든 핸들러에서 값을 사용할 수 있으므로, 값을 일관된 방식으로 로깅하도록 핸들러를 구성할 수 있습니다.

`extra`의 대안으로, 로깅 메서드에 값을 인수로 전달하는 방법으로도 필요할 때까지 문자열 서식화를 미룰 수 있습니다.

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

logging.basicConfig(format="%(message)s", level=logging.INFO)

user = "Maria"

logging.info(f"{user} - Something happened")
```

다음과 같이 고칩니다.

```python
import logging

logging.basicConfig(format="%(user_id)s - %(message)s", level=logging.INFO)

user = "Maria"

logging.info("Something happened", extra=dict(user_id=user))
```

또는:

```python
import logging

logging.basicConfig(format="%(message)s", level=logging.INFO)

user = "Maria"

logging.info("%s - Something happened", user)
```

## 수정 안전성

f-string에서 객체를 서식화하면 객체의 `__format__` 메서드가 평가되는 반면 `%s` 서식화는 `__str__` 메서드를 평가하므로, 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. 객체가 두 메서드를 서로 다른 동작으로 구현한 경우 f-string을 `%s` 서식화로 변환하면 로깅되는 메시지가 달라질 수 있습니다.

또한 메시지나 메시지를 둘러싼 괄호에 주석이 포함되어 있으면 그 주석은 삭제됩니다.

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

## 참고 자료

- [Python 문서: `logging`](https://docs.python.org/3/library/logging.html)
- [Python 문서: 최적화](https://docs.python.org/3/howto/logging.html#optimization)

[lint.logger-objects]: ../settings.md#lint_logger-objects
