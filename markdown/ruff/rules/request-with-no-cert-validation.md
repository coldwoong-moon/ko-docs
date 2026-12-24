<!-- 원문: https://docs.astral.sh/ruff/rules/request-with-no-cert-validation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# request-with-no-cert-validation (S501)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.213">v0.0.213</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27request-with-no-cert-validation%27%20OR%20S501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Frequest_with_no_cert_validation.rs#L35" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

SSL 인증서 검사를 비활성화하는 HTTPS 요청을 검사합니다.

## 왜 나쁜가요?

SSL 인증서를 검증하지 않으면 공격자가 클라이언트와 서버 사이의 트래픽을 가로채고 수정하는 "중간자(man in the middle)" 공격을 수행할 수 있습니다.

## 예제

```python
import requests

requests.get("https://www.example.com", verify=False)
```

다음과 같이 고칩니다.

```python
import requests

requests.get("https://www.example.com")  # By default, `verify=True`.
```

## 참고 자료

- [Common Weakness Enumeration: CWE-295](https://cwe.mitre.org/data/definitions/295.html)
