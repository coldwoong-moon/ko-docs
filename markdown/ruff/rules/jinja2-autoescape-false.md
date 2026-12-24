<!-- 원문: https://docs.astral.sh/ruff/rules/jinja2-autoescape-false/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# jinja2-autoescape-false (S701)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.220">v0.0.220</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27jinja2-autoescape-false%27%20OR%20S701)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fjinja2_autoescape_false.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

`autoescape=False`를 사용하는 `jinja2` 템플릿을 검사합니다.

## 왜 나쁜가요?

`autoescape=False`를 사용하는 `jinja2` 템플릿은 공격자가 임의의 JavaScript를 실행할 수 있게 하는 교차 사이트 스크립팅(XSS) 공격에 취약합니다.

기본적으로 `jinja2`는 `autoescape`를 `False`로 설정하므로, XSS 취약점을 완화하려면 `autoescape=True`로 설정하거나 `select_autoescape` 함수를 사용하는 것이 중요합니다.

## 예제

```python
import jinja2

jinja2.Environment(loader=jinja2.FileSystemLoader("."))
```

다음과 같이 고칩니다.

```python
import jinja2

jinja2.Environment(loader=jinja2.FileSystemLoader("."), autoescape=True)
```

## 참고 자료

- [Jinja 문서: API](https://jinja.palletsprojects.com/en/latest/api/#autoescaping)
- [Common Weakness Enumeration: CWE-94](https://cwe.mitre.org/data/definitions/94.html)
