<!-- 원문: https://docs.astral.sh/ruff/rules/if-expr-with-negated-else-as-condition/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-expr-with-negated-else-as-condition (SIM212)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.214">v0.0.214</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-expr-with-negated-else-as-condition%27%20OR%20SIM212)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_ifexp.rs#L124" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

조건에서 변수를 부정하고 `else` 분기에서 같은 변수를 반환하는 `if` 표현식을 검사합니다.

## 왜 나쁜가요?

이런 표현식에서는 변수를 직접 검사하고 두 분기를 맞바꾸면 표현식이 더 읽기 쉬워집니다.

## 예제

```python
b if not a else a
```

다음과 같이 고칩니다.

```python
a if a else b
```

## 참고 자료

- [Python 문서: 진릿값 검사](https://docs.python.org/3/library/stdtypes.html#truth-value-testing)
