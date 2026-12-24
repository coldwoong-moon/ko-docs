<!-- 원문: https://docs.astral.sh/ruff/rules/redeclared-assigned-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redeclared-assigned-name (PLW0128)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redeclared-assigned-name%27%20OR%20PLW0128)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fredeclared_assigned_name.rs#L37" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

같은 대입문에서 동일한 변수에 여러 번 대입하는 선언을 검사합니다.

## 왜 나쁜가요?

변수의 값은 마지막 대입으로 정해지므로 같은 대입문에서 한 변수에 여러 번 대입하는 것은 중복입니다.

## 예제

```python
a, b, a = (1, 2, 3)
print(a)  # 3
```

다음과 같이 고칩니다.

```python
# this is assuming you want to assign 3 to `a`
_, b, a = (1, 2, 3)
print(a)  # 3
```

## 옵션

이 규칙은 다음 옵션으로 지정된 더미 변수에 대한 대입을 무시합니다.

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
