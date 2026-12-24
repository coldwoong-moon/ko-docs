<!-- 원문: https://docs.astral.sh/ruff/rules/runtime-import-in-type-checking-block/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# runtime-import-in-type-checking-block (TC004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27runtime-import-in-type-checking-block%27%20OR%20TC004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_type_checking%2Frules%2Fruntime_import_in_type_checking_block.rs#L56" target="_blank">소스 보기</a>
</small>

**[flake8-type-checking](../rules.md#flake8-type-checking-tc)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

런타임에 필요하지만 타입 검사 블록에만 정의된 임포트를 검사합니다.

## 왜 나쁜가요?

타입 검사 블록은 런타임에 실행되지 않으므로, 심벌의 정의가 타입 검사 블록에만 있으면 런타임에 사용할 수 없습니다.

[`lint.flake8-type-checking.quote-annotations`][lint.flake8-type-checking.quote-annotations]를 `true`로 설정하면, 어노테이션을 따옴표로 감싸서 해당 임포트를 타입 검사 블록에 그대로 둘 수 있는 경우 어노테이션을 따옴표로 감쌉니다.

## 예제

```python
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    import foo


def bar() -> None:
    foo.bar()  # raises NameError: name 'foo' is not defined
```

다음과 같이 고칩니다.

```python
import foo


def bar() -> None:
    foo.bar()
```

## 옵션

- [`lint.flake8-type-checking.quote-annotations`][lint.flake8-type-checking.quote-annotations]

## 참고 자료

- [PEP 563: Runtime annotation resolution and `TYPE_CHECKING`](https://peps.python.org/pep-0563/#runtime-annotation-resolution-and-type-checking)

[lint.flake8-type-checking.quote-annotations]: ../settings.md#lint_flake8-type-checking_quote-annotations
