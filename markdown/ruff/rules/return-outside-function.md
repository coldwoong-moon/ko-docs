<!-- 원문: https://docs.astral.sh/ruff/rules/return-outside-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# return-outside-function (F706)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.18">v0.0.18</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27return-outside-function%27%20OR%20F706)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Freturn_outside_function.rs#L21" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 밖에 있는 `return` 문을 검사합니다.

## 왜 나쁜가요?

함수 밖에서 `return` 문을 사용하면 `SyntaxError`가 발생합니다.

## 예제

```python
class Foo:
    return 1
```

## 참고 자료

- [Python 문서: `return`](https://docs.python.org/3/reference/simple_stmts.html#the-return-statement)
