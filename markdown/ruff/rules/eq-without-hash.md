<!-- 원문: https://docs.astral.sh/ruff/rules/eq-without-hash/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# eq-without-hash (PLW1641)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27eq-without-hash%27%20OR%20PLW1641)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Feq_without_hash.rs#L86" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`__eq__`를 구현하지만 `__hash__`는 구현하지 않는 클래스를 검사합니다.

## 왜 나쁜가요?

`__eq__`를 구현하지만 `__hash__`를 구현하지 않는 클래스는 상위 클래스가 `__hash__`를 정의하는지와 관계없이 해시 메서드가 암시적으로 `None`으로 설정됩니다. 그러면 클래스가 해시 불가능해지고, 결과적으로 클래스의 인스턴스를 딕셔너리의 키나 집합의 멤버로 사용할 때 문제가 발생합니다.

그러나 객체의 해시 값은 수명 동안 절대 바뀌어서는 안 되므로 `__hash__`를 구현하는 것은 *불변* 객체에 대해서만 타당합니다. 클래스가 `__eq__`를 정의하고 가변으로 의도되었다면 `__hash__`를 구현하는 대신 명시적으로 `__hash__ = None`을 설정하여 해시 불가능한 상태로 유지해야 합니다.

## 예제

```python
class Person:
    def __init__(self):
        self._name = "monty"

    def __eq__(self, other):
        return isinstance(other, Person) and other._name == self._name
```

다음과 같이 고칩니다.

```python
class Person:
    def __init__(self):
        self._name = "monty"

    def __eq__(self, other):
        return isinstance(other, Person) and other._name == self._name

    def __hash__(self):
        return hash(self._name)
```

클래스가 가변이고 해시 가능하지 않아야 한다면, 명시적으로 `__hash__ = None`을 설정하여 그 의도를 분명히 하고 이 규칙을 만족시키세요.

```python
class MutablePerson:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return isinstance(other, MutablePerson) and other.name == self.name

    __hash__ = None
```

일반적으로 `__eq__` 구현을 재정의하면서 부모 클래스의 `__hash__` 구현을 상속하는 것은 타당하지 않습니다. 둘은 서로 맞춰져 있어야 하기 때문입니다. 그러나 이것이 *타당한* 경우 이 오류를 해결하는 쉬운 방법은 `__hash__`를 부모 클래스의 구현으로 명시적으로 설정하는 것입니다.

```python
class Developer(Person):
    def __init__(self): ...

    def __eq__(self, other): ...

    __hash__ = Person.__hash__
```

## 참고 자료

- [Python 문서: `object.__hash__`](https://docs.python.org/3/reference/datamodel.html#object.__hash__)
- [Python 용어집: 해시 가능(hashable)](https://docs.python.org/3/glossary.html#term-hashable)
