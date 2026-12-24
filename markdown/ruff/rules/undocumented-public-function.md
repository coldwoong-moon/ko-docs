<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-public-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-public-function (D103)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-public-function%27%20OR%20D103)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_missing.rs#L339" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

문서화되지 않은 공개 함수 정의를 검사합니다.

## 왜 나쁜가요?

공개 함수는 목적과 동작을 설명하는 독스트링으로 문서화해야 합니다.

일반적으로 함수 독스트링에서는 함수의 동작, 인수, 부수 효과, 예외, 반환값 및 사용자에게 필요할 수 있는 기타 정보를 설명해야 합니다.

코드베이스가 함수 독스트링의 표준 형식을 따르는 경우 일관성을 위해 해당 형식을 따르세요.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    try:
        return distance / time
    except ZeroDivisionError as exc:
        raise FasterThanLightError from exc
```

다음과 같이 사용하세요(NumPy 독스트링 형식 사용).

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

또는 Google 독스트링 형식을 사용하면 다음과 같습니다.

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

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText Docstring Format](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google 스타일 Python 독스트링](https://google.github.io/styleguide/pyguide.html#s3.8-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
