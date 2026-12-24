<!-- 원문: https://docs.astral.sh/ruff/rules/str-format-mixed-placeholder-numbering/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-format-mixed-placeholder-numbering (F525)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.139">v0.0.139</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-format-mixed-placeholder-numbering%27%20OR%20F525)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L553" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

자동 번호 지정과 수동 번호 지정을 섞어 쓰는 `str.format` 호출을 검사합니다.

## 왜 나쁜가요?

`str.format` 호출에서 자동 번호 지정과 수동 번호 지정을 섞으면 런타임에 `ValueError`가 발생합니다.

## 예제

```python
"{0}, {}".format("Hello", "World")
```

다음과 같이 고칩니다.

```python
"{0}, {1}".format("Hello", "World")
```

또는:

```python
"{}, {}".format("Hello", "World")
```

## 참고 자료

- [Python 문서: `str.format`](https://docs.python.org/3/library/stdtypes.html#str.format)
