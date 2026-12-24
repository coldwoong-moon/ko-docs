<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-public-nested-class/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-public-nested-class (D106)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-public-nested-class%27%20OR%20D106)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_missing.rs#L505" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

중첩 클래스에 대해 문서화되지 않은 공개 클래스 정의를 검사합니다.

## 왜 나쁜가요?

공개 클래스는 목적과 동작을 설명하는 독스트링으로 문서화해야 합니다.

중첩 클래스는 자신을 둘러싼 클래스의 독스트링을 상속하지 않으므로 자체 독스트링이 있어야 합니다.

코드베이스가 클래스 독스트링의 표준 형식을 따르는 경우 일관성을 위해 해당 형식을 따르세요.

## 예제

```python
class Foo:
    """Class Foo."""

    class Bar: ...


bar = Foo.Bar()
bar.__doc__  # None
```

다음과 같이 고칩니다.

```python
class Foo:
    """Class Foo."""

    class Bar:
        """Class Bar."""


bar = Foo.Bar()
bar.__doc__  # "Class Bar."
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText Docstring Format](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google 스타일 Python 독스트링](https://google.github.io/styleguide/pyguide.html#s3.8-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
