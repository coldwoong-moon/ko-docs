<!-- 원문: https://docs.astral.sh/ruff/rules/continue-outside-loop/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# continue-outside-loop (F702)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.36">v0.0.36</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27continue-outside-loop%27%20OR%20F702)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fcontinue_outside_loop.rs#L21" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

루프 밖의 `continue` 문을 검사합니다.

## 왜 나쁜가요?

`for`나 `while` 루프 밖에서 `continue` 문을 사용하면 `SyntaxError`가 발생합니다.

## 예제

```python
def foo():
    continue  # SyntaxError
```

## 참고 자료

- [Python 문서: `continue`](https://docs.python.org/3/reference/simple_stmts.html#the-continue-statement)
