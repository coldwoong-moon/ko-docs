<!-- 원문: https://docs.astral.sh/ruff/rules/multiline-docstring-summary-on-separate-line/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiline-docstring-summary-on-separate-line (D212)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.69">v0.0.69</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiline-docstring-summary-on-separate-line%27%20OR%20D212)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fmultiline_docstring_summary_start.rs#L64" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

docstring의 첫 번째 물리적 줄에 있지 않은 docstring 요약 줄을 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 여러 줄 docstring을 "한 줄 docstring과 같은 요약 줄, 빈 줄, 더 자세한 설명" 순서로 구성하도록 권장합니다.

요약 줄은 docstring의 첫 번째 물리적 줄, 즉 여는 따옴표 바로 뒤에 있어야 합니다.

이 규칙은 모든 프로젝트에 적용되지 않을 수 있으며, 적용 여부는 규약의 문제입니다. 기본적으로 이 규칙은 `google` 규약을 사용할 때 활성화되고, `numpy`와 `pep257` 규약을 사용할 때 비활성화됩니다.

대안은 [D213]을 참고하세요.

## 예제

```python
def sort_list(l: list[int]) -> list[int]:
    """
    Return a sorted copy of the list.

    Sort the list in ascending order and return a copy of the result using the
    bubble sort algorithm.
    """
```

다음과 같이 고칩니다.

```python
def sort_list(l: list[int]) -> list[int]:
    """Return a sorted copy of the list.

    Sort the list in ascending order and return a copy of the result using the bubble
    sort algorithm.
    """
```

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[d213]: https://docs.astral.sh/ruff/rules/multiline-docstring-summary-on-first-line
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[pep 257]: https://peps.python.org/pep-0257
