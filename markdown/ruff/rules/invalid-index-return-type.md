<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-index-return-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-index-return-type (PLE0305)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-index-return-type%27%20OR%20PLE0305)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Finvalid_index_return.rs#L44" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

정수가 아닌 값을 반환하는 `__index__` 구현을 검사합니다.

## 왜 나쁜가요?

`__index__` 메서드는 정수를 반환해야 합니다. 다른 타입을 반환하면 예상치 못한 동작이 발생할 수 있습니다.

참고: `bool`은 `int`의 서브클래스이므로 `__index__`가 `True`나 `False`를 반환하는 것은 기술적으로 유효합니다. 하지만 이런 경우에 대한 `DeprecationWarning`(`DeprecationWarning: __index__ returned non-int (type bool)`)이 이미 도입되었으므로, 이는 원래 pylint 규칙과 현재 ruff 구현 사이의 의도적인 차이입니다.

## 예제

```python
class Foo:
    def __index__(self):
        return "2"
```

다음과 같이 고칩니다.

```python
class Foo:
    def __index__(self):
        return 2
```

## 참고 자료

- [Python 문서: `__index__` 메서드](https://docs.python.org/3/reference/datamodel.html#object.__index__)
