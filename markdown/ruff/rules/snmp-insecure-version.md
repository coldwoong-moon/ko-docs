<!-- 원문: https://docs.astral.sh/ruff/rules/snmp-insecure-version/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# snmp-insecure-version (S508)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.218">v0.0.218</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27snmp-insecure-version%27%20OR%20S508)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsnmp_insecure_version.rs#L35" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

SNMPv1 또는 SNMPv2 사용을 검사합니다.

## 왜 나쁜가요?

SNMPv1 및 SNMPv2 프로토콜은 암호화를 지원하지 않으므로 안전하지 않은 것으로 간주합니다. 대신 암호화를 지원하는 SNMPv3을 사용하는 것이 좋습니다.

## 예제

```python
from pysnmp.hlapi import CommunityData

CommunityData("public", mpModel=0)
```

다음과 같이 고칩니다.

```python
from pysnmp.hlapi import CommunityData

CommunityData("public", mpModel=2)
```

## 참고 자료

- [Cybersecurity and Infrastructure Security Agency(CISA): Alert TA17-156A](https://www.cisa.gov/news-events/alerts/2017/06/05/reducing-risk-snmp-abuse)
- [Common Weakness Enumeration: CWE-319](https://cwe.mitre.org/data/definitions/319.html)
