<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-positional-parameters/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-positional-parameters (PLR0917)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-positional-parameters%27%20OR%20PLR0917)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Ftoo_many_positional_parameters.rs#L58" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

위치 매개변수가 너무 많은 함수 정의를 검사합니다.

기본적으로 이 규칙은 [`lint.pylint.max-positional-args`][lint.pylint.max-positional-args] 옵션의 구성에 따라 위치 매개변수를 최대 5개까지 허용합니다.

## 왜 나쁜가요?

매개변수가 많은 함수는 이해하고 유지 관리하고 호출하기 어렵습니다. 특히 위치 매개변수가 많은 함수가 그렇습니다. 인수를 위치로 제공하면 이름으로 제공하는 것보다 오류가 발생하기 쉽고 읽는 사람에게 덜 명확하기 때문입니다.

매개변수가 많은 함수를 매개변수가 더 적은 작은 함수로 리팩터링하거나, 객체를 사용하여 관련된 값을 묶거나, [키워드 전용 매개변수](https://docs.python.org/3/tutorial/controlflow.html#special-parameters)로 옮기는 것을 고려하세요.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 제외합니다. 서브클래스 메서드의 시그니처를 변경하여 메서드가 슈퍼클래스에 정의된 메서드를 호환되지 않게 재정의하면 타입 검사기가 리스코프 치환 원칙(Liskov Substitution Principle) 위반을 지적할 수 있습니다. 재정의하는 메서드를 명시적으로 `@override`로 데코레이트하면, 이 메서드가 슈퍼클래스의 메서드를 재정의하기 위한 것이고 타입 검사기가 이를 강제한다는 사실을 Ruff에 알립니다. 따라서 Ruff는 메서드의 위치 매개변수가 너무 많은지에 대한 규칙을 적용하지 않아야 함을 알 수 있습니다.

## 예제

```python
def plot(x, y, z, color, mark, add_trendline): ...


plot(1, 2, 3, "r", "*", True)
```

다음과 같이 고칩니다.

```python
def plot(x, y, z, *, color, mark, add_trendline): ...


plot(1, 2, 3, color="r", mark="*", add_trendline=True)
```

## 옵션

- [`lint.pylint.max-positional-args`][lint.pylint.max-positional-args]

[lint.pylint.max-positional-args]: ../settings.md#lint_pylint_max-positional-args
[override]: https://docs.python.org/3/library/typing.html#typing.override
