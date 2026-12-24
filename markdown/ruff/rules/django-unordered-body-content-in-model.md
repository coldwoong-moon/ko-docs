<!-- 원문: https://docs.astral.sh/ruff/rules/django-unordered-body-content-in-model/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-unordered-body-content-in-model (DJ012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-unordered-body-content-in-model%27%20OR%20DJ012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_django%2Frules%2Funordered_body_content_in_model.rs#L66" target="_blank">소스 보기</a>
</small>

**[flake8-django](../rules.md#flake8-django-dj)** 린터에서 가져온 규칙입니다.

## 하는 일

[Django 스타일 가이드][Django Style Guide]에 따라 Model의 내부 클래스, 메서드, 필드의 순서를 검사합니다.

## 왜 나쁜가요?

[Django 스타일 가이드][Django Style Guide]는 Model의 내부 클래스, 어트리뷰트, 메서드의 순서를 다음과 같이 지정합니다.

1. 모든 데이터베이스 필드
1. 사용자 지정 매니저 어트리뷰트
1. `class Meta`
1. `def __str__()`
1. `def save()`
1. `def get_absolute_url()`
1. 모든 사용자 지정 메서드

## 예제

```python
from django.db import models


class StrBeforeFieldModel(models.Model):
    class Meta:
        verbose_name = "test"
        verbose_name_plural = "tests"

    def __str__(self):
        return "foobar"

    first_name = models.CharField(max_length=32)
    last_name = models.CharField(max_length=40)
```

다음과 같이 고칩니다.

```python
from django.db import models


class StrBeforeFieldModel(models.Model):
    first_name = models.CharField(max_length=32)
    last_name = models.CharField(max_length=40)

    class Meta:
        verbose_name = "test"
        verbose_name_plural = "tests"

    def __str__(self):
        return "foobar"
```

[django style guide]: https://docs.djangoproject.com/en/dev/internals/contributing/writing-code/coding-style/#model-style
