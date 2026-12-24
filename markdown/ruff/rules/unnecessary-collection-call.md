<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-collection-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-collection-call (C408)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.61">v0.0.61</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-collection-call%27%20OR%20C408)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_collection_call.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

빈 리터럴로 다시 작성할 수 있는 불필요한 `dict()`, `list()`, `tuple()` 호출을 검사합니다.

## 왜 나쁜가요?

예를 들어 빈 리터럴(`{}`)을 사용하지 않고 `dict()`를 호출하는 것은 불필요합니다. `dict`라는 이름이 다시 바인딩되었을 경우에 대비해 전역 스코프에서 이름을 조회해야 하므로 호출이 더 느립니다.

## 예제

```python
dict()
dict(a=1, b=2)
list()
tuple()
```

다음과 같이 고칩니다.

```python
{}
{"a": 1, "b": 2}
[]
()
```

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.

## 옵션

- [`lint.flake8-comprehensions.allow-dict-calls-with-keyword-arguments`][lint.flake8-comprehensions.allow-dict-calls-with-keyword-arguments]

[lint.flake8-comprehensions.allow-dict-calls-with-keyword-arguments]: ../settings.md#lint_flake8-comprehensions_allow-dict-calls-with-keyword-arguments
