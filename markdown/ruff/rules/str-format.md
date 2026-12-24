<!-- 원문: https://docs.astral.sh/ruff/rules/str-format/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-format (UP032)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.224">v0.0.224</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-format%27%20OR%20UP032)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fstr_format.rs#L44" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

f-문자열로 바꿀 수 있는 `str.format` 호출을 검사합니다.

## 왜 나쁜가요?

f-문자열이 더 읽기 쉬우며 일반적으로 `str.format` 호출보다 권장됩니다.

## 예제

```python
"{}".format(foo)
```

다음과 같이 고칩니다.

```python
f"{foo}"
```

## 참고 자료

- [Python 문서: f-문자열](https://docs.python.org/3/reference/lexical_analysis.html#f-strings)
