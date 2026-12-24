<!-- 원문: https://docs.astral.sh/ruff/rules/missing-newline-after-last-docstring-paragraph/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-newline-after-last-docstring-paragraph (D209)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.68">v0.0.68</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-newline-after-last-docstring-paragraph%27%20OR%20D209)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fmissing_newline_after_last_docstring_paragraph.rs#L51" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

닫는 따옴표가 별도의 줄에 있지 않은 여러 줄 docstring을 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 일관성을 위해, 그리고 docstring을 파싱해야 할 수 있는 문서화 도구와의 호환성을 위해 여러 줄 docstring의 닫는 따옴표를 별도의 줄에 두도록 권장합니다.

## 예제

```python
def sort_list(l: List[int]) -> List[int]:
    """Return a sorted copy of the list.

    Sort the list in ascending order and return a copy of the result using the
    bubble sort algorithm."""
```

다음과 같이 고칩니다.

```python
def sort_list(l: List[int]) -> List[int]:
    """Return a sorted copy of the list.

    Sort the list in ascending order and return a copy of the result using the bubble
    sort algorithm.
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
