<!-- 원문: https://docs.astral.sh/ruff/rules/catch-exception-or-base-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# catch-exception-or-base-exception (BLE001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.127">v0.0.127</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27catch-exception-or-base-exception%27%20OR%20BLE001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_blind_except%2Frules%2Fcatch_exception_or_base_exception.rs#L70" target="_blank">소스 보기</a>
</small>

**[flake8-blind-except](../rules.md#flake8-blind-except-ble)** 린터에서 가져온 규칙입니다.

## 하는 일

모든 예외를 잡는 `except` 절을 검사합니다. 여기에는 `except BaseException`과 `except Exception`이 포함됩니다.

## 왜 나쁜가요?

지나치게 광범위한 `except` 절은 `KeyboardInterrupt`나 `SystemExit` 예외를 잡아 사용자가 프로그램을 종료하지 못하게 하는 등 예기치 않은 동작으로 이어질 수 있습니다.

모든 예외를 잡는 대신 `try` 블록에서 발생할 것으로 예상되는 예외만 잡으세요.

## 예제

```python
try:
    foo()
except BaseException:
    ...
```

다음과 같이 고칩니다.

```python
try:
    foo()
except FileNotFoundError:
    ...
```

다시 발생시키는 예외는 다른 곳에서 잡힐 것으로 예상되므로 표시되지 *않습니다*.

```python
try:
    foo()
except BaseException:
    raise
```

`exc_info`를 활성화하여 로깅한 예외는 예외 트레이스를 전파하는 일반적인 패턴이므로 표시되지 *않습니다*.

```python
try:
    foo()
except BaseException:
    logging.exception("Something went wrong")
```

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

## 참고 자료

- [Python 문서: `try` 문](https://docs.python.org/3/reference/compound_stmts.html#the-try-statement)
- [Python 문서: 예외 계층 구조](https://docs.python.org/3/library/exceptions.html#exception-hierarchy)
- [PEP 8: 단독 `except`에 대한 프로그래밍 권장 사항](https://peps.python.org/pep-0008/#programming-recommendations)

[lint.logger-objects]: ../settings.md#lint_logger-objects
