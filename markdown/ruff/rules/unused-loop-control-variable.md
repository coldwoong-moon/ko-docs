<!-- 원문: https://docs.astral.sh/ruff/rules/unused-loop-control-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-loop-control-variable (B007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.84">v0.0.84</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-loop-control-variable%27%20OR%20B007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Funused_loop_control_variable.rs#L42" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

루프(예: `for` 및 `while` 문)에서 사용되지 않는 변수를 검사합니다.

## 왜 나쁜가요?

루프 문에서 변수를 정의하고 사용하지 않으면 읽는 사람이 혼란스러울 수 있습니다.

변수를 의도적으로 사용하지 않는 경우(예: 튜플이나 다른 객체의 구조 분해를 쉽게 하기 위해) 밑줄을 접두사로 붙여 의도를 나타내세요. 그렇지 않으면 변수를 완전히 제거하세요.

## 예제

```python
for i, j in foo:
    bar(i)
```

다음과 같이 고칩니다.

```python
for i, _j in foo:
    bar(i)
```

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

## 참고 자료

- [PEP 8: Naming Conventions](https://peps.python.org/pep-0008/#naming-conventions)

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
