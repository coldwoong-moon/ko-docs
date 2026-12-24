<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-docstring-section-underline-length/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-docstring-section-underline-length (D409)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.71">v0.0.71</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-docstring-section-underline-length%27%20OR%20D409)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fsections.rs#L697" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

docstring에서 해당 섹션 헤더의 길이와 일치하지 않는 섹션 밑줄을 검사합니다.

## 왜 나쁜가요?

이 규칙은 여러 줄 numpy 스타일 독스트링에 일관된 스타일을 강제하며, reStructuredText를 사용하는 독스트링에서 잘못된 구문을 방지하는 데 도움이 됩니다.

여러 줄 numpy 스타일 docstring은 보통 요약 줄, 빈 줄, 일련의 섹션 순서로 구성됩니다. 각 섹션에는 섹션 헤더와 섹션 본문이 있으며, 헤더 다음 줄에는 일련의 밑줄 문자가 있어야 합니다. 밑줄의 길이는 섹션 헤더의 길이와 정확히 일치해야 합니다.

이 규칙은 섹션이 있는 여러 줄 numpy 스타일 독스트링에 일관된 스타일을 강제합니다. 독스트링에 reStructuredText를 사용하는 경우, 이 규칙은 Sphinx 같은 도구로 독스트링에서 문서를 생성하려고 할 때 오류를 일으킬 수 있는 잘못된 reStructuredText 구문을 방지하는 데에도 도움이 됩니다.

이 규칙은 `numpy` 규약을 사용할 때 활성화되고, `google` 또는 `pep257` 규약을 사용할 때 비활성화됩니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Parameters
    ---
    distance : float
        Distance traveled.
    time : float
        Time spent traveling.

    Returns
    ---
    float
        Speed as distance divided by time.

    Raises
    ---
    FasterThanLightError
        If speed is greater than the speed of light.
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

    Parameters
    ----------
    distance : float
        Distance traveled.
    time : float
        Time spent traveling.

    Returns
    -------
    float
        Speed as distance divided by time.

    Raises
    ------
    FasterThanLightError
        If speed is greater than the speed of light.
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

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
