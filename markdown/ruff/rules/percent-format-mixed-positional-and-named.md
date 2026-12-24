<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-mixed-positional-and-named/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-mixed-positional-and-named (F506)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-mixed-positional-and-named%27%20OR%20F506)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L242" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

위치 자리표시자와 이름 있는 자리표시자가 섞여 있는 `printf` 스타일 서식 문자열을 검사합니다.

## 왜 나쁜가요?

Python은 `printf` 스타일 서식 문자열에서 위치 자리표시자와 이름 있는 자리표시자를 섞어 쓰는 것을 지원하지 않습니다. 섞어 쓴 자리표시자를 사용하면 런타임에 `TypeError`가 발생합니다.

## 예제

```python
"%s, %(name)s" % ("Hello", {"name": "World"})
```

다음과 같이 고칩니다.

```python
"%s, %s" % ("Hello", "World")
```

또는:

```python
"%(greeting)s, %(name)s" % {"greeting": "Hello", "name": "World"}
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
