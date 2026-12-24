<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-unverified-context-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-unverified-context-usage (S323)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-unverified-context-usage%27%20OR%20S323)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L908" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`ssl._create_unverified_context` 사용을 검사합니다.

## 왜 나쁜가요?

[PEP 476]에서는 Python 표준 라이브러리 HTTP 클라이언트에서 인증서 및 호스트 이름 검증을 기본적으로 활성화했습니다. 이전에는 Python이 기본적으로 인증서를 검증하지 않았으며, 이 때문에 공격자가 클라이언트와 서버 사이의 트래픽을 가로채고 수정하는 "중간자(man in the middle)" 공격을 수행할 수 있었습니다.

`ssl._create_unverified_context`는 레거시 환경을 지원하기 위해 검증을 수행하지 않는 이전 동작으로 되돌립니다. 그런 경우가 아니라면 `ssl.create_default_context`를 사용하여 안전한 컨텍스트를 만드세요.

[미리 보기][preview]에서 이 규칙은 `ssl._create_unverified_context`에 대한 참조도 지적합니다.

## 예제

```python
import ssl

context = ssl._create_unverified_context()
```

다음과 같이 고칩니다.

```python
import ssl

context = ssl.create_default_context()
```

## 참고 자료

- [PEP 476 – Enabling certificate verification by default for stdlib http clients: Opting out](https://peps.python.org/pep-0476/#opting-out)
- [Python 문서: `ssl` - 소켓 객체용 TLS/SSL 래퍼](https://docs.python.org/3/library/ssl.html)

[pep 476]: https://peps.python.org/pep-0476/
[preview]: https://docs.astral.sh/ruff/preview/
