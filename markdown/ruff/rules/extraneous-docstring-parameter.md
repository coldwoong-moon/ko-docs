<!-- 원문: https://docs.astral.sh/ruff/rules/extraneous-docstring-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# extraneous-docstring-parameter (DOC102)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.14.1">0.14.1</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27extraneous-docstring-parameter%27%20OR%20DOC102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydoclint%2Frules%2Fcheck_docstring.rs#L70" target="_blank">소스 보기</a>
</small>

**[pydoclint](../rules.md#pydoclint-doc)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

함수 시그니처에 없는 매개변수가 포함된 함수 독스트링을 검사합니다.

## 왜 나쁜가요?

독스트링이 함수 시그니처에 없는 매개변수를 문서화하면 사용자에게 오해를 일으킬 수 있으며, 문서화나 리팩터링이 불완전하다는 신호일 수 있습니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.
        acceleration: Rate of change of speed.

    Returns:
        Speed as distance divided by time.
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

[lint.pydoclint.ignore-one-line-docstrings]: ../settings.md#lint_pydoclint_ignore-one-line-docstrings
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
