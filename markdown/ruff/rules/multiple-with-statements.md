<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-with-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-with-statements (SIM117)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-with-statements%27%20OR%20SIM117)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_with.rs#L59" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

연속된 여러 컨텍스트 관리자의 불필요한 중첩을 검사합니다.

## 왜 나쁜가요?

Python 3에서는 하나의 `with` 블록에 여러 컨텍스트 관리자를 포함할 수 있습니다.

여러 컨텍스트 관리자를 하나의 `with` 문으로 합치면 코드의 들여쓰기 깊이가 최소화되어 더 읽기 쉬워집니다.

다음 컨텍스트 관리자는 독립된 문으로 사용될 때 예외로 처리됩니다.

- `anyio`.{`CancelScope`, `fail_after`, `move_on_after`}
- `asyncio`.{`timeout`, `timeout_at`}
- `trio`.{`fail_after`, `fail_at`, `move_on_after`, `move_on_at`}

## 예제

```python
with A() as a:
    with B() as b:
        pass
```

다음과 같이 고칩니다.

```python
with A() as a, B() as b:
    pass
```

## 옵션

이 규칙은 수정을 제공할 수 있는지 결정할 때 다음 두 설정을 참고합니다.

- [`lint.pycodestyle.max-line-length`][lint.pycodestyle.max-line-length]
- [`indent-width`][indent-width]

구성된 줄 길이를 초과하게 되는 줄은 자동으로 수정되지 않습니다.

## 참고 자료

- [Python 문서: `with` 문](https://docs.python.org/3/reference/compound_stmts.html#the-with-statement)

[indent-width]: ../settings.md#indent-width
[lint.pycodestyle.max-line-length]: ../settings.md#lint_pycodestyle_max-line-length
