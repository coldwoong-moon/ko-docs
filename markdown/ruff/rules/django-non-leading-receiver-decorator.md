<!-- 원문: https://docs.astral.sh/ruff/rules/django-non-leading-receiver-decorator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-non-leading-receiver-decorator (DJ013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.246">v0.0.246</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-non-leading-receiver-decorator%27%20OR%20DJ013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_django%2Frules%2Fnon_leading_receiver_decorator.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-django](../rules.md#flake8-django-dj)** 린터에서 가져온 규칙입니다.

## 하는 일

Django의 `@receiver` 데코레이터가 다른 모든 데코레이터보다 앞에, 가장 먼저 나열되어 있는지 검사합니다.

## 왜 나쁜가요?

Django의 `@receiver` 데코레이터는 감싼 함수를 반환하지 않는다는 점에서 특별합니다. `@receiver`는 데코레이트된 함수를 시그널에 연결합니다. `@receiver` 앞에 다른 데코레이터가 나열되면 데코레이트된 함수가 시그널에 연결되지 않습니다.

## 예제

```python
from django.dispatch import receiver
from django.db.models.signals import post_save


@transaction.atomic
@receiver(post_save, sender=MyModel)
def my_handler(sender, instance, created, **kwargs):
    pass
```

다음과 같이 고칩니다.

```python
from django.dispatch import receiver
from django.db.models.signals import post_save


@receiver(post_save, sender=MyModel)
@transaction.atomic
def my_handler(sender, instance, created, **kwargs):
    pass
```
