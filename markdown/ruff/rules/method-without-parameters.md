<!-- 원문: https://docs.astral.sh/ruff/rules/method-without-parameters/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# method-without-parameters (PLE0211)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.5">0.17.5</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27method-without-parameters%27%20OR%20PLE0211)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fmethod_without_parameters.rs#L47" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

매개변수가 없는 메서드를 검사합니다.

데코레이터는 메서드가 호출되는 방식을 바꿀 수 있으므로 데코레이터가 있는 메서드는 무시합니다.

## 왜 나쁜가요?

인스턴스를 통해 메서드를 호출하면 인스턴스가 암시적 위치 인수로 전달됩니다. `__init_subclass__`와 같은 일부 특수 메서드는 대신 클래스를 받습니다. 매개변수가 전혀 없는 메서드는 이 인수를 받을 수 없으므로 이런 방식으로 호출하면 `TypeError`가 발생합니다.

관례적으로 `self` 또는 `cls`라고 이름 짓는 인스턴스 또는 클래스 매개변수를 추가하세요. 함수에 둘 다 필요하지 않다면 대신 `@staticmethod`를 사용하세요.

## 예제

```python
class Example:
    def method():
        return 1
```

다음과 같이 고칩니다.

```python
class Example:
    def method(self):
        return 1
```

## 알려진 문제

클래스 안에 정의된 일반 함수는 인스턴스를 전달하지 않고 클래스를 통해 직접 호출할 수 있습니다. 첫 번째 예제에서 `Example.method()`는 작동하지만 `Example().method()`는 `TypeError`를 발생시킵니다. 이 규칙은 호출 방식과 관계없이 정의를 표시합니다. 클래스를 통한 접근만 의도한 것이라면 `@staticmethod`를 사용하거나 진단을 억제하세요.

## 참고 자료

- [Python 문서: 인스턴스 메서드](https://docs.python.org/3/reference/datamodel.html#instance-methods)
