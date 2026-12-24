<!-- 원문: https://docs.astral.sh/ruff/rules/logging-exception-outside-except-handler/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-exception-outside-except-handler (LOG004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-exception-outside-except-handler%27%20OR%20LOG004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging%2Frules%2Flogging_exception_outside_except_handler.rs#L72" target="_blank">소스 보기</a>
</small>

**[flake8-logging](../rules.md#flake8-logging-log)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

예외 처리기 밖의 `.exception()` 로깅 호출을 검사합니다.

## 왜 나쁜가요?

[문서][The documentation]에는 다음과 같이 명시되어 있습니다.

> 이 함수는 예외 처리기에서만 호출해야 합니다.

예외 처리기 밖에서 `.exception()`을 호출하면 예외 정보로 `None`이 첨부되어 혼란스러운 메시지가 나옵니다.

```pycon
>>> logging.exception("example")
ERROR:root:example
NoneType: None
```

## 예제

```python
import logging

logging.exception("Foobar")
```

다음과 같이 고칩니다.

```python
import logging

logging.error("Foobar")
```

## 알려진 제한 사항

이 규칙은 호출이 예외 처리기 안에서 *실행*되는지가 아니라 예외 처리기 안에 *정의*되어 있는지를 확인합니다. `except` 블록 안에 정의되었지만 그 밖에서 호출되는 함수는, 런타임에 호출이 활성 예외에 접근하지 못할 수 있는데도 표시되지 않습니다.

```python
import logging


try:
    raise ValueError()
except Exception:

    def handler():
        logging.exception("Foobar")  # LOG004 not raised (false negative)


handler()
```

## 수정 안전성

이 수정은 런타임 동작을 바꾸므로, 제공되는 경우 항상 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

[lint.logger-objects]: ../settings.md#lint_logger-objects
[the documentation]: https://docs.python.org/3/library/logging.html#logging.exception
