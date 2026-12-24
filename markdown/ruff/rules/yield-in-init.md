<!-- 원문: https://docs.astral.sh/ruff/rules/yield-in-init/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# yield-in-init (PLE0100)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.245">v0.0.245</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27yield-in-init%27%20OR%20PLE0100)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fyield_in_init.rs#L32" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`yield` 또는 `yield from` 표현식이 포함되어 제너레이터가 된 `__init__` 메서드를 검사합니다.

## 왜 나쁜가요?

`__init__` 메서드는 해당 Python 클래스의 생성자로, 새 객체를 생성하는 것이 아니라 초기화하는 역할을 합니다.

`__init__` 메서드는 `None`을 반환해야 합니다. `__init__`에 `yield`나 `yield from` 표현식을 포함하면 런타임에 메서드를 호출할 때 제너레이터 객체가 반환되어 런타임 오류가 발생합니다.

## 예제

```python
class InitIsGenerator:
    def __init__(self, i):
        yield i
```

## 참고 자료

- [CodeQL: `py-init-method-is-generator`](https://codeql.github.com/codeql-query-help/python/py-init-method-is-generator/)
