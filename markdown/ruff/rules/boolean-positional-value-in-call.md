<!-- 원문: https://docs.astral.sh/ruff/rules/boolean-positional-value-in-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# boolean-positional-value-in-call (FBT003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.127">v0.0.127</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27boolean-positional-value-in-call%27%20OR%20FBT003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_boolean_trap%2Frules%2Fboolean_positional_value_in_call.rs#L45" target="_blank">소스 보기</a>
</small>

**[flake8-boolean-trap](../rules.md#flake8-boolean-trap-fbt)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 호출의 불리언 위치 인수를 검사합니다.

일부 함수는 기본적으로 허용 목록에 포함되어 있습니다. 허용되는 호출의 목록을 확장하려면 [`lint.flake8-boolean-trap.extend-allowed-calls`][lint.flake8-boolean-trap.extend-allowed-calls] 옵션을 구성하세요.

## 왜 나쁜가요?

불리언 위치 인수로 함수를 호출하면 불리언 값의 의미가 호출자와 이후 코드를 읽는 사람에게 분명하지 않으므로 혼란스럽습니다.

## 예제

```python
def func(flag: bool) -> None: ...


func(True)
```

다음과 같이 고칩니다.

```python
def func(flag: bool) -> None: ...


func(flag=True)
```

## 옵션

- [`lint.flake8-boolean-trap.extend-allowed-calls`][lint.flake8-boolean-trap.extend-allowed-calls]

## 참고 자료

- [Python 문서: 호출](https://docs.python.org/3/reference/expressions.html#calls)
- [Adam Johnson의 _“불리언 함정”을 피하는 방법_](https://adamj.eu/tech/2021/07/10/python-type-hints-how-to-avoid-the-boolean-trap/)

[lint.flake8-boolean-trap.extend-allowed-calls]: ../settings.md#lint_flake8-boolean-trap_extend-allowed-calls
