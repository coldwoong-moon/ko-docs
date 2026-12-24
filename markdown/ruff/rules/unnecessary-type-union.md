<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-type-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-type-union (PYI055)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.283">v0.0.283</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-type-union%27%20OR%20PYI055)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Funnecessary_type_union.rs#L35" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

유니온에 여러 `type`이 있는지 검사합니다.

## 왜 나쁜가요?

타입 어노테이션에서 `type[T | S]`는 `type[T] | type[S]`와 의미가 동일하지만 더 깔끔하고 간결합니다.

## 예제

```pyi
field: type[int] | type[float] | str
```

다음과 같이 고칩니다.

```pyi
field: type[int | float] | str
```

## 수정 안전성

타입 어노테이션에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

수정이 중첩된 유니온을 하나의 최상위 유니온으로 평탄화할 수 있지만, 어노테이션의 의미는 바뀌지 않습니다.
