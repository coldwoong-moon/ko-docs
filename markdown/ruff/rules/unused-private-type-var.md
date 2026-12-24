<!-- 원문: https://docs.astral.sh/ruff/rules/unused-private-type-var/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-private-type-var (PYI018)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-private-type-var%27%20OR%20PYI018)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funused_private_type_definition.rs#L33" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

사용되지 않는 비공개 `TypeVar`, `ParamSpec`, `TypeVarTuple` 선언이 있는지 검사합니다.

## 왜 나쁜가요?

정의되었지만 사용되지 않는 비공개 `TypeVar`는 실수일 가능성이 높습니다. 혼란을 피하기 위해 사용하거나, 공개하거나, 제거해야 합니다. 타입 변수의 이름이 밑줄로 시작하면 "비공개"로 간주합니다.

## 예제

```pyi
import typing
import typing_extensions

_T = typing.TypeVar("_T")
_Ts = typing_extensions.TypeVarTuple("_Ts")
```

## 수정 안전성

다른 모듈에서 타입 변수를 임포트하는 경우 코드가 깨지므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다.
