<!-- 원문: https://docs.astral.sh/ruff/rules/numeric-literal-too-long-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# numeric-literal-too-long-in-stub (PYI054)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27numeric-literal-too-long-in-stub%27%20OR%20PYI054)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fnumeric_literal_too_long_in_stub.rs#L33" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁에서 문자열 표현이 10자보다 긴 숫자 리터럴을 검사합니다.

## 왜 나쁜가요?

함수에 리터럴 표현이 10자보다 긴 기본값이 있다면, 그 값은 구현 세부 사항이거나 실행 중인 시스템에 따라 달라지는 상수일 가능성이 높습니다.

이런 기본값은 일반적으로 스텁에서 생략해야 합니다. 대신 줄임표(`...`)를 사용하세요.

## 예제

```pyi
def foo(arg: int = 693568516352839939918568862861217771399698285293568) -> None: ...
```

다음과 같이 고칩니다.

```pyi
def foo(arg: int = ...) -> None: ...
```
