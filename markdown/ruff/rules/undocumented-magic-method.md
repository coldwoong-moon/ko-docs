<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-magic-method/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-magic-method (D105)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-magic-method%27%20OR%20D105)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_missing.rs#L445" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

문서화되지 않은 매직 메서드 정의를 검사합니다.

## 왜 나쁜가요?

매직 메서드(이름이 이중 밑줄로 시작하고 끝나는 메서드)는 연산자 오버로딩과 기타 특수 동작을 구현하는 데 사용합니다. 이러한 메서드는 동작을 설명하는 독스트링으로 문서화해야 합니다.

일반적으로 매직 메서드 독스트링에서는 메서드의 동작, 인수, 부수 효과, 예외, 반환값 및 사용자에게 필요할 수 있는 기타 정보를 설명해야 합니다.

코드베이스가 메서드 독스트링의 표준 형식을 따르는 경우 일관성을 위해 해당 형식을 따르세요.

## 예제

```python
class Cat(Animal):
    def __str__(self) -> str:
        return f"Cat: {self.name}"


cat = Cat("Dusty")
print(cat)  # "Cat: Dusty"
```

다음과 같이 고칩니다.

```python
class Cat(Animal):
    def __str__(self) -> str:
        """Return a string representation of the cat."""
        return f"Cat: {self.name}"


cat = Cat("Dusty")
print(cat)  # "Cat: Dusty"
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText Docstring Format](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google 스타일 Python 독스트링](https://google.github.io/styleguide/pyguide.html#s3.8-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
