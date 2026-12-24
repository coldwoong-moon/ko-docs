<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-docstring-section-order/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-docstring-section-order (D420)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.3">0.15.3</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-docstring-section-order%27%20OR%20D420)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fsections.rs#L1431" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

순서가 맞지 않는 docstring 섹션을 검사합니다.

## 왜 나쁜가요?

docstring 섹션은 docstring 관례(NumPy 또는 Google)가 지정한 표준 순서를 따라야 합니다. 순서가 일관되면 docstring을 읽고 탐색하기가 더 쉽습니다.

NumPy 관례에서는 numpydoc 스타일 가이드에 따라 모든 섹션의 순서가 정해져 있습니다. Google 관례에서는 `Args`, `Returns`/`Yields`, `Raises`의 상대적 순서만 강제하며, 그 밖의 섹션에는 정해진 순서가 없습니다.

## 예제

`lint.pydocstyle.convention = "numpy"`인 경우는 다음과 같습니다.

```python
def func() -> int:
    """Summary.

    Notes
    -----
    Some notes.

    Returns
    -------
    int
    """
```

다음과 같이 고칩니다.

```python
def func() -> int:
    """Summary.

    Returns
    -------
    int

    Notes
    -----
    Some notes.
    """
```

`lint.pydocstyle.convention = "google"`인 경우는 다음과 같습니다.

```python
def func(x: int) -> int:
    """Summary.

    Returns:
        int

    Args:
        x: Description.
    """
```

다음과 같이 고칩니다.

```python
def func(x: int) -> int:
    """Summary.

    Args:
        x: Description.

    Returns:
        int
    """
```

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [NumPy docstring 표준](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드](https://google.github.io/styleguide/pyguide.html#383-functions-and-methods)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
