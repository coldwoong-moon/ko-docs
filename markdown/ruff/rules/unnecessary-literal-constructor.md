<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-literal-constructor/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-literal-constructor (UP018)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.193">v0.0.193</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-literal-constructor%27%20OR%20UP018)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_literal_constructor.rs#L144" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 `str`, `bytes`, `int`, `float`, `bool`, `complex` 호출을 검사합니다.

## 왜 나쁜가요?

언급한 생성자는 더 읽기 쉽고 관용적인 각각의 리터럴 형식으로 바꿀 수 있습니다.

## 예제

```python
str("foo")
```

다음과 같이 고칩니다.

```python
"foo"
```

## 수정 안전성

주석을 제거할 수 있는 경우 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `str`](https://docs.python.org/3/library/stdtypes.html#str)
- [Python 문서: `bytes`](https://docs.python.org/3/library/stdtypes.html#bytes)
- [Python 문서: `int`](https://docs.python.org/3/library/functions.html#int)
- [Python 문서: `float`](https://docs.python.org/3/library/functions.html#float)
- [Python 문서: `bool`](https://docs.python.org/3/library/functions.html#bool)
- [Python 문서: `complex`](https://docs.python.org/3/library/functions.html#complex)
