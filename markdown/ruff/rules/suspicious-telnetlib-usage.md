<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-telnetlib-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-telnetlib-usage (S312)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-telnetlib-usage%27%20OR%20S312)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L937" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

Telnet 관련 함수의 사용을 검사합니다.

## 왜 나쁜가요?

Telnet은 연결을 통해 전송되는 데이터를 암호화하지 않으며 수많은 공격에 취약하므로 안전하지 않은 것으로 간주합니다.

대신 SSH 같은 더 안전한 프로토콜을 사용하는 것을 고려하세요.

[미리 보기][preview]에서 이 규칙은 Telnet 관련 함수에 대한 참조도 지적합니다.

## 참고 자료

- [Python 문서: `telnetlib` - Telnet 클라이언트](https://docs.python.org/3/library/telnetlib.html)

[preview]: https://docs.astral.sh/ruff/preview/
