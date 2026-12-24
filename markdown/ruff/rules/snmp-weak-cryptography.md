<!-- 원문: https://docs.astral.sh/ruff/rules/snmp-weak-cryptography/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# snmp-weak-cryptography (S509)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.218">v0.0.218</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27snmp-weak-cryptography%27%20OR%20S509)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsnmp_weak_cryptography.rs#L33" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

암호화 없이 SNMPv3 프로토콜을 사용하는지 검사합니다.

## 왜 나쁜가요?

암호화되지 않은 SNMPv3 통신은 권한이 없는 사람이 가로채 읽을 수 있습니다. 대신 SNMPv3을 사용할 때 암호화를 활성화하세요.

## 예제

```python
from pysnmp.hlapi import UsmUserData

UsmUserData("user")
```

다음과 같이 고칩니다.

```python
from pysnmp.hlapi import UsmUserData

UsmUserData("user", "authkey", "privkey")
```

## 참고 자료

- [Common Weakness Enumeration: CWE-319](https://cwe.mitre.org/data/definitions/319.html)
