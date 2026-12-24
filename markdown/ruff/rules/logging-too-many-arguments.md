<!-- 원문: https://docs.astral.sh/ruff/rules/logging-too-many-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# logging-too-many-arguments (PLE1205)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.252">v0.0.252</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27logging-too-many-arguments%27%20OR%20PLE1205)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Flogging.rs#L86" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`logging` 서식 문자열에 대한 위치 인수가 너무 많은 것을 검사합니다.

## 왜 나쁜가요?

이 문을 실행하면 `TypeError`가 발생합니다.

## 예제

```python
import logging

try:
    function()
except Exception as e:
    logging.error("Error occurred: %s", type(e), e)
    raise
```

다음과 같이 고칩니다.

```python
import logging

try:
    function()
except Exception as e:
    logging.error("%s error occurred: %s", type(e), e)
    raise
```

## 옵션

- [`lint.logger-objects`][lint.logger-objects]

[lint.logger-objects]: ../settings.md#lint_logger-objects
