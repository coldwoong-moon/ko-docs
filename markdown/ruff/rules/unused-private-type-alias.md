<!-- 원문: https://docs.astral.sh/ruff/rules/unused-private-type-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-private-type-alias (PYI047)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-private-type-alias%27%20OR%20PYI047)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funused_private_type_definition.rs#L129" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

사용되지 않는 비공개 타입 별칭이 있는지 검사합니다.

## 왜 나쁜가요?

정의되었지만 사용되지 않는 비공개 타입 별칭은 실수일 가능성이 높습니다. 혼란을 피하기 위해 사용하거나, 공개하거나, 제거해야 합니다.

## 예제

```pyi
import typing

_UnusedTypeAlias: typing.TypeAlias = int
```

다음과 같이 고칩니다.

```pyi
import typing

_UsedTypeAlias: typing.TypeAlias = int

def func(arg: _UsedTypeAlias) -> _UsedTypeAlias: ...
```
