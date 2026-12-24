<!-- 원문: https://docs.astral.sh/ruff/rules/django-nullable-model-string-field/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-nullable-model-string-field (DJ001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.246">v0.0.246</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-nullable-model-string-field%27%20OR%20DJ001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_django%2Frules%2Fnullable_model_string_field.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-django](../rules.md#flake8-django-dj)** 린터에서 가져온 규칙입니다.

## 하는 일

Django 모델에서 null을 허용하는 문자열 기반 필드(`CharField`와 `TextField` 등)를 검사합니다.

## 왜 나쁜가요?

문자열 기반 필드가 null을 허용하면 모델에서 "데이터 없음"을 나타내는 표현이 `None`과 빈 문자열 두 가지가 됩니다. 그러면 API 클라이언트가 필드에 데이터가 있는지 판단할 때 `None`과 빈 문자열을 모두 확인해야 하므로 혼란이 생길 수 있습니다.

Django의 관례는 문자열 기반 필드에 `None` 대신 빈 문자열을 사용하는 것입니다.

## 예제

```python
from django.db import models


class MyModel(models.Model):
    field = models.CharField(max_length=255, null=True)
```

다음과 같이 고칩니다.

```python
from django.db import models


class MyModel(models.Model):
    field = models.CharField(max_length=255, default="")
```
