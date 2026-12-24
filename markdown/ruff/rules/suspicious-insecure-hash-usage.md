<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-insecure-hash-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-insecure-hash-usage (S303)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-insecure-hash-usage%27%20OR%20S303)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L159" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

취약하거나 깨진 암호화 해시 함수의 사용을 검사합니다.

## 왜 나쁜가요?

약하거나 깨진 암호학적 해시 함수는 충돌 공격(서로 다른 두 입력이 같은 해시를 생성하는 공격)이나 역상 공격(공격자가 주어진 해시를 생성하는 입력을 찾을 수 있는 공격)에 취약할 수 있습니다. 이는 이런 해시 함수에 의존하는 애플리케이션의 보안 취약점으로 이어질 수 있습니다.

보안 컨텍스트에서는 취약하거나 깨진 암호화 해시 함수를 사용하지 마세요. 대신 SHA-256처럼 안전한 것으로 알려진 해시 함수를 사용하세요.

[미리 보기][preview]에서 이 규칙은 안전하지 않은 해시 함수에 대한 참조도 지적합니다.

## 예제

```python
from cryptography.hazmat.primitives import hashes

digest = hashes.Hash(hashes.MD5())
digest.update(b"Hello, world!")
digest.finalize()
```

다음과 같이 고칩니다.

```python
from cryptography.hazmat.primitives import hashes

digest = hashes.Hash(hashes.SHA256())
digest.update(b"Hello, world!")
digest.finalize()
```

## 참고 자료

- [Python 문서: `hashlib` - 보안 해시와 메시지 다이제스트](https://docs.python.org/3/library/hashlib.html)
- [Common Weakness Enumeration: CWE-327](https://cwe.mitre.org/data/definitions/327.html)
- [Common Weakness Enumeration: CWE-328](https://cwe.mitre.org/data/definitions/328.html)
- [Common Weakness Enumeration: CWE-916](https://cwe.mitre.org/data/definitions/916.html)

[preview]: https://docs.astral.sh/ruff/preview/
