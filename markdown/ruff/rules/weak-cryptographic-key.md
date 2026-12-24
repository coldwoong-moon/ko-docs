<!-- 원문: https://docs.astral.sh/ruff/rules/weak-cryptographic-key/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# weak-cryptographic-key (S505)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27weak-cryptographic-key%27%20OR%20S505)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fweak_cryptographic_key.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

취약한 키 크기를 가진 암호화 키의 사용을 검사합니다.

## 왜 나쁜가요?

작은 키는 쉽게 깨질 수 있습니다. DSA와 RSA의 경우 키 길이가 최소 2048비트여야 합니다. EC의 경우 키 길이가 최소 224비트여야 합니다.

## 예제

```python
from cryptography.hazmat.primitives.asymmetric import dsa, ec

dsa.generate_private_key(key_size=512)
ec.generate_private_key(curve=ec.SECT163K1())
```

다음과 같이 고칩니다.

```python
from cryptography.hazmat.primitives.asymmetric import dsa, ec

dsa.generate_private_key(key_size=4096)
ec.generate_private_key(curve=ec.SECP384R1())
```

## 참고 자료

- [CSRC: 암호화 알고리즘과 키 길이 사용의 전환](https://csrc.nist.gov/pubs/sp/800/131/a/r2/final)
