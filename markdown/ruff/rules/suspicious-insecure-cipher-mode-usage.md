<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-insecure-cipher-mode-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-insecure-cipher-mode-usage (S305)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-insecure-cipher-mode-usage%27%20OR%20S305)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L247" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

취약하거나 깨진 암호화 운용 모드의 사용을 검사합니다.

## 왜 나쁜가요?

취약하거나 깨진 암호는 공격자가 키를 모르는 상태에서 암호문을 복호화하거나, 위조 등으로 암호의 보안을 손상하는 공격에 노출될 수 있습니다.

취약하거나 깨진 암호 대신 강력한 최신 암호를 사용하세요.

[미리 보기][preview]에서 이 규칙은 안전하지 않은 암호 운용 모드에 대한 참조도 지적합니다.

## 예제

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

algorithm = algorithms.ARC4(key)
cipher = Cipher(algorithm, mode=modes.ECB(iv))
encryptor = cipher.encryptor()
```

다음과 같이 고칩니다.

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

algorithm = algorithms.ARC4(key)
cipher = Cipher(algorithm, mode=modes.CTR(iv))
encryptor = cipher.encryptor()
```

## 참고 자료

- [Common Weakness Enumeration: CWE-327](https://cwe.mitre.org/data/definitions/327.html)

[preview]: https://docs.astral.sh/ruff/preview/
