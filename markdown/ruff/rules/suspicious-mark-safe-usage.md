<!-- 원문: https://docs.astral.sh/ruff/rules/suspicious-mark-safe-usage/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# suspicious-mark-safe-usage (S308)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27suspicious-mark-safe-usage%27%20OR%20S308)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L392" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`django.utils.safestring.mark_safe` 호출을 검사합니다.

## 왜 나쁜가요?

교차 사이트 스크립팅(XSS) 취약점은 공격자가 임의의 JavaScript를 실행할 수 있게 합니다. XSS 공격을 막기 위해 Django 템플릿은 데이터가 안전하지 않다고 가정하고 렌더링하기 전에 악의적인 문자열을 자동으로 이스케이프합니다.

`django.utils.safestring.mark_safe`는 문자열을 HTML 템플릿에서 사용해도 안전한 것으로 표시하여 XSS 보호를 우회합니다. 문자열의 내용이 동적으로 생성되는 경우, 문자열을 제대로 이스케이프하지 않으면 교차 사이트 스크립팅 공격이 가능해질 수 있으므로 위험할 수 있습니다.

동적으로 생성되는 문자열에는 `django.utils.html.format_html`을 활용하는 것을 고려하세요.

[미리 보기][preview]에서 이 규칙은 `django.utils.safestring.mark_safe`에 대한 참조도 지적합니다.

## 예제

```python
from django.utils.safestring import mark_safe


def render_username(username):
    return mark_safe(f"<i>{username}</i>")  # Dangerous if username is user-provided.
```

다음과 같이 고칩니다.

```python
from django.utils.html import format_html


def render_username(username):
    return format_html("<i>{}</i>", username)  # username is escaped.
```

## 참고 자료

- [Django 문서: `mark_safe`](https://docs.djangoproject.com/en/dev/ref/utils/#django.utils.safestring.mark_safe)
- [Django 문서: 교차 사이트 스크립팅(XSS) 보호](https://docs.djangoproject.com/en/dev/topics/security/#cross-site-scripting-xss-protection)
- [Common Weakness Enumeration: CWE-80](https://cwe.mitre.org/data/definitions/80.html)

[preview]: https://docs.astral.sh/ruff/preview/
