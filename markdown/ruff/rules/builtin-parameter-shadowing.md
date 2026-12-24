<!-- 원문: https://docs.astral.sh/ruff/rules/builtin-parameter-shadowing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# builtin-parameter-shadowing (A002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.48">v0.0.48</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27builtin-parameter-shadowing%27%20OR%20A002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_builtins%2Frules%2Fbuiltin_parameter_shadowing.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-builtins](../rules.md#flake8-builtins-a)** 린터에서 가져온 규칙입니다.

## 하는 일

내장 이름과 같은 이름을 사용하는 함수 매개변수를 검사합니다.

## 왜 나쁜가요?

매개변수 이름에 내장 이름을 재사용하면 코드를 읽고 유지 관리하기가 더 어려워지고, 읽는 사람이 매개변수를 내장 이름으로 또는 그 반대로 착각할 수 있어 알아차리기 어려운 오류가 발생할 수 있습니다.

[`@override`][override]나 [`@overload`][overload]로 데코레이트된 함수 정의는 기본적으로 이 규칙에서 제외됩니다. [`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist] 구성 옵션을 통해 내장 이름을 이 규칙의 예외로 표시할 수 있습니다.

## 예제

```python
def remove_duplicates(list, list2):
    result = set()
    for value in list:
        result.add(value)
    for value in list2:
        result.add(value)
    return list(result)  # TypeError: 'list' object is not callable
```

다음과 같이 고칩니다.

```python
def remove_duplicates(list1, list2):
    result = set()
    for value in list1:
        result.add(value)
    for value in list2:
        result.add(value)
    return list(result)
```

## 옵션

- [`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist]

## 참고 자료

- [_내장 함수 이름을 어트리뷰트나 메서드 식별자로 사용하는 것은 나쁜 관행인가요?_](https://stackoverflow.com/questions/9109333/is-it-bad-practice-to-use-a-built-in-function-name-as-an-attribute-or-method-ide)
- [_Python에서 변수 이름을 `id`로 짓는 것이 왜 나쁜 생각인가요?_](https://stackoverflow.com/questions/77552/id-is-a-bad-variable-name-in-python)

[lint.flake8-builtins.ignorelist]: ../settings.md#lint_flake8-builtins_ignorelist
[overload]: https://docs.python.org/3/library/typing.html#typing.overload
[override]: https://docs.python.org/3/library/typing.html#typing.override
