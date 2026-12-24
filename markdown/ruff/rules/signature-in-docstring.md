<!-- 원문: https://docs.astral.sh/ruff/rules/signature-in-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# signature-in-docstring (D402)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27signature-in-docstring%27%20OR%20D402)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fno_signature.rs#L44" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

요약 줄에 함수의 시그니처를 포함하는 함수 독스트링을 검사합니다.

## 왜 나쁜가요?

[PEP 257]에서는 함수의 독스트링에 시그니처를 포함하지 않도록 권장합니다. 대신 함수의 매개변수와 반환값을 문서화하는 방법으로 타입 어노테이션을 사용하는 것을 고려하세요.

이 규칙이 모든 프로젝트에 해당하지는 않을 수 있으며, 적용 여부는 관례의 문제입니다. 기본적으로 이 규칙은 `google` 및 `pep257` 관례를 사용하면 활성화되고, `numpy` 관례를 사용하면 비활성화됩니다.

## 예제

```python
def foo(a, b):
    """foo(a: int, b: int) -> list[int]"""
```

다음과 같이 고칩니다.

```python
def foo(a: int, b: int) -> list[int]:
    """Return a list of a and b."""
```

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[pep 257]: https://peps.python.org/pep-0257/
