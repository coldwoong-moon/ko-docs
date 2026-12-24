<!-- 원문: https://docs.astral.sh/ruff/rules/try-except-pass/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# try-except-pass (S110)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.237">v0.0.237</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27try-except-pass%27%20OR%20S110)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Ftry_except_pass.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`try`-`except`-`pass` 패턴의 사용을 검사합니다.

## 왜 나쁜가요?

`try`-`except`-`pass` 패턴은 모든 예외를 억제합니다. 예외를 억제하면 예기치 않은 동작, 보안 취약점, 악의적인 활동을 드러낼 수 있는 오류가 숨겨질 수 있습니다. 대신 예외를 로깅하는 것을 고려하세요.

## 예제

```python
try:
    ...
except Exception:
    pass
```

다음과 같이 고칩니다.

```python
import logging

try:
    ...
except Exception as exc:
    logging.exception("Exception occurred")
```

## 옵션

- [`lint.flake8-bandit.check-typed-exception`][lint.flake8-bandit.check-typed-exception]

## 참고 자료

- [Common Weakness Enumeration: CWE-703](https://cwe.mitre.org/data/definitions/703.html)
- [Python 문서: `logging`](https://docs.python.org/3/library/logging.html)

[lint.flake8-bandit.check-typed-exception]: ../settings.md#lint_flake8-bandit_check-typed-exception
