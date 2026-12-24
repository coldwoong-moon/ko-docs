<!-- 원문: https://docs.astral.sh/ruff/rules/reimplemented-builtin/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# reimplemented-builtin (SIM110)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.211">v0.0.211</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27reimplemented-builtin%27%20OR%20SIM110)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Freimplemented_builtin.rs#L53" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`any`나 `all` 같은 내장 함수로 바꿀 수 있는 `for` 루프를 검사합니다.

## 왜 나쁜가요?

내장 함수를 사용하는 것이 더 간결하고 읽기 쉽습니다.

## 예제

```python
def foo():
    for item in iterable:
        if predicate(item):
            return True
    return False
```

다음과 같이 고칩니다.

```python
def foo():
    return any(predicate(item) for item in iterable)
```

## 수정 안전성

이 수정은 주석을 제거할 수 있으므로 항상 안전하지 않은 것으로 표시됩니다.

## 옵션

이 규칙은 내장 함수를 사용하면 다음 옵션으로 결정되는 줄 길이를 초과하게 되는 경우를 지적하지 않습니다.

- [`lint.pycodestyle.max-line-length`][lint.pycodestyle.max-line-length]
- [`indent-width`][indent-width]

## 참고 자료

- [Python 문서: `any`](https://docs.python.org/3/library/functions.html#any)
- [Python 문서: `all`](https://docs.python.org/3/library/functions.html#all)

[indent-width]: ../settings.md#indent-width
[lint.pycodestyle.max-line-length]: ../settings.md#lint_pycodestyle_max-line-length
