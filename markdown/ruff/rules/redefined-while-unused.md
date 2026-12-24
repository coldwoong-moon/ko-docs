<!-- 원문: https://docs.astral.sh/ruff/rules/redefined-while-unused/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redefined-while-unused (F811)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.171">v0.0.171</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redefined-while-unused%27%20OR%20F811)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fredefined_while_unused.rs#L73" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용되지 않은 변수를 재정의하는(또는 "가리는") 변수 정의를 검사합니다.

## 왜 나쁜가요?

사용되지 않은 이름의 재정의는 불필요하며 실수를 나타내는 경우가 많습니다.

## 예제

```python
import foo
import bar
import foo  # Redefinition of unused `foo` from line 1
```

다음과 같이 고칩니다.

```python
import foo
import bar
```

## 미리 보기

[미리 보기][preview]를 활성화하면 이 규칙은 어노테이션이 있는 변수의 재선언도 지적합니다. 예를 들어 `bar: int = 1` 다음에 `bar: int = 2`가 오면 사용되지 않은 변수의 재정의로 지적하지만, `bar = 1` 다음에 `bar = 2`가 오는 것 같은 일반 재대입은 계속 지적하지 않습니다.

미리 보기에서 이 규칙은 `typing.TYPE_CHECKING` 블록 안의 재정의도 지적합니다.

```python
import typing
from collections.abc import Sequence

if typing.TYPE_CHECKING:
    # Redefinition of unused `Sequence` from line 2
    from collections.abc import Sequence
```

다음과 같이 고칩니다.

```python
from collections.abc import Sequence
```

## 옵션

이 규칙은 다음 옵션으로 결정되는 더미 변수를 무시합니다.

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
[preview]: https://docs.astral.sh/ruff/preview/
