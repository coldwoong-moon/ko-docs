<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-unsupported-format-character/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-unsupported-format-character (F509)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-unsupported-format-character%27%20OR%20F509)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L343" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

유효하지 않은 서식 문자가 있는 `printf` 스타일 서식 문자열을 검사합니다.

## 왜 나쁜가요?

`printf` 스타일 서식 문자열에서 `%` 문자는 자리표시자를 나타내는 데 사용합니다. `%` 문자 뒤에 유효한 서식 문자가 없으면 런타임에 `ValueError`가 발생합니다.

## 예제

```python
"Hello, %S" % "world"
```

다음과 같이 고칩니다.

```python
"Hello, %s" % "world"
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
