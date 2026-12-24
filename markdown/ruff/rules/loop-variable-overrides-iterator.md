<!-- 원문: https://docs.astral.sh/ruff/rules/loop-variable-overrides-iterator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# loop-variable-overrides-iterator (B020)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.121">v0.0.121</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27loop-variable-overrides-iterator%27%20OR%20B020)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Floop_variable_overrides_iterator.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

루프 이터러블을 덮어쓰는 루프 제어 변수를 검사합니다.

## 왜 나쁜가요?

루프 제어 변수가 루프 이터러블을 덮어쓰면 혼란스러운 동작으로 이어질 수 있으므로 그렇게 해서는 안 됩니다.

대신 루프 제어 변수에는 구별되는 변수 이름을 사용하세요.

## 예제

```python
items = [1, 2, 3]

for items in items:
    print(items)
```

다음과 같이 고칩니다.

```python
items = [1, 2, 3]

for item in items:
    print(item)
```

## 참고 자료

- [Python 문서: `for` 문](https://docs.python.org/3/reference/compound_stmts.html#the-for-statement)
