<!-- 원문: https://docs.astral.sh/ruff/rules/bad-staticmethod-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-staticmethod-parameter (PLW0211)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-staticmethod-parameter%27%20OR%20PLW0211)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbad_staticmethod_parameter.rs#L45" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

첫 번째 매개변수로 `self`나 `cls`를 사용하는 정적 메서드를 검사합니다. 이 규칙은 암시적으로 정적인 `__new__` 메서드에도 적용됩니다.

## 왜 나쁜가요?

[PEP 8]은 인스턴스 메서드와 클래스 메서드의 첫 번째 매개변수로 각각 `self`와 `cls`를 사용할 것을 권장합니다. 정적 메서드는 첫 번째 인수로 인스턴스나 클래스 참조를 받지 않으므로, 정적 메서드의 첫 번째 매개변수 이름을 `self`나 `cls`로 지으면 오해를 일으킬 수 있습니다.

## 예제

```python
class Wolf:
    @staticmethod
    def eat(self):
        pass
```

다음과 같이 고칩니다.

```python
class Wolf:
    @staticmethod
    def eat(sheep):
        pass
```

## 옵션

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]
- [`lint.pep8-naming.staticmethod-decorators`][lint.pep8-naming.staticmethod-decorators]

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
[lint.pep8-naming.staticmethod-decorators]: ../settings.md#lint_pep8-naming_staticmethod-decorators
[pep 8]: https://peps.python.org/pep-0008/#function-and-method-arguments
