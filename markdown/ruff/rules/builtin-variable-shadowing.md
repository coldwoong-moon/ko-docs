<!-- 원문: https://docs.astral.sh/ruff/rules/builtin-variable-shadowing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# builtin-variable-shadowing (A001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.48">v0.0.48</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27builtin-variable-shadowing%27%20OR%20A001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_builtins%2Frules%2Fbuiltin_variable_shadowing.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-builtins](../rules.md#flake8-builtins-a)** 린터에서 가져온 규칙입니다.

## 하는 일

내장 이름과 같은 이름을 사용하는 변수(및 함수) 할당을 검사합니다.

## 왜 나쁜가요?

변수 이름에 내장 이름을 재사용하면 코드를 읽고 유지 관리하기가 더 어려워지고, 읽는 사람이 변수를 내장 이름으로 또는 그 반대로 착각할 수 있어 알아차리기 어려운 오류가 발생할 수 있습니다.

[`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist] 구성 옵션을 통해 내장 이름을 이 규칙의 예외로 표시할 수 있습니다.

## 예제

```python
def find_max(list_of_lists):
    max = 0
    for flat_list in list_of_lists:
        for value in flat_list:
            max = max(max, value)  # TypeError: 'int' object is not callable
    return max
```

다음과 같이 고칩니다.

```python
def find_max(list_of_lists):
    result = 0
    for flat_list in list_of_lists:
        for value in flat_list:
            result = max(result, value)
    return result
```

## 옵션

- [`lint.flake8-builtins.ignorelist`][lint.flake8-builtins.ignorelist]

## 참고 자료

- [_Python에서 변수 이름을 `id`로 짓는 것이 왜 나쁜 생각인가요?_](https://stackoverflow.com/questions/77552/id-is-a-bad-variable-name-in-python)

[lint.flake8-builtins.ignorelist]: ../settings.md#lint_flake8-builtins_ignorelist
