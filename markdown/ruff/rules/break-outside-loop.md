<!-- 원문: https://docs.astral.sh/ruff/rules/break-outside-loop/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# break-outside-loop (F701)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.36">v0.0.36</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27break-outside-loop%27%20OR%20F701)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fbreak_outside_loop.rs#L21" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

루프 밖의 `break` 문을 검사합니다.

## 왜 나쁜가요?

`for`나 `while` 루프 밖에서 `break` 문을 사용하면 `SyntaxError`가 발생합니다.

## 예제

```python
def foo():
    break
```

## 참고 자료

- [Python 문서: `break`](https://docs.python.org/3/reference/simple_stmts.html#the-break-statement)
