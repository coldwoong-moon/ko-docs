<!-- 원문: https://docs.astral.sh/ruff/rules/docstring-in-stub/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# docstring-in-stub (PYI021)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.253">v0.0.253</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27docstring-in-stub%27%20OR%20PYI021)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Fdocstring_in_stubs.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

스텁 파일에 독스트링이 있는지 검사합니다.

## 왜 나쁜가요?

스텁 파일은 문서가 아니라 타입 힌트를 제공하기 위한 것이므로 독스트링을 생략해야 합니다.

## 예제

```pyi
def func(param: int) -> str:
    """This is a docstring."""
    ...
```

다음과 같이 고칩니다.

```pyi
def func(param: int) -> str: ...
```

## 수정 안전성

독스트링을 제거하면 유용한 문서나 맥락이 담겨 있을 수 있는 텍스트가 삭제되므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다.
