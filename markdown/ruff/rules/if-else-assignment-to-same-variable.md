<!-- 원문: https://docs.astral.sh/ruff/rules/if-else-assignment-to-same-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-else-assignment-to-same-variable (SIM108)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.213">v0.0.213</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-else-assignment-to-same-variable%27%20OR%20SIM108)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fif_else_assignment_to_same_variable.rs#L69" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

삼항 연산자나 이항 연산자로 바꿀 수 있는 `if`-`else` 블록을 검사합니다.

제안된 대체 코드가 [pycodestyle.max-line-length]에 구성된 최대 줄 길이를 초과하면 이 린트는 억제됩니다.

## 왜 나쁜가요?

두 분기 모두에서 변수에 값을 할당하는 `if`-`else` 블록은 삼항 연산자나 이항 연산자를 사용하여 더 간결하게 표현할 수 있습니다.

## 예제

```python
if foo:
    bar = x
else:
    bar = y
```

다음과 같이 고칩니다.

```python
bar = x if foo else y
```

또는:

```python
if cond:
    z = cond
else:
    z = other_cond
```

다음과 같이 고칩니다.

```python
z = cond or other_cond
```

## 알려진 문제

이 규칙은 주관이 담긴 스타일 규칙이므로 모든 사람의 취향에 맞지는 않을 수 있으며, 복잡한 `if` 조건을 사용하는 코드에서는 특히 그렇습니다. 또한 삼항 연산자를 사용하면 줄 단위 프로파일링을 사용하는 도구로 [코드 커버리지][code coverage]를 측정하기가 더 어려워질 수 있습니다.

## 옵션

- [`lint.pycodestyle.max-line-length`][lint.pycodestyle.max-line-length]
- [`indent-width`][indent-width]

## 참고 자료

- [Python 문서: 조건 표현식](https://docs.python.org/3/reference/expressions.html#conditional-expressions)

[code coverage]: https://github.com/nedbat/coveragepy/issues/509
[indent-width]: ../settings.md#indent-width
[lint.pycodestyle.max-line-length]: ../settings.md#lint_pycodestyle_max-line-length
[pycodestyle.max-line-length]: https://docs.astral.sh/ruff/settings/#lint_pycodestyle_max-line-length
