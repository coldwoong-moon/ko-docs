<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-missing-argument/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-missing-argument (F505)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-missing-argument%27%20OR%20F505)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L201" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

`printf` 스타일 서식 문자열의 이름 있는 자리표시자 중 제공된 매핑에 없는 것을 검사합니다.

## 왜 나쁜가요?

제공된 매핑에 대응하는 값이 없는 이름 있는 자리표시자는 `KeyError`를 발생시킵니다.

## 예제

```python
"%(greeting)s, %(name)s" % {"name": "world"}
```

다음과 같이 고칩니다.

```python
"Hello, %(name)s" % {"name": "world"}
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
