<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-blank-line-after-docstring-summary/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-blank-line-after-docstring-summary (D205)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.68">v0.0.68</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-blank-line-after-docstring-summary%27%20OR%20D205)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fincorrect_blank_line_after_docstring_summary.rs#L48" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

docstring 설명과 빈 줄 하나로 분리되지 않은 docstring 요약 줄을 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 여러 줄 docstring을 "한 줄 docstring과 같은 요약 줄, 빈 줄, 더 자세한 설명" 순서로 구성하도록 권장합니다.

## 예제

```python
def sort_list(l: list[int]) -> list[int]:
    """Return a sorted copy of the list.
    Sort the list in ascending order and return a copy of the
    result using the bubble sort algorithm.
    """
```

다음과 같이 고칩니다.

```python
def sort_list(l: list[int]) -> list[int]:
    """Return a sorted copy of the list.

    Sort the list in ascending order and return a copy of the
    result using the bubble sort algorithm.
    """
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
[pep 257]: https://peps.python.org/pep-0257/
