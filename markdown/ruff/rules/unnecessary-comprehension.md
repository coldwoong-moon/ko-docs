<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-comprehension/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-comprehension (C416)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.73">v0.0.73</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-comprehension%27%20OR%20C416)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_comprehension.rs#L62" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 딕셔너리, 리스트, 집합 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

요소가 바뀌지 않는다면 딕셔너리/리스트/집합 컴프리헨션을 사용하여 자료 구조를 만들 필요가 없습니다. 대신 이터러블을 `dict()`, `list()`, `set()`으로 감싸세요.

## 예제

```python
{a: b for a, b in iterable}
[x for x in iterable]
{x for x in iterable}
```

다음과 같이 고칩니다.

```python
dict(iterable)
list(iterable)
set(iterable)
```

## 알려진 문제

이 규칙은 매핑을 순회하는 딕셔너리 컴프리헨션에서 거짓 양성을 일으킬 수 있습니다. dict 생성자는 시퀀스(예: 리스트)를 받는지 매핑(예: 딕셔너리)을 받는지에 따라 다르게 동작합니다. 컴프리헨션이 매핑의 키를 순회하는 경우 이를 `dict()` 생성자 호출로 바꾸면 결과가 달라집니다.

예를 들면 다음과 같습니다.

```pycon
>>> d1 = {(1, 2): 3, (4, 5): 6}
>>> {x: y for x, y in d1}  # Iterates over the keys of a mapping
{1: 2, 4: 5}
>>> dict(d1)               # Ruff's incorrect suggested fix
{(1, 2): 3, (4, 5): 6}
>>> dict(d1.keys())        # Correct fix
{1: 2, 4: 5}
```

컴프리헨션이 시퀀스를 순회하는 경우 Ruff가 제안하는 수정은 올바릅니다. 그러나 Ruff는 이터러블 타입이 시퀀스인지 매핑인지 일관되게 추론할 수 없으며, 매핑에 대해서는 올바른 수정을 제안할 수 없습니다.

또한 컬렉션 생성자가 `__len__`을 다시 호출할 수 있으므로, 객체의 `__len__` 메서드 안에 있는 컴프리헨션을 다시 작성하면 `RecursionError`가 발생할 수 있습니다.

## 수정 안전성

위에서 설명한 알려진 문제가 있고 컴프리헨션을 다시 작성할 때 주석이 누락될 수 있으므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다.
