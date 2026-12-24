<!-- 원문: https://docs.astral.sh/ruff/rules/self-or-cls-assignment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# self-or-cls-assignment (PLW0642)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27self-or-cls-assignment%27%20OR%20PLW0642)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fself_or_cls_assignment.rs#L54" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

인스턴스 메서드와 클래스 메서드에서 각각 `self`와 `cls`에 대입하는지 검사합니다.

이 검사는 `__new__`에도 적용됩니다. 엄밀히 말해 이 메서드는 정적 메서드이지만 그렇습니다.

## 왜 나쁜가요?

Python에서 식별자 `self`와 `cls`는 관례상 각각 인스턴스 메서드와 클래스 메서드의 첫 번째 매개변수에 사용합니다. 이러한 변수에 새 값을 대입하면 코드를 읽는 다른 사람이 혼란스러울 수 있으며, 다른 변수 이름을 사용하면 코드가 더 명확해집니다.

## 예제

```python
class Version:
    def add(self, other):
        self = self + other
        return self

    @classmethod
    def superclass(cls):
        cls = cls.__mro__[-1]
        return cls
```

다음과 같이 고칩니다.

```python
class Version:
    def add(self, other):
        new_version = self + other
        return new_version

    @classmethod
    def superclass(cls):
        supercls = cls.__mro__[-1]
        return supercls
```

## 옵션

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]
- [`lint.pep8-naming.staticmethod-decorators`][lint.pep8-naming.staticmethod-decorators]

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
[lint.pep8-naming.staticmethod-decorators]: ../settings.md#lint_pep8-naming_staticmethod-decorators
