<!-- 원문: https://docs.astral.sh/ruff/rules/typing-only-first-party-import/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# typing-only-first-party-import (TC001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27typing-only-first-party-import%27%20OR%20TC001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Ftyping_only_runtime_import.rs#L105" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

타입 어노테이션에만 사용되지만 지연 임포트되거나 타입 검사 블록에 정의되지 않은 자체(first-party) 임포트를 검사합니다.

## 왜 나쁜가요?

타입 어노테이션에만 사용되는 임포트는 런타임에 성능 오버헤드를 더합니다. 자체 임포트의 경우 임포트 순환의 원인이 될 수도 있습니다. 임포트를 타입 지정 전용 컨텍스트에서*만* 사용한다면 `if TYPE_CHECKING:` 블록에서 조건부로 임포트하여 런타임 오버헤드를 최소화할 수 있습니다.

[`lint.flake8-type-checking.quote-annotations`][lint.flake8-type-checking.quote-annotations]를 `true`로 설정하면, 어노테이션을 따옴표로 감싸서 해당 임포트를 `if TYPE_CHECKING:` 블록으로 옮길 수 있는 경우 어노테이션을 따옴표로 감쌉니다.

Pydantic, SQLAlchemy 및 기타 라이브러리처럼 클래스가 런타임에 타입 어노테이션을 *필요로 하는* 경우, [`lint.flake8-type-checking.runtime-evaluated-base-classes`][lint.flake8-type-checking.runtime-evaluated-base-classes] 및 [`lint.flake8-type-checking.runtime-evaluated-decorators`][lint.flake8-type-checking.runtime-evaluated-decorators] 설정을 사용하여 그러한 클래스로 표시하는 것을 고려하세요.

[`lint.future-annotations`][lint.future-annotations]를 `true`로 설정하면, `from __future__ import annotations`를 추가하여 임포트를 `if TYPE_CHECKING:` 블록으로 옮길 수 있는 경우 이 임포트를 추가합니다. 두 설정이 모두 활성화되어 있으면 위에서 설명한 [`lint.flake8-type-checking.quote-annotations`][lint.flake8-type-checking.quote-annotations] 설정보다 우선합니다.

Python 3.15 이상에서는 리터럴 `__lazy_modules__` 선언으로 지연된 임포트를 포함하여 지연 임포트도 제외됩니다. 수정은 문법이 허용되고 [`lint.flake8-tidy-imports.ban-lazy`][lint.flake8-tidy-imports.ban-lazy]에서 허용하는 경우 단일 이름 임포트 문에 `lazy`를 추가하는 방식을 우선합니다. 그러면 런타임 어노테이션 검사에 이름을 계속 사용할 수 있으면서 임포트가 지연됩니다.

## 예제

```python
from __future__ import annotations

from . import local_module


def func(sized: local_module.Container) -> int:
    return len(sized)
```

다음과 같이 고칩니다.

```python
from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from . import local_module


def func(sized: local_module.Container) -> int:
    return len(sized)
```

Python 3.15 이상에서는 지연 임포트를 사용할 수도 있습니다.

```python
lazy from . import local_module


def func(sized: local_module.Container) -> int:
    return len(sized)
```

## 수정 안전성

모듈이 임포트되는 시점을 바꾸면 임포트 시점의 부수 효과를 포함한 런타임 동작에 영향을 줄 수 있으므로 이 규칙의 수정은 안전하지 않습니다.

## 옵션

- [`lint.flake8-tidy-imports.ban-lazy`][lint.flake8-tidy-imports.ban-lazy]
- [`lint.flake8-type-checking.quote-annotations`][lint.flake8-type-checking.quote-annotations]
- [`lint.flake8-type-checking.runtime-evaluated-base-classes`][lint.flake8-type-checking.runtime-evaluated-base-classes]
- [`lint.flake8-type-checking.runtime-evaluated-decorators`][lint.flake8-type-checking.runtime-evaluated-decorators]
- [`lint.flake8-type-checking.strict`][lint.flake8-type-checking.strict]
- [`lint.typing-modules`][lint.typing-modules]
- [`lint.future-annotations`][lint.future-annotations]

## 참고 자료

- [PEP 563: Runtime annotation resolution and `TYPE_CHECKING`](https://peps.python.org/pep-0563/#runtime-annotation-resolution-and-type-checking)

[lint.flake8-tidy-imports.ban-lazy]: ../settings.md#lint_flake8-tidy-imports_ban-lazy
[lint.flake8-type-checking.quote-annotations]: ../settings.md#lint_flake8-type-checking_quote-annotations
[lint.flake8-type-checking.runtime-evaluated-base-classes]: ../settings.md#lint_flake8-type-checking_runtime-evaluated-base-classes
[lint.flake8-type-checking.runtime-evaluated-decorators]: ../settings.md#lint_flake8-type-checking_runtime-evaluated-decorators
[lint.flake8-type-checking.strict]: ../settings.md#lint_flake8-type-checking_strict
[lint.future-annotations]: ../settings.md#lint_future-annotations
[lint.typing-modules]: ../settings.md#lint_typing-modules
