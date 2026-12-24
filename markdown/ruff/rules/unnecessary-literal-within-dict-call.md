<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-literal-within-dict-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-literal-within-dict-call (C418)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-literal-within-dict-call%27%20OR%20C418)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_literal_within_dict_call.rs#L38" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 딕셔너리 리터럴 또는 딕셔너리 컴프리헨션을 인수로 받는 `dict()` 호출을 검사합니다.

## 왜 나쁜가요?

리터럴이나 컴프리헨션 문법이 이미 딕셔너리를 반환하므로 딕셔너리 리터럴이나 컴프리헨션을 `dict()` 호출로 감싸는 것은 비효율적입니다.

## 예제

```python
dict({})
dict({"a": 1})
```

다음과 같이 고칩니다.

```python
{}
{"a": 1}
```

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.
