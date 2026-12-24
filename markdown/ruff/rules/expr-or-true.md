<!-- 원문: https://docs.astral.sh/ruff/rules/expr-or-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# expr-or-true (SIM222)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27expr-or-true%27%20OR%20SIM222)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_bool_op.rs#L225" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

참으로 평가되는 값이 포함된 `or` 표현식을 검사합니다.

## 왜 나쁜가요?

표현식이 조건으로 사용되면 전체를 `True`로 바꿀 수 있습니다.

그 밖의 경우에는 표현식을 참으로 평가되는 첫 번째 값으로 단락시킬 수 있습니다.

`True`(또는 참으로 평가되는 첫 번째 값)를 사용하면 불필요한 조건이 더 이상 포함되지 않으므로 코드가 더 간결하고 이해하기 쉬워집니다.

## 예제

```python
if x or [1] or y:
    pass

a = x or [1] or y
```

다음과 같이 고칩니다.

```python
if True:
    pass

a = x or [1]
```
