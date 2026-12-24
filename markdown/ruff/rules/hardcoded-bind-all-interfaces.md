<!-- 원문: https://docs.astral.sh/ruff/rules/hardcoded-bind-all-interfaces/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# hardcoded-bind-all-interfaces (S104)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.116">v0.0.116</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27hardcoded-bind-all-interfaces%27%20OR%20S104)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fhardcoded_bind_all_interfaces.rs#L30" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

모든 네트워크 인터페이스(`0.0.0.0`)에 대한 하드코딩된 바인딩을 검사합니다.

## 왜 나쁜가요?

모든 네트워크 인터페이스에 바인딩하면 보안이 허술하거나 허가되지 않은, 의도하지 않은 인터페이스에서의 접근이 허용되므로 안전하지 않습니다.

대신 특정 인터페이스에 바인딩하세요.

## 예제

```python
ALLOWED_HOSTS = ["0.0.0.0"]
```

다음과 같이 고칩니다.

```python
ALLOWED_HOSTS = ["127.0.0.1", "localhost"]
```

## 참고 자료

- [Common Weakness Enumeration: CWE-200](https://cwe.mitre.org/data/definitions/200.html)
