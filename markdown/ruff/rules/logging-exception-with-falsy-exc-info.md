<!-- 원문: https://docs.astral.sh/ruff/rules/logging-exception-with-falsy-exc-info/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-exception-with-falsy-exc-info (LOG007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-exception-with-falsy-exc-info%27%20OR%20LOG007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_logging%2Frules%2Flogging_exception_with_falsy_exc_info.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-logging](../rules.md#flake8-logging-log)** 린터에서 가져온 규칙입니다.

## 하는 일

`exc_info`를 `False`로 설정한 `logging.exception()` 사용을 검사합니다.

## 왜 나쁜가요?

`logging.exception()` 메서드는 예외를 자동으로 캡처하지만, 이 동작을 재정의할 수 있는 선택적 `exc_info` 인수를 받습니다. `exc_info`를 `False`로 설정하면 예외와 스택 트레이스의 자동 캡처가 비활성화됩니다.

`exc_info`를 `False`로 설정하는 대신 `logging.error()`를 사용하세요. `exc_info`를 `False`로 설정한 `logging.exception()`과 동작이 같지만 의도가 더 분명합니다.

## 예제

```python
logging.exception("...", exc_info=False)
```

다음과 같이 고칩니다.

```python
logging.error("...")
```

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

[lint.logger-objects]: ../settings.md#lint_logger-objects
