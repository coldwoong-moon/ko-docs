<!-- 원문: https://docs.astral.sh/ruff/rules/public-type-var-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# public-type-var-in-stub (PYI001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.245">v0.0.245</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27public-type-var-in-stub%27%20OR%20PYI001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fpublic_type_var_in_stub.rs#L49" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

스텁의 타입 `TypeVar`, `ParamSpec`, `TypeVarTuple`의 이름 앞에 `_`가 붙어 있는지 검사합니다.

## 왜 나쁜가요?

타입 매개변수 앞에 `_`를 붙이면 스텁 내부의 이름이 실수로 노출되는 것을 방지할 수 있습니다.

## 예제

```pyi
from typing import TypeVar

T = TypeVar("T")
```

다음과 같이 고칩니다.

```pyi
from typing import TypeVar

_T = TypeVar("_T")
```
