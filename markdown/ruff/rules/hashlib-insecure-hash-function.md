<!-- 원문: https://docs.astral.sh/ruff/rules/hashlib-insecure-hash-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hashlib-insecure-hash-function (S324)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.212">v0.0.212</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hashlib-insecure-hash-function%27%20OR%20S324)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fhashlib_insecure_hash_functions.rs#L77" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`hashlib`과 `crypt` 라이브러리에서 약하거나 깨진 암호학적 해시 함수를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

약하거나 깨진 암호학적 해시 함수는 충돌 공격(서로 다른 두 입력이 같은 해시를 생성하는 공격)이나 역상 공격(공격자가 주어진 해시를 생성하는 입력을 찾을 수 있는 공격)에 취약할 수 있습니다. 이는 이런 해시 함수에 의존하는 애플리케이션의 보안 취약점으로 이어질 수 있습니다.

보안 관련 맥락에서는 약하거나 깨진 암호학적 해시 함수를 사용하지 마세요. 대신 SHA256과 같이 안전하다고 알려진 해시 함수를 사용하세요.

참고: 이 규칙은 `hashlib`에서 약한 알고리즘 이름인 `md4`, `md5`, `sha`, `sha1`을 대상으로 합니다. 또한 `METHOD_CRYPT`, `METHOD_MD5` 또는 `METHOD_BLOWFISH`로 구성된 `crypt.crypt`와 `crypt.mksalt`의 사용도 표시합니다.

OpenSSL 또는 플랫폼에 특화된 별칭과 OID(예: `"sha-1"`, `"ssl3-sha1"`, `"ssl3-md5"`, `"1.3.14.3.2.26"`)나 뒤에 공백이 붙은 변형은 검사하지 않습니다. 허용되는 별칭의 집합은 기반 OpenSSL 버전에 따라 다르고 플랫폼과 Python 빌드마다 달라지기 때문입니다.

## 예제

```python
import hashlib


def certificate_is_valid(certificate: bytes, known_hash: str) -> bool:
    hash = hashlib.md5(certificate).hexdigest()
    return hash == known_hash
```

다음과 같이 고칩니다.

```python
import hashlib


def certificate_is_valid(certificate: bytes, known_hash: str) -> bool:
    hash = hashlib.sha256(certificate).hexdigest()
    return hash == known_hash
```

또는 해싱 알고리즘을 보안 관련 맥락에서 사용하지 않는 경우, 예를 들어 비암호학적 단방향 압축 함수로 사용하는 경우에는 `usedforsecurity=False`를 추가합니다.

```python
import hashlib


def certificate_is_valid(certificate: bytes, known_hash: str) -> bool:
    hash = hashlib.md5(certificate, usedforsecurity=False).hexdigest()
    return hash == known_hash
```

## 참고 자료

- [Python 문서: `hashlib` - 보안 해시와 메시지 다이제스트](https://docs.python.org/3/library/hashlib.html)
- [Python 문서: `crypt` - Unix 비밀번호를 확인하는 함수](https://docs.python.org/3/library/crypt.html)
- [Python 문서: `FIPS` - FIPS를 준수하는 hashlib 구현](https://docs.python.org/3/library/hashlib.html#hashlib.algorithms_guaranteed)
- [Common Weakness Enumeration: CWE-327](https://cwe.mitre.org/data/definitions/327.html)
- [Common Weakness Enumeration: CWE-328](https://cwe.mitre.org/data/definitions/328.html)
- [Common Weakness Enumeration: CWE-916](https://cwe.mitre.org/data/definitions/916.html)
