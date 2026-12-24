<!-- 원문: https://docs.astral.sh/ruff/rules/docstring-starts-with-lowercase-letter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# docstring-starts-with-lowercase-letter (D403)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.69">v0.0.69</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27docstring-starts-with-lowercase-letter%27%20OR%20D403)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fdocstring_starts_with_lowercase_letter.rs#L37" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

대문자로 시작하지 않는 독스트링을 검사합니다.

## 왜 나쁜가요?

문법적 정확성과 일관성을 위해 독스트링에서 공백이 아닌 첫 번째 문자는 대문자여야 합니다.

## 예제

```python
def average(values: list[float]) -> float:
    """return the mean of the given values."""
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
