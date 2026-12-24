<!-- 원문: https://docs.astral.sh/ruff/rules/over-indented-docstring-line/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# over-indented-docstring-line (D208)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.75">v0.0.75</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27over-indented-docstring-line%27%20OR%20D208)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Findent.rs#L169" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

지나치게 들여쓴 docstring을 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 docstring을 여는 따옴표와 같은 수준으로 들여쓰도록 권장합니다. 일관성을 위해 docstring을 지나치게 들여쓰지 마세요.

## 예제

```python
def sort_list(l: list[int]) -> list[int]:
    """Return a sorted copy of the list.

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

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 일관된 들여쓰기를 강제하므로 이 규칙은 불필요해집니다.

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[formatter]: https://docs.astral.sh/ruff/formatter/
[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
[pep 257]: https://peps.python.org/pep-0257/
