<!-- 원문: https://docs.astral.sh/ruff/rules/unused-class-method-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-class-method-parameter (ARG003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.168">v0.0.168</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-class-method-parameter%27%20OR%20ARG003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_unused_arguments%2Frules%2Funused_parameters.rs#L147" target="_blank">소스 보기</a>
</small>

**[flake8-unused-arguments](../rules.md#flake8-unused-arguments-arg)** 린터에서 가져온 규칙입니다.

## 하는 일

클래스 메서드 정의에 사용되지 않는 매개변수가 있는지 검사합니다.

## 왜 나쁜가요?

정의되었지만 사용되지 않는 매개변수는 실수일 가능성이 높으며 혼란을 피하기 위해 제거해야 합니다.

의도적으로 정의만 하고 사용하지 않는 변수에는 밑줄이나 [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx] 패턴을 따르는 다른 값을 접두사로 붙여야 합니다.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 제외합니다. 서브클래스 메서드에서 매개변수를 제거하거나 매개변수의 이름을 바꿔 메서드가 슈퍼클래스에 정의된 메서드를 호환되지 않게 재정의하면 타입 검사기가 리스코프 치환 원칙(Liskov Substitution Principle) 위반을 지적할 수 있습니다. 재정의하는 메서드를 명시적으로 `@override`로 데코레이트하면, 이 메서드가 슈퍼클래스의 메서드를 재정의하기 위한 것이고 타입 검사기가 이를 강제한다는 사실을 Ruff에 알립니다. 따라서 Ruff는 이러한 메서드에 사용되지 않는 매개변수에 대한 규칙을 적용하지 않아야 함을 알 수 있습니다.

## 예제

```python
class Class:
    @classmethod
    def foo(cls, arg1, arg2):
        print(arg1)
```

다음과 같이 고칩니다.

```python
class Class:
    @classmethod
    def foo(cls, arg1):
        print(arg1)
```

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
[override]: https://docs.python.org/3/library/typing.html#typing.override
