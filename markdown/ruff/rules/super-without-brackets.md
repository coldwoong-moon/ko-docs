<!-- 원문: https://docs.astral.sh/ruff/rules/super-without-brackets/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# super-without-brackets (PLW0245)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27super-without-brackets%27%20OR%20PLW0245)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fsuper_without_brackets.rs#L58" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

괄호 없이 `super`를 사용하려는 시도를 감지합니다.

## 왜 나쁜가요?

[`super()` 콜러블](https://docs.python.org/3/library/functions.html#super)은 메서드 정의 안에서 현재 클래스의 슈퍼클래스에 어트리뷰트 접근을 위임하는 프록시 객체를 만드는 데 사용할 수 있습니다. 그러나 `super()` 호출이 반환한 객체가 아니라 `super` 자체의 어트리뷰트에 접근하려고 하면 `AttributeError`가 발생합니다.

## 예제

```python
class Animal:
    @staticmethod
    def speak():
        return "This animal says something."


class Dog(Animal):
    @staticmethod
    def speak():
        original_speak = super.speak()  # ERROR: `super.speak()`
        return f"{original_speak} But as a dog, it barks!"
```

다음과 같이 고칩니다.

```python
class Animal:
    @staticmethod
    def speak():
        return "This animal says something."


class Dog(Animal):
    @staticmethod
    def speak():
        original_speak = super().speak()  # Correct: `super().speak()`
        return f"{original_speak} But as a dog, it barks!"
```

## 옵션

이 규칙은 일반 메서드, 정적 메서드, 클래스 메서드에 적용됩니다. 다음 옵션으로 Ruff가 메서드를 분류하는 방식을 사용자 지정할 수 있습니다.

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]
- [`lint.pep8-naming.staticmethod-decorators`][lint.pep8-naming.staticmethod-decorators]

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
[lint.pep8-naming.staticmethod-decorators]: ../settings.md#lint_pep8-naming_staticmethod-decorators
