<!-- 원문: https://docs.astral.sh/ruff/rules/django-all-with-model-form/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-all-with-model-form (DJ007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-all-with-model-form%27%20OR%20DJ007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_django%2Frules%2Fall_with_model_form.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-django](../rules.md#flake8-django-dj)** 린터에서 가져온 규칙입니다.

## 하는 일

Django `ModelForm` 클래스에서 `fields = "__all__"`의 사용을 검사합니다.

## 왜 나쁜가요?

`ModelForm`에 `fields = "__all__"` 어트리뷰트가 있으면 모델에 새로 추가되는 모든 필드가 자동으로 수정 가능하도록 노출됩니다.

## 예제

```python
from django.forms import ModelForm


class PostForm(ModelForm):
    class Meta:
        model = Post
        fields = "__all__"
```

다음과 같이 고칩니다.

```python
from django.forms import ModelForm


class PostForm(ModelForm):
    class Meta:
        model = Post
        fields = ["title", "content"]
```
