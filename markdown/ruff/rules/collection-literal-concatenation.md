<!-- 원문: https://docs.astral.sh/ruff/rules/collection-literal-concatenation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# collection-literal-concatenation (RUF005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.227">v0.0.227</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27collection-literal-concatenation%27%20OR%20RUF005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fcollection_literal_concatenation.rs#L46" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

컬렉션을 연결하기 위해 `+` 연산자를 사용하는지 검사합니다.

## 왜 나쁜가요?

Python에서는 `+` 연산자를 사용하여 컬렉션을 연결할 수 있습니다(예: 리스트 `x`와 `y`를 연결하는 `x + y`).

그러나 언패킹 연산자를 사용하면 컬렉션을 더 효율적으로 연결할 수 있습니다(예: `x`와 `y`를 연결하는 `[*x, *y]`).

언패킹 연산자가 더 읽기 쉽고 유연하므로 컬렉션을 연결할 때는 이를 사용하는 것이 좋습니다. `*` 연산자는 모든 이터러블을 언패킹할 수 있지만, `+`는 특정 시퀀스에서만 동작하며 많은 경우 같은 타입이어야 합니다.

## 예제

```python
foo = [2, 3, 4]
bar = [1] + foo + [5, 6]
```

다음과 같이 고칩니다.

```python
foo = [2, 3, 4]
bar = [1, *foo, 5, 6]
```

## 수정 안전성

`+` 연산자는 `__add__` 매직 메서드를 사용하고 `*` 언패킹은 `__iter__` 매직 메서드를 사용하므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다. 둘 다 사용자 지정 구현이 있을 수 있어 수정으로 인해 프로그램의 동작이 바뀔 수 있습니다.

## 참고 자료

- [PEP 448 – 추가 언패킹 일반화](https://peps.python.org/pep-0448/)
- [Python 문서: 시퀀스 타입: `list`, `tuple`, `range`](https://docs.python.org/3/library/stdtypes.html#sequence-types-list-tuple-range)
