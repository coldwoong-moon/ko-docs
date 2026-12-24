<!-- 원문: https://docs.astral.sh/ruff/rules/yield-in-for-loop/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# yield-in-for-loop (UP028)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.210">v0.0.210</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27yield-in-for-loop%27%20OR%20UP028)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fyield_in_for_loop.rs#L54" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`yield from` 표현식으로 바꿀 수 있는 `for` 루프를 검사합니다.

## 왜 나쁜가요?

`for` 루프에 `yield` 문만 있으면 더 간결하고 관용적인 `yield from` 표현식으로 바꿀 수 있습니다.

## 예제

```python
def bar():
    for x in foo:
        yield x

    global y
    for y in foo:
        yield y
```

다음과 같이 고칩니다.

```python
def bar():
    yield from foo

    for _element in foo:
        y = _element
        yield y
```

## 수정 안전성

드물게 `for` 루프를 `yield from` 표현식으로 변환하면 프로그램의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 예를 들어 `send`를 통해 제너레이터에 값을 보내는 경우, 기반 제너레이터가 `send` 메서드를 구현하지 않으면 `yield from`으로 다시 작성했을 때 어트리뷰트 오류가 발생할 수 있습니다.

또한 대상 중 하나 이상이 `global` 또는 `nonlocal`이면 수정이 제공되지 않습니다.

그러나 대부분의 경우 수정은 안전하며, 이러한 변경은 프로그램의 동작에 영향을 주지 않습니다.

## 참고 자료

- [Python 문서: `yield` 문](https://docs.python.org/3/reference/simple_stmts.html#the-yield-statement)
- [PEP 380 – Syntax for Delegating to a Subgenerator](https://peps.python.org/pep-0380/)
