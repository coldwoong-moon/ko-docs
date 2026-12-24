<!-- 원문: https://docs.astral.sh/ruff/rules/ssl-insecure-version/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ssl-insecure-version (S502)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ssl-insecure-version%27%20OR%20S502)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fssl_insecure_version.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

안전하지 않은 SSL 및 TLS 프로토콜 버전의 사용을 나타내는 매개변수가 있는 함수 호출을 검사합니다.

## 왜 나쁜가요?

모든 버전의 SSL과 초기 버전의 TLS에서는 악용 가능한 결함이 여럿 발견되어 널리 알려졌습니다. 다음 버전은 안전하지 않은 것으로 간주하며 사용을 피해야 합니다.

- SSL v2
- SSL v3
- TLS v1
- TLS v1.1

이 규칙은 Python의 내장 `ssl` 모듈과 `pyOpenSSL` 모듈에 대한 감지를 지원합니다.

## 예제

```python
import ssl

ssl.wrap_socket(ssl_version=ssl.PROTOCOL_TLSv1)
```

다음과 같이 고칩니다.

```python
import ssl

ssl.wrap_socket(ssl_version=ssl.PROTOCOL_TLSv1_2)
```
