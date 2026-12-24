<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-public-methods/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-public-methods (PLR0904)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.290">v0.0.290</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-public-methods%27%20OR%20PLR0904)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_public_methods.rs#L86" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

공개 메서드가 너무 많은 클래스를 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-public-methods`][lint.pylint.max-public-methods] 옵션의 구성에 따라 공개 메서드를 최대 20개까지 허용합니다.

## 왜 나쁜가요?

공개 메서드가 많은 클래스는 이해하고 유지 관리하기 어렵습니다.

대신 클래스를 별도의 클래스들로 리팩터링하는 것을 고려하세요.

## 예제

`lint.pylint.max-public-methods`가 5로 설정되어 있다고 가정합니다.

```python
class Linter:
    def __init__(self):
        pass

    def pylint(self):
        pass

    def pylint_settings(self):
        pass

    def flake8(self):
        pass

    def flake8_settings(self):
        pass

    def pydocstyle(self):
        pass

    def pydocstyle_settings(self):
        pass
```

다음과 같이 고칩니다.

```python
class Linter:
    def __init__(self):
        self.pylint = Pylint()
        self.flake8 = Flake8()
        self.pydocstyle = Pydocstyle()

    def lint(self):
        pass


class Pylint:
    def lint(self):
        pass

    def settings(self):
        pass


class Flake8:
    def lint(self):
        pass

    def settings(self):
        pass


class Pydocstyle:
    def lint(self):
        pass

    def settings(self):
        pass
```

## 옵션

- [`lint.pylint.max-public-methods`][lint.pylint.max-public-methods]

[lint.pylint.max-public-methods]: ../settings.md#lint_pylint_max-public-methods
