<!-- 원문: https://docs.astral.sh/ruff/rules/missing-blank-line-after-last-docstring-section/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-blank-line-after-last-docstring-section (D413)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.71">v0.0.71</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-blank-line-after-last-docstring-section%27%20OR%20D413)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fsections.rs#L985" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

여러 줄 docstring의 마지막 섹션 뒤에 빈 줄이 누락되었는지 검사합니다.

## 왜 나쁜가요?

이 규칙은 여러 줄 독스트링에 일관된 스타일을 강제합니다.

여러 줄 독스트링은 일반적으로 요약 줄, 빈 줄, 일련의 섹션 순으로 구성되며, 각 섹션에는 섹션 헤더와 섹션 본문이 있습니다.

이 규칙은 모든 프로젝트에 적용되지는 않을 수 있으며, 적용 여부는 관례의 문제입니다. 기본적으로 이 규칙은 `google`, `numpy`, `pep257` 관례를 사용할 때 비활성화됩니다.

## 예제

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
