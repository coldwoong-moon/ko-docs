<!-- 원문: https://docs.astral.sh/ruff/rules/docstring-summary-without-period/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# docstring-summary-without-period (D400)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.68">v0.0.68</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27docstring-summary-without-period%27%20OR%20D400)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fdocstring_summary_without_period.rs#L53" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

첫 줄이 마침표로 끝나지 않는 독스트링을 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 독스트링의 첫 줄을 마침표로 끝나는 명령 형태로 작성할 것을 권장합니다.

이 규칙은 모든 프로젝트에 적용되지 않을 수 있으며, 적용 여부는 규약의 문제입니다. 기본적으로 이 규칙은 `numpy`와 `pep257` 규약을 사용할 때 활성화되고, `google` 규약을 사용할 때 비활성화됩니다.

## 예제

```python
def average(values: list[float]) -> float:
    """Return the mean of the given values"""
```

다음과 같이 고칩니다.

```python
def average(values: list[float]) -> float:
    """Return the mean of the given values."""
```

## 수정 안전성

이 수정은 독스트링의 의도된 서식을 바꾸거나, 독스트링을 파싱하면서 특정 서식에 의존하는 도구에 영향을 줄 수 있으므로 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[pep 257]: https://peps.python.org/pep-0257/
