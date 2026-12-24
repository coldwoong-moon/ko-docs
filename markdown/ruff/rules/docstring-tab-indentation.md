<!-- 원문: https://docs.astral.sh/ruff/rules/docstring-tab-indentation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# docstring-tab-indentation (D206)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.75">v0.0.75</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27docstring-tab-indentation%27%20OR%20D206)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Findent.rs#L59" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

탭으로 들여쓴 독스트링을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 들여쓰기에 탭보다 공백을 사용할 것을 권장합니다.

## 예제

```python
def sort_list(l: list[int]) -> list[int]:
    """Return a sorted copy of the list.

	Sort the list in ascending order and return a copy of the result using the bubble
	sort algorithm.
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

또한 이 규칙은 `format.indent-style="tab"`을 사용하는 경우 [포매터][formatter]와 호환되지 않습니다.

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[formatter]: https://docs.astral.sh/ruff/formatter
[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
[pep 8]: https://peps.python.org/pep-0008/#tabs-or-spaces
