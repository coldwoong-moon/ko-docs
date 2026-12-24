<!-- 원문: https://docs.astral.sh/ruff/rules/logging-error-instead-of-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-error-instead-of-exception (TRY400)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.236">v0.0.236</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-error-instead-of-exception%27%20OR%20TRY400)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ftryceratops%2Frules%2Flogging_error_instead_of_exception.rs#L59" target="_blank">소스 보기</a>
</small>

**[tryceratops](../rules.md#tryceratops-try)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

예외를 로깅할 때 `logging.exception` 대신 `logging.error`를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`logging.exception`은 예외와 트레이스백을 로깅하지만 `logging.error`는 예외만 로깅합니다. 트레이스백은 디버깅에 유용한 경우가 많으므로 예외를 로깅할 때는 전자가 더 적합합니다.

## 예제

```python
import logging


def func():
    try:
        raise NotImplementedError
    except NotImplementedError:
        logging.error("Exception occurred")
```

다음과 같이 고칩니다.

```python
import logging


def func():
    try:
        raise NotImplementedError
    except NotImplementedError:
        logging.exception("Exception occurred")
```

## 수정 안전성

이 규칙의 수정은 `logging.error` 호출에 대해서는 안전한 것으로 표시되지만, 로거와 비슷한 다른 호출(예: `logger.error`)에 대해서는 안전하지 않은 것으로 표시됩니다. 이 규칙은 `logging` 모듈 밖의 로거와 비슷한 호출을 탐지할 때 거짓 양성이 발생하기 쉽기 때문입니다.

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

## 참고 자료

- [Python 문서: `logging.exception`](https://docs.python.org/3/library/logging.html#logging.exception)

[lint.logger-objects]: ../settings.md#lint_logger-objects
