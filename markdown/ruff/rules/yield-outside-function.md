<!-- 원문: https://docs.astral.sh/ruff/rules/yield-outside-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# yield-outside-function (F704)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.22">v0.0.22</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27yield-outside-function%27%20OR%20F704)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fyield_outside_function.rs#L57" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

함수 밖에서 `yield`, `yield from`, `await`를 사용하는지 검사합니다.

## 왜 나쁜가요?

함수 밖에서 `yield`, `yield from`, `await`를 사용하면 `SyntaxError`가 발생합니다.

## 예제

```python
class Foo:
    yield 1
```

## 노트북 동작

예외적으로 Jupyter 노트북의 최상위 수준에서는 `await`가 허용됩니다([autoawait] 참고).

## 참고 자료

- [Python 문서: `yield`](https://docs.python.org/3/reference/simple_stmts.html#the-yield-statement)

[autoawait]: https://ipython.readthedocs.io/en/stable/interactive/autoawait.html
