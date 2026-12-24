<!-- 원문: https://docs.astral.sh/ruff/rules/ssl-with-no-version/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ssl-with-no-version (S504)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ssl-with-no-version%27%20OR%20S504)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fssl_with_no_version.rs#L30" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`ssl_version` 없이 `ssl.wrap_socket()`을 호출하는지 검사합니다.

## 왜 나쁜가요?

이 메서드는 호환성을 최대화하는 기본값을 제공하지만 안전하지 않은 프로토콜의 사용을 허용하는 것으로 알려져 있습니다.

## 예제

```python
import ssl

ssl.wrap_socket()
```

다음과 같이 고칩니다.

```python
import ssl

ssl.wrap_socket(ssl_version=ssl.PROTOCOL_TLSv1_2)
```
