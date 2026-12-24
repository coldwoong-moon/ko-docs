<!-- 원문: https://docs.astral.sh/ruff/rules/class-method-receiver-not-named-cls/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# class-method-receiver-not-named-cls (N804)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.77">v0.0.77</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27class-method-receiver-not-named-cls%27%20OR%20N804)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fmethod_receiver_name.rs#L133" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

첫 번째 인수에 `cls` 이외의 이름을 사용하는 클래스 메서드를 검사합니다.

`__new__` 메서드는 이 검사에서 제외되며, 해당 위반은 [`bad-staticmethod-parameter`][plw0211]가 잡아냅니다.

## 왜 나쁜가요?

[PEP 8]은 모든 클래스 메서드의 첫 번째 인수로 `cls`를 사용할 것을 권장합니다.

> 클래스 메서드의 첫 번째 인수에는 항상 `cls`를 사용하세요.
>
> 함수 인수의 이름이 예약된 키워드와 충돌하면 약어나 변형된 철자를 사용하기보다 끝에 밑줄 하나를 붙이는 것이
> 일반적으로 더 좋습니다. 따라서 `class_`가 `clss`보다 낫습니다. (동의어를 사용하여 이러한 충돌을 피하는 것이
> 더 나을 수도 있습니다.)

[`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names] 또는 [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names] 구성 옵션을 사용하여 이름을 이 규칙에서 제외할 수 있습니다. 예를 들어 클래스 메서드의 첫 번째 인수로 `klass`를 사용하도록 허용하려면 [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names] 옵션을 `["klass"]`로 설정하세요.

## 예제

```python
class Example:
    @classmethod
    def function(self, data): ...
```

다음과 같이 고칩니다.

```python
class Example:
    @classmethod
    def function(cls, data): ...
```

## 수정 안전성

메서드 매개변수의 이름을 바꾸면 프로그램의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]
- [`lint.pep8-naming.staticmethod-decorators`][lint.pep8-naming.staticmethod-decorators]
- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[lint.pep8-naming.staticmethod-decorators]: ../settings.md#lint_pep8-naming_staticmethod-decorators
[pep 8]: https://peps.python.org/pep-0008/#function-and-method-arguments
[plw0211]: https://docs.astral.sh/ruff/rules/bad-staticmethod-parameter/
