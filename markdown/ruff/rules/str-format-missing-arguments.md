<!-- 원문: https://docs.astral.sh/ruff/rules/str-format-missing-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-format-missing-arguments (F524)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.139">v0.0.139</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-format-missing-arguments%27%20OR%20F524)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L514" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

인수가 빠진 자리표시자가 있는 `str.format` 호출을 검사합니다.

## 왜 나쁜가요?

`str.format` 호출에서 자리표시자의 인수를 생략하면 런타임에 `KeyError`가 발생합니다.

## 예제

```python
"{greeting}, {name}".format(name="World")
```

다음과 같이 고칩니다.

```python
"{greeting}, {name}".format(greeting="Hello", name="World")
```

## 참고 자료

- [Python 문서: `str.format`](https://docs.python.org/3/library/stdtypes.html#str.format)
