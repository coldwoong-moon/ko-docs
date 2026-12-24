<!-- 원문: https://docs.astral.sh/ruff/rules/not-is-test/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# not-is-test (E714)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27not-is-test%27%20OR%20E714)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fnot_tests.rs#L68" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`not {foo} is {bar}`를 사용한 동일성 비교를 검사합니다.

## 왜 나쁜가요?

[PEP8]에 따르면 `is not`으로 객체의 동일성을 검사하는 것이 더 읽기 쉽습니다.

## 예제

```python
if not X is Y:
    pass
Z = not X.B is Y
```

다음과 같이 고칩니다.

```python
if X is not Y:
    pass
Z = X.B is not Y
```

[pep8]: https://peps.python.org/pep-0008/#programming-recommendations
