<!-- 원문: https://docs.astral.sh/ruff/rules/lazy-import-mismatch/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# lazy-import-mismatch (TID254)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.0">0.17.0</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27lazy-import-mismatch%27%20OR%20TID254)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_tidy_imports%2Frules%2Flazy_import_mismatch.rs#L62" target="_blank">소스 보기</a>
</small>

**[flake8-tidy-imports](../rules.md#flake8-tidy-imports-tid)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`lazy import`가 허용되는 맥락에서 구성된 지연 임포트 정책을 강제합니다.

이 규칙은 스텁 파일에서는 강제되지 않습니다.

## 왜 나쁜가요?

Python 3.15에는 임포트된 이름이 처음 사용될 때까지 실제 임포트 작업을 미루는 `lazy import`와 `lazy from ... import ...`에 대한 지원이 추가됩니다.

정책에 따라 어떤 모듈은 이름이 처음 사용될 때까지 임포트 작업을 미루도록 지연 임포트해야 하고, 어떤 모듈은 임포트 시점의 부작용을 유지하도록 즉시 임포트로 남겨 두어야 합니다.

이 규칙은 대상 버전이 Python 3.15보다 오래된 경우를 포함하여 리터럴 `__lazy_modules__` 선언으로 지연된 임포트도 인식합니다. 이 선언을 사용하면 모듈이 Python 3.15 이상에서는 지연 임포트를 사용하고 이전 버전에서는 즉시 임포트를 유지할 수 있습니다. `__lazy_modules__`에 대한 동적 할당(예: `__lazy_modules__ = non_literal()`)은 효과를 정적으로 판단할 수 없으므로 무시됩니다.

이 규칙은 함수, 클래스, `try`/`except` 블록, `__future__` 임포트, `from ... import *` 문처럼 `lazy import`가 유효하지 않은 맥락을 무시합니다.

## 예제

```python
import typing
```

다음과 같이 고칩니다.

```python
lazy import typing
```

## 수정 제공 여부

여러 멤버를 임포트하는 문에서 `lazy`를 변경하면 다른 이름의 정책을 위반할 수 있으므로, 이 수정은 이름 하나만 임포트하는 문에만 사용할 수 있습니다.

`__lazy_modules__` 선언으로 지연 표시된 임포트에도 수정을 사용할 수 없습니다.

## 수정 안전성

모듈이 임포트되는 시점을 변경하면 임포트 시점의 부작용을 포함한 런타임 동작에 영향을 줄 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`lint.flake8-tidy-imports.require-lazy`][lint.flake8-tidy-imports.require-lazy]
- [`lint.flake8-tidy-imports.ban-lazy`][lint.flake8-tidy-imports.ban-lazy]

[lint.flake8-tidy-imports.ban-lazy]: ../settings.md#lint_flake8-tidy-imports_ban-lazy
[lint.flake8-tidy-imports.require-lazy]: ../settings.md#lint_flake8-tidy-imports_require-lazy
