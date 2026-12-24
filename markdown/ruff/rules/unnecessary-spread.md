<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-spread/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-spread (PIE800)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-spread%27%20OR%20PIE800)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Funnecessary_spread.rs#L31" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 딕셔너리 언패킹 연산자(`**`)를 검사합니다.

## 왜 나쁜가요?

딕셔너리를 다른 딕셔너리로 언패킹하는 것은 중복입니다. 언패킹 연산자를 제거하면 코드가 더 읽기 쉬워집니다.

## 예제

```python
foo = {"A": 1, "B": 2}
bar = {**foo, **{"C": 3}}
```

다음과 같이 고칩니다.

```python
foo = {"A": 1, "B": 2}
bar = {**foo, "C": 3}
```

## 참고 자료

- [Python 문서: 딕셔너리 디스플레이](https://docs.python.org/3/reference/expressions.html#dictionary-displays)
