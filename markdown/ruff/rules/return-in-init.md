<!-- 원문: https://docs.astral.sh/ruff/rules/return-in-init/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# return-in-init (PLE0101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.248">v0.0.248</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27return-in-init%27%20OR%20PLE0101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Freturn_in_init.rs#L38" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

값을 반환하는 `__init__` 메서드를 검사합니다.

## 왜 나쁜가요?

`__init__` 메서드는 해당 Python 클래스의 생성자로, 새 객체를 생성하는 것이 아니라 초기화하는 역할을 합니다.

`__init__` 메서드는 `None`을 반환해야 합니다. `__init__` 메서드에서 다른 값을 반환하면 런타임 오류가 발생합니다.

## 예제

```python
class Example:
    def __init__(self):
        return []
```

다음과 같이 고칩니다.

```python
class Example:
    def __init__(self):
        self.value = []
```

## 참고 자료

- [CodeQL: `py-explicit-return-in-init`](https://codeql.github.com/codeql-query-help/python/py-explicit-return-in-init/)
