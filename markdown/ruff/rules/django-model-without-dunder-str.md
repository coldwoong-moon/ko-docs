<!-- 원문: https://docs.astral.sh/ruff/rules/django-model-without-dunder-str/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-model-without-dunder-str (DJ008)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.246">v0.0.246</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-model-without-dunder-str%27%20OR%20DJ008)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_django%2Frules%2Fmodel_without_dunder_str.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-django](../rules.md#flake8-django-dj)** 린터에서 가져온 규칙입니다.

## 하는 일

Django 모델에 `__str__` 메서드가 정의되어 있는지 검사합니다.

## 왜 나쁜가요?

Django 모델은 모델 인스턴스의 문자열 표현을 반환하는 `__str__` 메서드를 정의해야 합니다. Django가 Django Admin 등에서 객체를 표시할 때 이 메서드를 호출하기 때문입니다.

`__str__` 메서드가 없는 모델은 Django Admin에서 객체의 의미 없는 표현을 표시합니다.

## 예제

```python
from django.db import models


class MyModel(models.Model):
    field = models.CharField(max_length=255)
```

다음과 같이 고칩니다.

```python
from django.db import models


class MyModel(models.Model):
    field = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.field}"
```
