<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-literal-within-tuple-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-literal-within-tuple-call (C409)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.66">v0.0.66</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-literal-within-tuple-call%27%20OR%20C409)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_literal_within_tuple_call.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 리스트 또는 튜플 리터럴을 인수로 받는 `tuple` 호출을 검사합니다.

## 왜 나쁜가요?

이러한 타입을 위한 리터럴 문법이 있으므로 `tuple()` 호출 안에 리스트나 튜플 리터럴을 사용할 필요가 없습니다.

리스트 리터럴을 전달한 경우에는 `tuple` 리터럴로 다시 작성해야 합니다. 그렇지 않고 튜플 리터럴을 전달한 경우에는 바깥쪽 `tuple()` 호출을 제거해야 합니다.

## 예제

```python
tuple([1, 2])
tuple((1, 2))
```

다음과 같이 고칩니다.

```python
(1, 2)
(1, 2)
```

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.
