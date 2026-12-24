<!-- 원문: https://docs.astral.sh/ruff/rules/mako-templates/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# mako-templates (S702)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27mako-templates%27%20OR%20S702)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fmako_templates.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`mako` 템플릿의 사용을 검사합니다.

## 왜 나쁜가요?

Mako 템플릿은 기본적으로 HTML과 JavaScript 렌더링을 허용하므로 본질적으로 XSS 공격에 노출되어 있습니다. 모든 템플릿의 변수가 맥락에 따라 `h`(HTML) 또는 `x`(XML) 필터를 통해 적절히 이스케이프되도록 하세요. 예를 들어 변수 `data`를 HTML 이스케이프하려면 `${ data |h }`를 사용합니다.

## 예제

```python
from mako.template import Template

Template("${ data }")  # Unescaped: vulnerable to XSS.
```

다음과 같이 고칩니다.

```python
from mako.template import Template

Template("${ data |h }")  # HTML-escaped with the `h` filter.
```

## 참고 자료

- [Mako 문서](https://www.makotemplates.org/)
- [OpenStack 보안: 교차 사이트 스크립팅 XSS](https://security.openstack.org/guidelines/dg_cross-site-scripting-xss.html)
- [Common Weakness Enumeration: CWE-80](https://cwe.mitre.org/data/definitions/80.html)
