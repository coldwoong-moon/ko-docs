<!-- 원문: https://docs.astral.sh/ruff/rules/request-without-timeout/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# request-without-timeout (S113)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.213">v0.0.213</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27request-without-timeout%27%20OR%20S113)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Frequest_without_timeout.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

타임아웃 없이 Python `requests` 또는 `httpx` 모듈을 사용하는지 검사합니다.

## 왜 나쁜가요?

`timeout` 매개변수는 서버의 응답을 기다리는 최대 시간을 설정하는 데 사용합니다. `timeout` 매개변수를 생략하거나 명시적으로 비활성화하면 프로그램이 응답을 기다리며 무기한 멈출 수 있습니다.

`requests`에는 기본 타임아웃이 없으므로 `timeout` 인수를 생략하는 경우와 `None`으로 설정하는 경우를 모두 지적합니다. `httpx`는 기본 타임아웃을 적용하므로 명시적인 `timeout=None`만 지적합니다.

## 예제

```python
import requests

requests.get("https://www.example.com/")
```

다음과 같이 고칩니다.

```python
import requests

requests.get("https://www.example.com/", timeout=10)
```

## 참고 자료

- [Requests 문서: Timeouts](https://requests.readthedocs.io/en/latest/user/advanced/#timeouts)
- [httpx 문서: Timeouts](https://www.python-httpx.org/advanced/timeouts/)
