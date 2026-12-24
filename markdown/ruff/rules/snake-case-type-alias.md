<!-- 원문: https://docs.astral.sh/ruff/rules/snake-case-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# snake-case-type-alias (PYI042)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.265">v0.0.265</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27snake-case-type-alias%27%20OR%20PYI042)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Ftype_alias_naming.rs#L29" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

CamelCase 명명 규칙을 사용하지 않는 타입 별칭을 검사합니다.

## 왜 나쁜가요?

타입 별칭은 다른 변수와 구별하기 위해 CamelCase 명명 규칙을 사용하는 것이 관례입니다.

## 예제

```pyi
from typing import TypeAlias

type_alias_name: TypeAlias = int
```

다음과 같이 고칩니다.

```pyi
from typing import TypeAlias

TypeAliasName: TypeAlias = int
```
