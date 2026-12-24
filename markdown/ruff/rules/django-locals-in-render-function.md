<!-- 원문: https://docs.astral.sh/ruff/rules/django-locals-in-render-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# django-locals-in-render-function (DJ003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27django-locals-in-render-function%27%20OR%20DJ003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_django%2Frules%2Flocals_in_render_function.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-django](../rules.md#flake8-django-dj)** 린터에서 가져온 규칙입니다.

## 하는 일

`render` 함수에서 `locals()`의 사용을 검사합니다.

## 왜 나쁜가요?

`locals()`를 사용하면 내부 변수나 기타 의도하지 않은 데이터가 렌더링되는 템플릿에 노출될 수 있습니다.

## 예제

```python
from django.shortcuts import render


def index(request):
    posts = Post.objects.all()
    return render(request, "app/index.html", locals())
```

다음과 같이 고칩니다.

```python
from django.shortcuts import render


def index(request):
    posts = Post.objects.all()
    context = {"posts": posts}
    return render(request, "app/index.html", context)
```
