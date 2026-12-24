<!-- 원문: https://docs.astral.sh/ruff/rules/string-or-bytes-too-long-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# string-or-bytes-too-long-in-stub (PYI053)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27string-or-bytes-too-long-in-stub%27%20OR%20PYI053)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fstring_or_bytes_too_long_in_stub.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁(`.pyi`) 파일에서 50자보다 긴 문자열 및 바이트 리터럴을 사용하는지 검사합니다.

## 왜 나쁜가요?

함수나 변수의 기본값에서 문자열 또는 바이트 표현이 50자보다 길면, 이는 구현 세부 사항이거나 실행 중인 시스템에 따라 달라지는 상수일 가능성이 높습니다.

IDE에서는 기본값이 유용할 수 있지만, 스텁 파일의 주된 소비자인 타입 검사기는 기본값을 무시합니다. 스텁을 단순하게 만들려면 매우 긴 상수를 줄임표(`...`)로 바꾸세요.

이 규칙은 `__all__`의 긴 항목에는 적용되지 않습니다. 이러한 항목은 스텁 작성자가 제어할 수 없는 것으로 가정합니다.

## 예제

```pyi
def foo(arg: str = "51 character stringgggggggggggggggggggggggggggggggg") -> None: ...
```

다음과 같이 고칩니다.

```pyi
def foo(arg: str = ...) -> None: ...
```
