<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-invalid-syntax/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-invalid-syntax (F501)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-invalid-syntax%27%20OR%20F501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

유효하지 않은 `printf` 스타일 서식 문자열을 검사합니다.

## 왜 나쁜가요?

`printf` 스타일 서식 문자열에는 변환 지정자가 필요합니다. 이 지정자는 `%` 문자와 그 뒤의 변환 타입으로 이루어져야 합니다.

## 예제

```python
"Hello, %" % "world"
```

다음과 같이 고칩니다.

```python
"Hello, %s" % "world"
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
