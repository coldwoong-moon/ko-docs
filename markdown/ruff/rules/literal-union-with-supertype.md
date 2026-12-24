<!-- 원문: https://docs.astral.sh/ruff/rules/literal-union-with-supertype/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# literal-union-with-supertype (PYI051)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.283">v0.0.283</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27literal-union-with-supertype%27%20OR%20PYI051)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fliteral_union_with_supertype.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

`Literal`과 그 `Literal`의 내장 슈퍼타입 사이의 중복된 유니온을 검사합니다.

## 왜 나쁜가요?

슈퍼타입은 `Literal` 타입보다 엄격하게 더 일반적이므로, `Literal` 타입을 그 내장 슈퍼타입과 함께 유니온에 사용하는 것은 중복입니다. 예를 들어 `str`과 `int`는 각각 `"A"`와 `1`의 슈퍼타입이므로, `Literal["A"] | str`은 `str`과 동등하고 `Literal[1] | int`는 `int`와 동등합니다.

## 예제

```pyi
from typing import Literal

x: Literal["A", b"B"] | str
```

다음과 같이 고칩니다.

```pyi
from typing import Literal

x: Literal[b"B"] | str
```

## 알려진 문제

이 규칙은 주관이 담긴 규칙이며, 편집기 제안, 생성된 문서 또는 타입 검사가 아닌 다른 목적으로 리터럴 멤버를 유지하는 프로젝트에는 적합하지 않을 수 있습니다. 그런 경우에는 해당 어노테이션에 대해 이 규칙을 비활성화하는 것이 타당할 수 있습니다.
