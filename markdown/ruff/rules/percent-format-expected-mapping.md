<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-expected-mapping/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-expected-mapping (F502)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-expected-mapping%27%20OR%20F502)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L83" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

매핑 타입 값 없이 이름 있는 자리표시자를 사용하는 `printf` 스타일 서식 문자열을 검사합니다.

## 왜 나쁜가요?

`printf` 스타일 서식 문자열에서 이름 있는 자리표시자를 사용할 때 값은 매핑 타입(예: 딕셔너리)이어야 합니다. 그렇지 않으면 표현식이 `TypeError`를 발생시킵니다.

## 예제

```python
"%(greeting)s, %(name)s" % ("Hello", "World")
```

다음과 같이 고칩니다.

```python
"%(greeting)s, %(name)s" % {"greeting": "Hello", "name": "World"}
```

또는:

```python
"%s, %s" % ("Hello", "World")
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
