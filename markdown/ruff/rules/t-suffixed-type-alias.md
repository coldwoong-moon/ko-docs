<!-- 원문: https://docs.astral.sh/ruff/rules/t-suffixed-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# t-suffixed-type-alias (PYI043)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.265">v0.0.265</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27t-suffixed-type-alias%27%20OR%20PYI043)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Ftype_alias_naming.rs#L69" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

'T' 접미사가 붙은 비공개 타입 별칭 정의를 검사합니다.

## 왜 나쁜가요?

'T' 접미사는 타입 변수에 사용하는 것이 관례이며, 이러한 접미사를 사용하면 해당 객체가 `TypeVar`임을 암시합니다.

`TypeVar`가 아닌 것에 'T' 접미사를 붙이면 오해를 일으킬 수 있으므로 피해야 합니다.

## 예제

```pyi
from typing import TypeAlias

_MyTypeT: TypeAlias = int
```

다음과 같이 고칩니다.

```pyi
from typing import TypeAlias

_MyType: TypeAlias = int
```

## 참고 자료

- [PEP 484: Type Aliases](https://peps.python.org/pep-0484/#type-aliases)
