<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-exception-in-logging-message/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-exception-in-logging-message (TRY401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.250">v0.0.250</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-exception-in-logging-message%27%20OR%20TRY401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Fredundant_exception_in_logging_message.rs#L41" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

## 하는 일

예외 객체를 과도하게 로깅하는지 검사합니다.

## 왜 나쁜가요?

`logging.exception`으로 예외를 로깅하면 예외 객체가 자동으로 기록됩니다. 로그 메시지에 예외 객체를 포함하는 것은 중복이며 과도한 로깅으로 이어질 수 있습니다.

## 예제

```python
try:
    ...
except ValueError as e:
    logger.exception(f"Found an error: {e}")
```

다음과 같이 고칩니다.

```python
try:
    ...
except ValueError:
    logger.exception("Found an error")
```

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

[lint.logger-objects]: ../settings.md#lint_logger-objects
