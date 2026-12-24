<!-- 원문: https://docs.astral.sh/ruff/rules/str-format-invalid-syntax/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-format-invalid-syntax (F521)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.138">v0.0.138</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-format-invalid-syntax%27%20OR%20F521)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L375" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

유효하지 않은 형식 문자열을 사용하는 `str.format` 호출을 검사합니다.

## 왜 나쁜가요?

유효하지 않은 형식 문자열은 `ValueError`를 발생시킵니다.

## 예제

```python
"{".format(foo)
```

다음과 같이 고칩니다.

```python
"{}".format(foo)
```

## 참고 자료

- [Python 문서: `str.format`](https://docs.python.org/3/library/stdtypes.html#str.format)
