<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-literal-dict/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-literal-dict (C406)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.61">v0.0.61</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-literal-dict%27%20OR%20C406)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_literal_dict.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 리스트 또는 튜플 리터럴을 검사합니다.

## 왜 나쁜가요?

`dict()` 호출 안에 리스트나 튜플 리터럴을 사용할 필요가 없습니다. 딕셔너리 리터럴(`{}`)로 다시 작성할 수 있습니다.

## 예제

```python
dict([(1, 2), (3, 4)])
dict(((1, 2), (3, 4)))
dict([])
```

다음과 같이 고칩니다.

```python
{1: 2, 3: 4}
{1: 2, 3: 4}
{}
```

## 수정 안전성

호출을 다시 작성할 때 가끔 주석이 누락될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 그러나 대부분의 경우 주석은 보존됩니다.
