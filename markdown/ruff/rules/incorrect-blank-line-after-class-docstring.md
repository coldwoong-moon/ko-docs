<!-- 원문: https://docs.astral.sh/ruff/rules/incorrect-blank-line-after-class-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# incorrect-blank-line-after-class-docstring (D204)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27incorrect-blank-line-after-class-docstring%27%20OR%20D204)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fblank_before_after_class.rs#L105" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

클래스의 docstring과 빈 줄로 분리되지 않은 클래스 메서드를 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 클래스의 docstring과 메서드를 빈 줄로 분리하도록 권장합니다.

이 규칙은 모든 프로젝트에 적용되지는 않을 수 있으며, 적용 여부는 관례의 문제입니다. 기본적으로 이 규칙은 `numpy`와 `pep257` 관례를 사용할 때 활성화되고 `google` 관례를 사용할 때 비활성화됩니다.

## 예제

```python
class PhotoMetadata:
    """Metadata about a photo."""
    def __init__(self, file: Path):
        ...
```

다음과 같이 고칩니다.

```python
class PhotoMetadata:
    """Metadata about a photo."""

    def __init__(self, file: Path):
        ...
```

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[pep 257]: https://peps.python.org/pep-0257/
