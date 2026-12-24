<!-- 원문: https://docs.astral.sh/ruff/rules/collapsible-if/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# collapsible-if (SIM102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27collapsible-if%27%20OR%20SIM102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fcollapsible_if.rs#L66" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

단일 `if` 문으로 합칠 수 있는 중첩된 `if` 문을 검사합니다.

## 왜 나쁜가요?

`if` 문을 중첩하면 들여쓰기가 깊어지고 코드를 읽기가 더 어려워집니다. 대신 `and` 연산자를 사용하여 조건을 단일 `if` 문으로 결합하세요.

## 예제

```python
if foo:
    if bar:
        ...
```

다음과 같이 고칩니다.

```python
if foo and bar:
    ...
```

## 미리 보기와 수정 안전성

[미리 보기][preview]가 활성화되면 이 규칙의 수정은 안전한 것으로 간주됩니다. [미리 보기][preview]가 활성화되지 않으면 수정은 항상 안전하지 않은 것으로 간주됩니다.

## 옵션

이 규칙은 수정을 제공할 수 있는지 결정할 때 다음 두 설정을 참고합니다.

- [`lint.pycodestyle.max-line-length`][lint.pycodestyle.max-line-length]
- [`indent-width`][indent-width]

구성된 줄 길이를 초과하게 되는 줄은 자동으로 수정되지 않습니다.

## 참고 자료

- [Python 문서: `if` 문](https://docs.python.org/3/reference/compound_stmts.html#the-if-statement)
- [Python 문서: 불리언 연산](https://docs.python.org/3/reference/expressions.html#boolean-operations)

[indent-width]: ../settings.md#indent-width
[lint.pycodestyle.max-line-length]: ../settings.md#lint_pycodestyle_max-line-length
[preview]: https://docs.astral.sh/ruff/preview/
