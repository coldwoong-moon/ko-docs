<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-public-init/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-public-init (D107)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-public-init%27%20OR%20D107)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_missing.rs#L554" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

독스트링이 없는 공개 `__init__` 메서드 정의를 검사합니다.

## 왜 나쁜가요?

공개 `__init__` 메서드는 객체를 초기화하는 데 사용합니다. `__init__` 메서드는 메서드의 동작, 인수, 부수 효과, 예외 및 사용자에게 필요할 수 있는 기타 정보를 설명하는 독스트링으로 문서화해야 합니다.

코드베이스가 `__init__` 메서드 독스트링의 표준 형식을 따르는 경우 일관성을 위해 해당 형식을 따르세요.

## 예제

```python
class City:
    def __init__(self, name: str, population: int) -> None:
        self.name: str = name
        self.population: int = population
```

다음과 같이 고칩니다.

```python
class City:
    def __init__(self, name: str, population: int) -> None:
        """Initialize a city with a name and population."""
        self.name: str = name
        self.population: int = population
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText Docstring Format](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google 스타일 Python 독스트링](https://google.github.io/styleguide/pyguide.html#s3.8-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
