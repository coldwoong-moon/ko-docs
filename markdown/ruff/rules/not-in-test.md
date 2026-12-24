<!-- 원문: https://docs.astral.sh/ruff/rules/not-in-test/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# not-in-test (E713)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27not-in-test%27%20OR%20E713)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fnot_tests.rs#L31" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`not {element} in {collection}`을 사용한 멤버십 검사를 찾습니다.

## 왜 나쁜가요?

`{element} not in {collection}`으로 멤버십을 검사하는 것이 더 읽기 쉽습니다.

## 예제

```python
Z = not X in Y
if not X.B in Y:
    pass
```

다음과 같이 고칩니다.

```python
Z = X not in Y
if X.B not in Y:
    pass
```
