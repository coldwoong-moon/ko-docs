<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-public-method/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-public-method (D102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-public-method%27%20OR%20D102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_missing.rs#L248" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

문서화되지 않은 공개 메서드 정의를 검사합니다.

## 왜 나쁜가요?

공개 메서드는 목적과 동작을 설명하는 독스트링으로 문서화해야 합니다.

일반적으로 메서드 독스트링에서는 메서드의 동작, 인수, 부수 효과, 예외, 반환값 및 사용자에게 필요할 수 있는 기타 정보를 설명해야 합니다.

코드베이스가 메서드 독스트링의 표준 형식을 따르는 경우 일관성을 위해 해당 형식을 따르세요.

슈퍼클래스의 메서드는 문서화하지만 서브클래스에서 재정의하는 메서드는 문서화하지 않는 것이 일반적인 관행이므로, 이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 제외합니다.

## 예제

```python
class Cat(Animal):
    def greet(self, happy: bool = True):
        if happy:
            print("Meow!")
        else:
            raise ValueError("Tried to greet an unhappy cat.")
```

다음과 같이 사용하세요(NumPy 독스트링 형식).

```python
class Cat(Animal):
    def greet(self, happy: bool = True):
        """Print a greeting from the cat.

        Parameters
        ----------
        happy : bool, optional
            Whether the cat is happy, is True by default.

        Raises
        ------
        ValueError
            If the cat is not happy.
        """
        if happy:
            print("Meow!")
        else:
            raise ValueError("Tried to greet an unhappy cat.")
```

또는 다음과 같이 사용하세요(Google 독스트링 형식).

```python
class Cat(Animal):
    def greet(self, happy: bool = True):
        """Print a greeting from the cat.

        Args:
            happy: Whether the cat is happy, is True by default.

        Raises:
            ValueError: If the cat is not happy.
        """
        if happy:
            print("Meow!")
        else:
            raise ValueError("Tried to greet an unhappy cat.")
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText 독스트링 형식](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
[override]: https://docs.python.org/3/library/typing.html#typing.override
