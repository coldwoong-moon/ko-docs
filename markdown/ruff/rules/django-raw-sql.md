<!-- 원문: https://docs.astral.sh/ruff/rules/django-raw-sql/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-raw-sql (S611)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-raw-sql%27%20OR%20S611)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fdjango_raw_sql.rs#L28" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

Django의 `RawSQL` 함수의 사용을 검사합니다.

## 왜 나쁜가요?

Django의 `RawSQL` 함수는 임의의 SQL 쿼리를 실행하는 데 사용할 수 있으며, 이는 SQL 인젝션 취약점으로 이어질 수 있습니다.

## 예제

```python
from django.db.models.expressions import RawSQL
from django.contrib.auth.models import User

User.objects.annotate(val=RawSQL("%s" % input_param, []))
```

## 참고 자료

- [Django 문서: SQL 인젝션 방지](https://docs.djangoproject.com/en/dev/topics/security/#sql-injection-protection)
- [Common Weakness Enumeration: CWE-89](https://cwe.mitre.org/data/definitions/89.html)
