<!-- 원문: https://docs.astral.sh/ruff/rules/banned-module-level-imports/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# banned-module-level-imports (TID253)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.285">v0.0.285</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27banned-module-level-imports%27%20OR%20TID253)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_tidy_imports%2Frules%2Fbanned_module_level_imports.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-tidy-imports](../rules.md#flake8-tidy-imports-tid)** 린터에서 가져온 규칙입니다.

## 하는 일

모듈 수준이 아니라 지연 임포트해야 하는(예: 함수 정의, `if TYPE_CHECKING:` 블록 또는 그 밖의 중첩된 컨텍스트 안에서) 모듈 수준 임포트를 검사합니다.

## 왜 나쁜가요?

일부 모듈은 임포트하는 데 비용이 많이 듭니다. 예를 들어 `torch`나 `tensorflow`를 임포트하면 Python 프로그램의 시작 시간이 눈에 띄게 지연될 수 있습니다.

이런 경우 모듈을 파일 맨 위에서 임포트하지 않고 필요할 때 지연 임포트하도록 강제하고 싶을 수 있습니다. 예를 들어 임포트를 무조건 수행하는 대신 이를 사용하는 함수 안에 넣어, 필요할 때만 모듈이 임포트되도록 할 수 있습니다.

## 예제

```python
import tensorflow as tf


def show_version():
    print(tf.__version__)
```

다음과 같이 고칩니다.

```python
def show_version():
    import tensorflow as tf

    print(tf.__version__)
```

## 옵션

- [`lint.flake8-tidy-imports.banned-module-level-imports`][lint.flake8-tidy-imports.banned-module-level-imports]

[lint.flake8-tidy-imports.banned-module-level-imports]: ../settings.md#lint_flake8-tidy-imports_banned-module-level-imports
