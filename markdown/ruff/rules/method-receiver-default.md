<!-- 원문: https://docs.astral.sh/ruff/rules/method-receiver-default/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# method-receiver-default (RUF077)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.7">0.16.7</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27method-receiver-default%27%20OR%20RUF077)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fmethod_receiver_default.rs#L55" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

메서드 정의에서 수신자 매개변수(예: `self`, `cls`)의 기본값을 검사합니다.

## 왜 나쁜가요?

수신자 매개변수(`self`, `cls` 또는 수신자로 사용되는 모든 이름)에는 기본값이 있어서는 안 됩니다. 실제로 이런 매개변수는 보통 메서드 바인딩 프로토콜에 의해 바인딩되므로, 수신자 매개변수의 기본값은 거의 확실히 실수이며 혼란스러운 동작이나 런타임 오류로 이어질 수 있습니다.

## 예제

```python
class A:
    def method(self=None): ...

    @classmethod
    def build(cls=None): ...
```

다음과 같이 고칩니다.

```python
class A:
    def method(self): ...

    @classmethod
    def build(cls): ...
```

## 수정 안전성

이 수정은 항상 안전하지 않은 것으로 표시됩니다. 기본값을 제거하면, 수신자 매개변수의 기본값에 의존하여 인스턴스가 아니라 클래스를 통해 메서드를 직접 호출하는(예: `A().method()` 대신 `A.method()`) 호출자의 동작이 바뀝니다.

## 알려진 제한 사항

거짓 양성을 피하기 위해 이 규칙은 데코레이터가 없는 메서드, 데코레이터가 없는 `__new__`, 또는 유일한 데코레이터가 `@classmethod`로 만드는 데코레이터인 메서드만 표시합니다. 다른 데코레이터(`@property`, `@x.setter`, `@typing.override`와 같은 흔한 것 포함)가 있는 메서드는, 그런 데코레이터가 보통 수신자 바인딩을 그대로 두더라도 표시하지 않습니다. 임의의 데코레이터가 바인딩을 바꿀 수 있기 때문입니다.

## 옵션

- [`lint.pep8-naming.classmethod-decorators`][lint.pep8-naming.classmethod-decorators]

[lint.pep8-naming.classmethod-decorators]: ../settings.md#lint_pep8-naming_classmethod-decorators
