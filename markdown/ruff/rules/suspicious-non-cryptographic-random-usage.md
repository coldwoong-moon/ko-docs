<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-non-cryptographic-random-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-non-cryptographic-random-usage (S311)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-non-cryptographic-random-usage%27%20OR%20S311)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L490" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

암호학적으로 취약한 의사 난수 생성기의 사용을 검사합니다.

## 왜 나쁜가요?

암호학적으로 취약한 의사 난수 생성기는 쉽게 예측할 수 있으므로 안전하지 않습니다. 공격자가 생성된 숫자를 추측하여 시스템의 보안을 손상할 수 있습니다.

보안 목적으로 난수를 생성할 때는 대신 암호학적으로 안전한 의사 난수 생성기([`secrets` 모듈](https://docs.python.org/3/library/secrets.html) 등)를 사용하세요.

[미리 보기][preview]에서 이 규칙은 이러한 생성기에 대한 참조도 지적합니다.

## 예제

```python
import random

random.randrange(10)
```

다음과 같이 고칩니다.

```python
import secrets

secrets.randbelow(10)
```

## 참고 자료

- [Python 문서: `random` - 의사 난수 생성](https://docs.python.org/3/library/random.html)

[preview]: https://docs.astral.sh/ruff/preview/
