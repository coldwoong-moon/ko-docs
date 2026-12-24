<!-- 원문: https://docs.astral.sh/ruff/rules/unconventional-docstring-quotes/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unconventional-docstring-quotes (D300)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.69">v0.0.69</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unconventional-docstring-quotes%27%20OR%20D300)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Funconventional_docstring_quotes.rs#L50" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`"""triple double quotes"""`를 사용하지 않는 독스트링을 검사합니다.

## 왜 나쁜가요?

[PEP 257](https://peps.python.org/pep-0257/#what-is-a-docstring)에서는 일관성을 보장하기 위해 독스트링에 `"""triple double quotes"""`를 사용하도록 권장합니다.

## 예제

```python
def kos_root():
    '''Return the pathname of the KOS root directory.'''

def kos_branch():
    'Return the branch name.'
```

다음과 같이 고칩니다.

```python
def kos_root():
    """Return the pathname of the KOS root directory."""

def kos_branch():
    """Return the branch name."""
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 일관된 따옴표를 강제하므로 이 규칙은 중복됩니다.

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[formatter]: https://docs.astral.sh/ruff/formatter/
[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
