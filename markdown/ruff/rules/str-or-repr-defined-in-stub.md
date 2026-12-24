<!-- 원문: https://docs.astral.sh/ruff/rules/str-or-repr-defined-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-or-repr-defined-in-stub (PYI029)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-or-repr-defined-in-stub%27%20OR%20PYI029)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fstr_or_repr_defined_in_stub.rs#L27" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁에서 중복된 `__str__` 또는 `__repr__` 정의를 검사합니다.

## 왜 나쁜가요?

스텁에서 `__str__` 또는 `__repr__`를 정의하는 것은 거의 항상 중복입니다. 시그니처가 각각의 기본 버전인 `object.__str__` 및 `object.__repr__`와 거의 항상 동일하기 때문입니다.

## 예제

```pyi
class Foo:
    def __repr__(self) -> str: ...
```
