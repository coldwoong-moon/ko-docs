<!-- 원문: https://docs.astral.sh/ruff/rules/relative-imports/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# relative-imports (TID252)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.169">v0.0.169</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27relative-imports%27%20OR%20TID252)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_tidy_imports%2Frules%2Frelative_imports.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-tidy-imports](../rules.md#flake8-tidy-imports-tid)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

상대 임포트를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에서는 절대 임포트 또는 형제 모듈로부터의 상대 임포트를 권장합니다.

> 절대 임포트는 일반적으로 더 읽기 쉽고 더 잘 동작하는 경향이 있으므로 권장합니다...
>
> ```python
> import mypkg.sibling
> from mypkg import sibling
> from mypkg.sibling import example
> ```
>
> 그러나 명시적 상대 임포트는 절대 임포트의 대안으로 허용되며, 특히 절대 임포트를 사용하면 불필요하게 장황해지는 복잡한 패키지 레이아웃을 다룰 때 그렇습니다.
>
> ```python
> from . import sibling
> from .sibling import example
> ```

## 예제

```python
from .. import foo
```

다음과 같이 고칩니다.

```python
from mypkg import foo
```

## 옵션

- [`lint.flake8-tidy-imports.ban-relative-imports`][lint.flake8-tidy-imports.ban-relative-imports]

## 수정 안전성

이 규칙의 수정이 제공되는 경우 항상 안전하지 않은 것으로 표시됩니다. Ruff는 파일 위치와 구성된 패키지 루트에서 절대 임포트 경로를 추론하지만, Python은 모듈의 런타임 패키지를 기준으로 상대 임포트를 해석하기 때문입니다. 둘이 다르면 다시 작성된 임포트가 실패하거나 다른 모듈로 해석될 수 있습니다. 또한 수정은 임포트 문에 붙은 주석을 제거할 수 있습니다.

[lint.flake8-tidy-imports.ban-relative-imports]: ../settings.md#lint_flake8-tidy-imports_ban-relative-imports
[pep 8]: https://peps.python.org/pep-0008/#imports
