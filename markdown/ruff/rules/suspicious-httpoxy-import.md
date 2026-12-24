<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-httpoxy-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-httpoxy-import (S412)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.1.12">v0.1.12</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-httpoxy-import%27%20OR%20S412)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_imports.rs#L307" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`wsgiref.handlers.CGIHandler`와 `twisted.web.twcgi.CGIScript`의 임포트를 검사합니다.

## 왜 나쁜가요?

httpoxy는 CGI 또는 CGI와 유사한 환경에서 실행되는 애플리케이션 코드에 영향을 주는 취약점의 집합입니다. 이러한 종류의 공격을 막으려면 웹 애플리케이션에 CGI를 사용하지 않아야 합니다.

## 예제

```python
from wsgiref.handlers import CGIHandler
```

## 참고 자료

- [httpoxy 웹사이트](https://httpoxy.org/)
