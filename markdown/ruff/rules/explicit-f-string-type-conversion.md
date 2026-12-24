<!-- 원문: https://docs.astral.sh/ruff/rules/explicit-f-string-type-conversion/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# explicit-f-string-type-conversion (RUF010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.267">v0.0.267</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27explicit-f-string-type-conversion%27%20OR%20RUF010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fexplicit_f_string_type_conversion.rs#L48" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

f-문자열 안에서 명시적 타입 변환으로 `str()`, `repr()`, `ascii()`를 사용하는지 검사합니다.

## 왜 나쁜가요?

f-문자열은 이러한 타입을 위한 전용 변환 플래그를 지원하며, 이것이 더 간결하고 관용적입니다.

값은 자동으로 문자열로 변환되므로 f-문자열 안에서 `str()`을 호출하는 것은 많은 경우 불필요하고 완전히 제거할 수 있다는 점에 유의하세요. 주목할 만한 예외는 사용자 지정 `__format__` 메서드를 구현하는 클래스입니다.

## 예제

```python
a = "some string"
f"{repr(a)}"
```

다음과 같이 고칩니다.

```python
a = "some string"
f"{a!r}"
```

## 수정 안전성

수정을 적용할 때 삭제될 주석이 호출 표현식에 포함되어 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.
