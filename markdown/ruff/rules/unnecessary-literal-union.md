<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-literal-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-literal-union (PYI030)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.278">v0.0.278</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-literal-union%27%20OR%20PYI030)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funnecessary_literal_union.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

유니온에 여러 리터럴 타입이 있는지 검사합니다.

## 왜 나쁜가요?

`Literal["foo", 42]`는 `Literal["foo"] | Literal[42]`와 의미가 동일하지만 더 명확하고 간결합니다.

## 예제

```pyi
from typing import Literal

field: Literal[1] | Literal[2] | str
```

다음과 같이 고칩니다.

```pyi
from typing import Literal

field: Literal[1, 2] | str
```

## 수정 안전성

이 수정이 교체 범위 안의 주석을 삭제한다면 안전하지 않은 것으로 표시됩니다.

다음은 주석이 보존되는 곳과 보존되지 않는 곳을 보여 주는 예입니다.

```pyi
from typing import Literal

field: (
    # deleted comment
    Literal["a", "b"]  # deleted comment
    # deleted comment
    | Literal["c", "d"]  # preserved comment
)
```

## 참고 자료

- [Python 문서: `typing.Literal`](https://docs.python.org/3/library/typing.html#typing.Literal)
