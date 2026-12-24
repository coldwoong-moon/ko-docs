<!-- 원문: https://docs.astral.sh/ruff/rules/unused-self/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-self (PLR6301)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.286">v0.0.286</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-self%27%20OR%20PLR6301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Funused_self.rs#L61" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

메서드 정의에 사용되지 않는 `self` 매개변수가 있는지 검사합니다.

## 왜 나쁜가요?

사용되지 않는 `self` 매개변수는 대개 메서드를 함수, 클래스 메서드, 정적 메서드로 바꿀 수 있다는 신호입니다.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 제외합니다. 인스턴스 메서드를 정적 메서드나 클래스 메서드로 변환하여 메서드가 슈퍼클래스에 정의된 메서드를 호환되지 않게 재정의하면 타입 검사기가 리스코프 치환 원칙(Liskov Substitution Principle) 위반을 지적할 수 있습니다. 재정의하는 메서드를 명시적으로 `@override`로 데코레이트하면, 이 메서드가 슈퍼클래스의 메서드를 재정의하기 위한 것이고 타입 검사기가 이를 강제한다는 사실을 Ruff에 알립니다. 따라서 Ruff는 이러한 메서드에 사용되지 않는 `self` 매개변수에 대한 규칙을 적용하지 않아야 함을 알 수 있습니다.

## 예제

```python
class Person:
    def greeting(self):
        print("Greetings friend!")
```

다음과 같이 고칩니다.

```python
def greeting():
    print("Greetings friend!")
```

또는

```python
class Person:
    @staticmethod
    def greeting():
        print("Greetings friend!")
```

## 옵션

이 규칙은 이미 정적 메서드나 클래스 메서드로 표시된 메서드에서는 발동하지 않습니다.

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]
- [`lint.pep8-naming.staticmethod-decorators`][lint.pep8-naming.staticmethod-decorators]

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
[lint.pep8-naming.staticmethod-decorators]: ../settings.md#lint_pep8-naming_staticmethod-decorators
[override]: https://docs.python.org/3/library/typing.html#typing.override
