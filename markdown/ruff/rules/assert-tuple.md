<!-- 원문: https://docs.astral.sh/ruff/rules/assert-tuple/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assert-tuple (F631)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assert-tuple%27%20OR%20F631)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fassert_tuple.rs#L31" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

비어 있지 않은 튜플을 테스트 조건으로 사용하는 `assert` 문을 검사합니다.

## 왜 나쁜가요?

비어 있지 않은 튜플은 항상 `True`이므로, 비어 있지 않은 튜플을 테스트 조건으로 하는 `assert` 문은 항상 통과합니다. 이는 실수일 가능성이 높습니다.

## 예제

```python
assert (some_condition,)
```

다음과 같이 고칩니다.

```python
assert some_condition
```

## 참고 자료

- [Python 문서: `assert` 문](https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement)
