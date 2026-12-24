<!-- 원문: https://docs.astral.sh/ruff/rules/empty-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# empty-docstring (D419)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.68">v0.0.68</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27empty-docstring%27%20OR%20D419)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_empty.rs#L36" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

빈 독스트링을 검사합니다.

## 왜 나쁜가요?

빈 독스트링은 문서가 불완전함을 나타냅니다. 제거하거나 의미 있는 독스트링으로 바꿔야 합니다.

## 예제

```python
def average(values: list[float]) -> float:
    """"""
```

다음과 같이 고칩니다.

```python
def average(values: list[float]) -> float:
    """Return the mean of the given values."""
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
