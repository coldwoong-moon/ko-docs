<!-- 원문: https://mypy.readthedocs.io/en/stable/metaclasses.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 메타클래스

[메타클래스](../python/reference/datamodel.md#metaclasses "(in Python v3.15)")는 클래스가 객체의 생성과 동작을 기술하는 것과 비슷하게, 다른 클래스의 생성과 동작을 기술하는 클래스입니다. 기본 메타클래스는 [`type`](../python/builtins/functions.md#type "(in Python v3.15)")이지만 다른 메타클래스를 사용할 수도 있습니다. 메타클래스를 사용하면 [`Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)"), [`NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)"), 싱글턴처럼 “다른 종류의 클래스”를 만들 수 있습니다.

Mypy는 [`ABCMeta`](../python/library/abc.md#abc.ABCMeta "(in Python v3.15)")와 `EnumMeta`를 특별히 이해합니다.

## 메타클래스 정의하기

```python
class M(type):
    pass

class A(metaclass=M):
    pass
```

## 메타클래스 사용 예

Mypy는 메타클래스에서 어트리뷰트를 조회하는 것을 지원합니다.

```python
from typing import ClassVar, TypeVar

S = TypeVar("S")

class M(type):
    count: ClassVar[int] = 0

    def make(cls: type[S]) -> S:
        M.count += 1
        return cls()

class A(metaclass=M):
    pass

a: A = A.make()  # make() is looked up at M; the result is an object of type A
print(A.count)

class B(A):
    pass

b: B = B.make()  # metaclasses are inherited
print(B.count + " objects were created")  # Error: Unsupported operand types for + ("int" and "str")
```

## 메타클래스 지원의 주의점과 제한 사항

메타클래스는 상속 구조에 몇 가지 요구 사항을 두므로, 메타클래스와 클래스 계층 구조를 함께 사용하지 않는 것이 좋습니다.

```python
class M1(type): pass
class M2(type): pass

class A1(metaclass=M1): pass
class A2(metaclass=M2): pass

class B1(A1, metaclass=M2): pass  # Mypy Error: metaclass conflict
# At runtime the above definition raises an exception
# TypeError: metaclass conflict: the metaclass of a derived class must be a (non-strict) subclass of the metaclasses of all its bases

class B12(A1, A2): pass  # Mypy Error: metaclass conflict

# This can be solved via a common metaclass subtype:
class CorrectMeta(M1, M2): pass
class B2(A1, A2, metaclass=CorrectMeta): pass  # OK, runtime is also OK
```

- Mypy는 `class A(metaclass=f()): ...`처럼 동적으로 계산되는 메타클래스를 이해하지 못합니다
- Mypy는 임의의 메타클래스 코드를 이해하지 않으며 이해할 수도 없습니다.
- Mypy는 [`type`](../python/builtins/functions.md#type "(in Python v3.15)")의 서브클래스만 잠재적인 메타클래스로 인식합니다.
- [PEP 673](https://peps.python.org/pep-0673/#valid-locations-for-self)에 따라 메타클래스에서는 `Self`를 어노테이션으로 사용할 수 없습니다.

일부 내장 타입의 경우, 런타임에는 메타클래스가 [`type`](../python/builtins/functions.md#type "(in Python v3.15)")인데도 mypy가 [`abc.ABCMeta`](../python/library/abc.md#abc.ABCMeta "(in Python v3.15)")라고 생각할 수 있습니다. 그런 경우에는 다음 중 하나를 할 수 있습니다.

- 사용 사례에 맞는다면 메타클래스의 슈퍼클래스로 [`type`](../python/builtins/functions.md#type "(in Python v3.15)") 대신 [`abc.ABCMeta`](../python/library/abc.md#abc.ABCMeta "(in Python v3.15)")를 사용합니다
- `# type: ignore[metaclass]`로 오류를 잠재웁니다

```python
import abc

assert type(tuple) is type  # metaclass of tuple is type at runtime

# The problem:
class M0(type): pass
class A0(tuple, metaclass=M0): pass  # Mypy Error: metaclass conflict

# Option 1: use ABCMeta instead of type
class M1(abc.ABCMeta): pass
class A1(tuple, metaclass=M1): pass

# Option 2: mute the error
class M2(type): pass
class A2(tuple, metaclass=M2): pass  # type: ignore[metaclass]
```
