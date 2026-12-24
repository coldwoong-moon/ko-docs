<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-public-class/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-public-class (D101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.70">v0.0.70</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-public-class%27%20OR%20D101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fnot_missing.rs#L156" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

문서화되지 않은 공개 클래스 정의를 검사합니다.

## 왜 나쁜가요?

공개 클래스는 목적과 동작을 설명하는 독스트링으로 문서화해야 합니다.

일반적으로 클래스 독스트링에서는 클래스의 목적을 설명하고 공개 어트리뷰트와 메서드를 나열해야 합니다.

코드베이스가 클래스 독스트링의 표준 형식을 따르는 경우 일관성을 위해 해당 형식을 따르세요.

## 예제

```python
class Player:
    def __init__(self, name: str, points: int = 0) -> None:
        self.name: str = name
        self.points: int = points

    def add_points(self, points: int) -> None:
        self.points += points
```

다음과 같이 사용하세요(NumPy 독스트링 형식).

```python
class Player:
    """A player in the game.

    Attributes
    ----------
    name : str
        The name of the player.
    points : int
        The number of points the player has.

    Methods
    -------
    add_points(points: int) -> None
        Add points to the player's score.
    """

    def __init__(self, name: str, points: int = 0) -> None:
        self.name: str = name
        self.points: int = points

    def add_points(self, points: int) -> None:
        self.points += points
```

또는 다음과 같이 사용하세요(Google 독스트링 형식).

```python
class Player:
    """A player in the game.

    Attributes:
        name: The name of the player.
        points: The number of points the player has.
    """

    def __init__(self, name: str, points: int = 0) -> None:
        self.name: str = name
        self.points: int = points

    def add_points(self, points: int) -> None:
        self.points += points
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText 독스트링 형식](https://peps.python.org/pep-0287/)
- [NumPy 스타일 가이드](https://numpydoc.readthedocs.io/en/latest/format.html)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
