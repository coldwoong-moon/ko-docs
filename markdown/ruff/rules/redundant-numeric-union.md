<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-numeric-union/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-numeric-union (PYI041)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-numeric-union%27%20OR%20PYI041)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fredundant_numeric_union.rs#L58" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

내장 숫자 타입 간의 중복된 유니온(예: `int | float`)이 포함된 매개변수 어노테이션을 검사합니다.

## 왜 나쁜가요?

[타입 지정 명세][typing specification]에는 다음과 같이 명시되어 있습니다.

> Python의 숫자 타입 `complex`, `float`, `int`는 서로의 서브타입이 아니지만, 일반적인 사용 사례를 지원하기 위해 타입 시스템에는 간단한 지름길이 있습니다. 인수가 `float` 타입으로 어노테이션된 경우 `int` 타입의 인수를 허용하고, 마찬가지로 인수가 `complex` 타입으로 어노테이션된 경우 `float` 또는 `int` 타입의 인수를 허용합니다.

따라서 `int`와 `float`를 모두 포함하는 유니온은 매개변수 어노테이션이라는 특정 컨텍스트에서 `float`만 포함하는 유니온과 동등하므로 중복입니다. 가독성과 명확성을 위해 유니온에서 중복 요소를 생략해야 합니다.

## 예제

```pyi
def foo(x: float | int | str) -> None: ...
```

다음과 같이 고칩니다.

```pyi
def foo(x: float | str) -> None: ...
```

## 수정 안전성

타입 어노테이션에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

수정이 중첩된 유니온을 하나의 최상위 유니온으로 평탄화할 수 있지만, 어노테이션의 의미는 바뀌지 않습니다.

## 참고 자료

- [Python 문서: 숫자 계층](https://docs.python.org/3/library/numbers.html#the-numeric-tower)
- [PEP 484: The numeric tower](https://peps.python.org/pep-0484/#the-numeric-tower)

[typing specification]: https://typing.python.org/en/latest/spec/special-types.html#special-cases-for-float-and-complex
