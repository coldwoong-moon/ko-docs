<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-final-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-final-literal (PYI064)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-final-literal%27%20OR%20PYI064)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fredundant_final_literal.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

중복된 `Final[Literal[...]]` 어노테이션을 검사합니다.

## 왜 나쁜가요?

타입 검사기는 `Final`로 어노테이션된 모든 상수 변수가 암시적으로 `Literal` 타입을 가진다고 이해합니다. 따라서 `Final[Literal[...]]` 어노테이션은 대개 단독 `Final` 어노테이션으로 바꿀 수 있으며, 타입 검사기에는 같은 의미이면서 더 간결하고 읽기 쉽습니다.

## 예제

```pyi
from typing import Final, Literal

x: Final[Literal[42]]
y: Final[Literal[42]] = 42
```

다음과 같이 고칩니다.

```pyi
from typing import Final, Literal

x: Final = 42
y: Final = 42
```
