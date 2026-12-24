<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-str-join/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-str-join (FLY002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.266">v0.0.266</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-str-join%27%20OR%20FLY002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflynt%2Frules%2Funnecessary_str_join.rs#L42" target="_blank">소스 보기</a>
</small>

**[flynt](../rules.md#flynt-fly)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

f-문자열로 바꿀 수 있는 `str.join` 호출을 검사합니다.

## 왜 나쁜가요?

f-문자열이 더 읽기 쉬우며 일반적으로 `str.join` 호출보다 권장됩니다.

## 예제

```python
" ".join((foo, bar))
```

다음과 같이 고칩니다.

```python
f"{foo} {bar}"
```

## 수정 안전성

f-문자열 표현식을 평가할 때는 기본적으로 각 객체의 `__format__` 메서드를 호출하지만, `str.join`은 각 객체가 `str`의 인스턴스일 것을 기대하고 해당 문자열을 사용하므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다. 따라서 결과 문자열의 값이 다르거나, 한 표현식은 예외를 발생시키고 다른 표현식은 발생시키지 않을 수 있습니다.

## 참고 자료

- [Python 문서: f-문자열](https://docs.python.org/3/reference/lexical_analysis.html#f-strings)
