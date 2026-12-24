<!-- 원문: https://docs.astral.sh/ruff/rules/over-indented-docstring-section/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# over-indented-docstring-section (D214)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.73">v0.0.73</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27over-indented-docstring-section%27%20OR%20D214)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fsections.rs#L94" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

docstring에서 지나치게 들여쓴 섹션을 검사합니다.

## 왜 나쁜가요?

이 규칙은 여러 섹션이 있는 docstring에 일관된 스타일을 강제합니다.

여러 줄 docstring은 보통 요약 줄, 빈 줄, 일련의 섹션 순서로 구성되며 각 섹션에는 섹션 헤더와 섹션 본문이 있습니다. 관례상 모든 섹션은 일관된 들여쓰기를 사용해야 합니다. 각 섹션에서 헤더는 docstring의 여는 따옴표와 들여쓰기가 같아야 하고, 본문은 한 수준 더 들여써야 합니다.

이 규칙은 `numpy`와 `google` 관례를 사용할 때 활성화되고 `pep257` 관례를 사용할 때 비활성화됩니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

        Args:
            distance: Distance traveled.
            time: Time spent traveling.

    Returns:
        Speed as distance divided by time.

    Raises:
        FasterThanLightError: If speed is greater than the speed of light.
    """
    try:
        return distance / time
    except ZeroDivisionError as exc:
        raise FasterThanLightError from exc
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

    Raises:
        FasterThanLightError: If speed is greater than the speed of light.
    """
    try:
        return distance / time
    except ZeroDivisionError as exc:
        raise FasterThanLightError from exc
```

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText 독스트링 형식](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
