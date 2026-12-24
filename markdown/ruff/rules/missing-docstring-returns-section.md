<!-- 원문: https://docs.astral.sh/ruff/rules/missing-docstring-returns-section/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-docstring-returns-section (DOC201)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.6">0.5.6</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-docstring-returns-section%27%20OR%20DOC201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydoclint%2Frules%2Fcheck_docstring.rs#L131" target="_blank">소스 보기</a>
</small>

**[pydoclint](../rules.md#pydoclint-doc)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

docstring에 "Returns" 섹션이 없으면서 `return` 문이 있는 함수를 검사합니다.

## 왜 나쁜가요?

"Returns" 섹션이 누락된 것은 문서화가 불완전하다는 신호입니다.

이 규칙은 추상 메서드나 `None`만 반환하는 함수에는 강제되지 않습니다. 또한 "스텁 함수", 즉 본문이 `pass`, `...`, `raise NotImplementedError` 등으로만 이루어진 함수에서는 무시됩니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.
    """
    return distance / time
```

다음과 같이 고칩니다.

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.

    Returns:
        Speed as distance divided by time.
    """
    return distance / time
```

## 옵션

- [`lint.pydoclint.ignore-one-line-docstrings`][lint.pydoclint.ignore-one-line-docstrings]
- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]
- [`lint.pydocstyle.property-decorators`][lint.pydocstyle.property-decorators]

[lint.pydoclint.ignore-one-line-docstrings]: ../settings.md#lint_pydoclint_ignore-one-line-docstrings
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[lint.pydocstyle.property-decorators]: ../settings.md#lint_pydocstyle_property-decorators
