<!-- 원문: https://docs.astral.sh/ruff/rules/percent-format-star-requires-sequence/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# percent-format-star-requires-sequence (F508)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.142">v0.0.142</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27percent-format-star-requires-sequence%27%20OR%20F508)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L312" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

튜플이 아닌 값과 함께 `*` 지정자를 사용하는 `printf` 스타일 서식 문자열을 검사합니다.

## 왜 나쁜가요?

튜플이 아닌 값과 함께 `*` 지정자를 사용하면 런타임에 `TypeError`가 발생합니다.

## 예제

```python
from math import pi

"%(n).*f" % {"n": (2, pi)}
```

다음과 같이 고칩니다.

```python
from math import pi

"%.*f" % (2, pi)  # 3.14
```

## 참고 자료

- [Python 문서: `printf` 스타일 문자열 서식화](https://docs.python.org/3/library/stdtypes.html#printf-style-string-formatting)
