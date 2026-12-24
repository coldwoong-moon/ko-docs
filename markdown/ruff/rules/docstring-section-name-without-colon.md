<!-- 원문: https://docs.astral.sh/ruff/rules/docstring-section-name-without-colon/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# docstring-section-name-without-colon (D416)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.74">v0.0.74</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27docstring-section-name-without-colon%27%20OR%20D416)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fsections.rs#L1157" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

콜론으로 끝나지 않는 독스트링 섹션 헤더를 검사합니다.

## 왜 나쁜가요?

이 규칙은 여러 줄 Google 스타일 독스트링에 일관된 스타일을 강제합니다. 여러 줄 Google 스타일 독스트링이 여러 섹션으로 이루어져 있으면 각 섹션 헤더는 콜론으로 끝나야 합니다.

여러 줄 독스트링은 일반적으로 요약 줄, 빈 줄, 일련의 섹션 순으로 구성되며, 각 섹션에는 섹션 헤더와 섹션 본문이 있습니다.

이 규칙은 `google` 규약을 사용할 때 활성화되고, `pep257`과 `numpy` 규약을 사용할 때 비활성화됩니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args
        distance: Distance traveled.
        time: Time spent traveling.

    Returns
        Speed as distance divided by time.

    Raises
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
- [Google 스타일 가이드](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
