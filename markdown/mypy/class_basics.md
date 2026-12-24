<!-- 원문: https://mypy.readthedocs.io/en/stable/class_basics.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 클래스 기초

이 절은 클래스에 어노테이션을 추가하기 시작하는 데 도움을 줍니다. `int` 같은 내장 클래스도 같은 규칙을 따릅니다.

## 인스턴스 어트리뷰트와 클래스 어트리뷰트

mypy 타입 검사기는 매우 흔한 프로그래밍 오류인, 없는 어트리뷰트에 접근하려는 시도를 탐지합니다. 이 기능이 올바르게 작동하려면 인스턴스 어트리뷰트와 클래스 어트리뷰트를 클래스 안에서 정의하거나 초기화해야 합니다. Mypy는 어트리뷰트의 타입을 추론합니다.

```python
class A:
    def __init__(self, x: int) -> None:
        self.x = x  # Aha, attribute 'x' of type 'int'

a = A(1)
a.x = 2  # OK!
a.y = 3  # Error: "A" has no attribute "y"
```

이는 각 클래스에 [`__slots__`](../python/reference/datamodel.md#object.__slots__ "(in Python v3.15)") 어트리뷰트가 암시적으로 정의된 것과 조금 비슷합니다. 이 규칙은 타입 검사 중에만 강제되며 프로그램이 실행될 때는 강제되지 않습니다.

타입 어노테이션을 사용하여 클래스 본문에서 변수의 타입을 명시적으로 선언할 수 있습니다.

```python
class A:
    x: list[int]  # Declare attribute 'x' of type list[int]

a = A()
a.x = [1]     # OK
```

Python에서 일반적으로 그렇듯이, 클래스 본문에 정의한 변수는 클래스 변수로도 인스턴스 변수로도 사용할 수 있습니다. (다음 절에서 설명하듯이 [`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)") 어노테이션으로 이를 재정의할 수 있습니다.)

마찬가지로 메서드에서 정의한 인스턴스 변수에 명시적 타입을 줄 수 있습니다.

```python
class A:
    def __init__(self) -> None:
        self.x: list[int] = []

    def f(self) -> None:
        self.y: Any = 0
```

메서드 안에서는 `self`를 사용하여 명시적으로 할당할 때만 인스턴스 변수를 정의할 수 있습니다.

```python
class A:
    def __init__(self) -> None:
        self.y = 1   # Define 'y'
        a = self
        a.x = 1      # Error: 'x' not defined
```

## __init__ 메서드에 어노테이션 추가하기

[`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)") 메서드는 값을 반환하지 않는다는 점에서 조금 특별합니다. 이는 `-> None`으로 표현하는 것이 가장 좋습니다. 그러나 많은 사람이 이를 불필요하다고 느끼므로, **인자에 어노테이션이 하나 이상 있으면** [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)") 메서드에서 반환 타입 선언을 생략할 수 있습니다. 예를 들어 다음 클래스에서 [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)")는 어노테이션이 완전한 것으로 간주됩니다.

```python
class C1:
    def __init__(self) -> None:
        self.var = 42

class C2:
    def __init__(self, arg: int):
        self.var = arg
```

그러나 [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)")에 어노테이션된 인자도 없고 반환 타입 어노테이션도 없으면 타입이 없는 메서드로 간주됩니다.

```python
class C3:
    def __init__(self):
        # This body is not type checked
        self.var = 42 + 'abc'
```

## 클래스 어트리뷰트 어노테이션

[`ClassVar[t]`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)") 어노테이션을 사용하여 특정 어트리뷰트를 인스턴스에 설정해서는 안 된다고 명시적으로 선언할 수 있습니다.

```python
from typing import ClassVar

class A:
    x: ClassVar[int] = 0  # Class variable only

A.x += 1  # OK

a = A()
a.x = 1  # Error: Cannot assign to class variable "x" via instance
print(a.x)  # OK -- can be read through an instance
```

모든 클래스 변수에 [`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)") 어노테이션을 붙일 필요는 없습니다. [`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)") 어노테이션이 없는 어트리뷰트도 여전히 클래스 변수로 사용할 수 있습니다. 그러나 앞서 설명했듯이 mypy는 그것이 인스턴스 변수로 사용되는 것을 막지 않습니다.

```python
class A:
    x = 0  # Can be used as a class or instance variable

A.x += 1  # OK

a = A()
a.x = 1  # Also OK
```

[`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)")는 클래스가 아니며, [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")나 [`issubclass()`](../python/builtins/functions.md#issubclass "(in Python v3.15)")와 함께 사용할 수 없다는 점에 유의하세요. 이는 Python의 런타임 동작을 바꾸지 않으며, mypy 같은 타입 검사기만을 위한 것입니다(사람이 읽을 때도 도움이 됩니다).

[`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)") 어노테이션에서 대괄호와 변수 타입을 생략할 수도 있지만, 예상한 대로 동작하지 않을 수 있습니다.

```python
class A:
    y: ClassVar = 0  # Type implicitly Any!
```

이 경우 어트리뷰트의 타입은 암시적으로 `Any`가 됩니다. 이 동작은 뜻밖이므로 앞으로 바뀔 예정입니다.

명시적인 [`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)")는 콜러블 타입인 클래스 변수와 인스턴스 변수를 구별할 때 특히 편리할 수 있습니다. 예를 들면 다음과 같습니다.

```python
from collections.abc import Callable
from typing import ClassVar

class A:
    foo: Callable[[int], None]
    bar: ClassVar[Callable[[A, int], None]]
    bad: Callable[[A], None]

A().foo(42)  # OK
A().bar(42)  # OK
A().bad()  # Error: Too few arguments
```

참고

[`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)") 타입 매개변수에는 타입 변수를 넣을 수 없습니다. `T`가 타입 변수라면 `ClassVar[T]`와 `ClassVar[list[T]]`는 모두 유효하지 않습니다(타입 변수에 대한 자세한 내용은 [제네릭 클래스 정의하기](generics.md#generic-classes)를 참고하세요).

## 정적 타입 메서드 재정의

정적 타입 메서드를 재정의하면 mypy는 재정의한 메서드의 시그니처가 호환되는지 검사합니다.

```python
class Base:
    def f(self, x: int) -> None:
        ...

class Derived1(Base):
    def f(self, x: str) -> None:   # Error: type of 'x' incompatible
        ...

class Derived2(Base):
    def f(self, x: int, y: int) -> None:  # Error: too many arguments
        ...

class Derived3(Base):
    def f(self, x: int) -> None:   # OK
        ...

class Derived4(Base):
    def f(self, x: float) -> None:   # OK: mypy treats int as a subtype of float
        ...

class Derived5(Base):
    def f(self, x: int, y: int = 0) -> None:   # OK: accepts more than the base
        ...                                    #     class method
```

참고

재정의할 때 반환 타입을 **공변적으로** 바꿀 수도 있습니다. 예를 들어 반환 타입 `Iterable[int]`를 `list[int]` 같은 서브타입으로 재정의할 수 있습니다. 마찬가지로 인자 타입은 **반공변적으로** 바꿀 수 있습니다. 즉, 서브클래스는 더 일반적인 인자 타입을 가질 수 있습니다.

메서드 이름을 바꿀 때 코드가 계속 올바르도록 보장하려면, 메서드가 기반 메서드를 재정의한다고 명시적으로 표시하는 것이 도움이 될 수 있습니다. `@override` 데코레이터로 표시할 수 있습니다. `@override`는 Python 3.12부터 `typing`에서 임포트할 수 있고, 이전 Python 버전에서는 `typing_extensions`에서 임포트할 수 있습니다. 나중에 기반 메서드의 이름은 바뀌었는데 재정의한 메서드의 이름은 바뀌지 않으면 mypy가 오류를 표시합니다.

```python
from typing import override

class Base:
    def f(self, x: int) -> None:
        ...
    def g_renamed(self, y: str) -> None:
        ...

class Derived1(Base):
    @override
    def f(self, x: int) -> None:   # OK
        ...

    @override
    def g(self, y: str) -> None:   # Error: no corresponding base method found
        ...
```

참고

메서드를 재정의할 때 `@override` 데코레이터를 사용하도록 요구하려면 [–enable-error-code explicit-override](error_code_list2.md#code-explicit-override)를 사용하세요. 데코레이터가 없으면 오류를 냅니다.

정적 타입 메서드를 동적 타입 메서드로 재정의할 수도 있습니다. 덕분에 동적 타입 코드에서 타입 시그니처를 걱정하지 않고 라이브러리 클래스에 정의된 메서드를 재정의할 수 있습니다.

언제나 그렇듯 동적 타입 코드에 의존하는 것은 안전하지 않을 수 있습니다. 어노테이션은 런타임에 아무 영향을 주지 않으므로, 재정의한 메서드가 원래 반환 타입과 호환되는 값을 반환하도록 런타임에 강제하지 않습니다.

```python
class Base:
    def inc(self, x: int) -> int:
        return x + 1

class Derived(Base):
    def inc(self, x):   # Override, dynamically typed
        return 'hello'  # Incompatible with 'Base', but no mypy error
```

## 추상 베이스 클래스와 다중 상속

Mypy는 Python [추상 베이스 클래스](../python/library/abc.md "(in Python v3.15)")(ABC)를 지원합니다. 추상 클래스에는 *구체적인*(추상이 아닌) 서브클래스가 반드시 구현해야 하는 추상 메서드나 프로퍼티가 하나 이상 있습니다. [`abc.ABCMeta`](../python/library/abc.md#abc.ABCMeta "(in Python v3.15)") 메타클래스와 [`@abc.abstractmethod`](../python/library/abc.md#abc.abstractmethod "(in Python v3.15)") 함수 데코레이터를 사용하여 추상 베이스 클래스를 정의할 수 있습니다. 예는 다음과 같습니다.

```python
from abc import ABCMeta, abstractmethod

class Animal(metaclass=ABCMeta):
    @abstractmethod
    def eat(self, food: str) -> None: pass

    @property
    @abstractmethod
    def can_walk(self) -> bool: pass

class Cat(Animal):
    def eat(self, food: str) -> None:
        ...  # Body omitted

    @property
    def can_walk(self) -> bool:
        return True

x = Animal()  # Error: 'Animal' is abstract due to 'eat' and 'can_walk'
y = Cat()     # OK
```

[`ABCMeta`](../python/library/abc.md#abc.ABCMeta "(in Python v3.15)") 메타클래스를 생략하더라도 mypy는 구현되지 않은 추상 메서드를 검사합니다. 메타클래스가 런타임에 메타클래스 충돌을 일으킬 수 있는 경우에 유용합니다.

ABC의 인스턴스는 만들 수 없으므로, ABC는 타입 어노테이션에 가장 흔히 사용됩니다. 예를 들어 다음 메서드는 임의의 동물(구체적인 `Animal` 서브클래스의 인스턴스)이 들어 있는 임의의 이터러블을 받습니다.

```python
def feed_all(animals: Iterable[Animal], food: str) -> None:
    for animal in animals:
        animal.eat(food)
```

Python에서 ABC가 작동하는 방식에는 중요한 특이점이 하나 있습니다. 특정 클래스가 추상인지 아닌지가 어느 정도 암시적이라는 점입니다. 아래 예제에서 `Derived`는 `Base`에서 추상 메서드 `f`를 상속하고 이를 명시적으로 구현하지 않으므로 추상 베이스 클래스로 취급됩니다. `Derived`는 유효한 ABC이므로 그 정의에 대해 mypy가 오류를 내지 않습니다.

```python
from abc import ABCMeta, abstractmethod

class Base(metaclass=ABCMeta):
    @abstractmethod
    def f(self, x: int) -> None: pass

class Derived(Base):  # No error -- Derived is implicitly abstract
    def g(self) -> None:
        ...
```

그러나 `Derived`의 인스턴스를 만들려고 하면 거부됩니다.

```python
d = Derived()  # Error: 'Derived' is abstract
```

참고

추상 메서드 구현을 잊는 것은 흔한 실수입니다. 위에서 보았듯이 이 경우 클래스 정의에서는 오류가 나지 않지만, 인스턴스를 만들려는 시도는 모두 오류로 표시됩니다.

Mypy에서는 추상 메서드의 본문을 생략할 수 있지만, 그렇게 하면 `super()`를 통해 그 메서드를 호출하는 것이 안전하지 않습니다. 예를 들면 다음과 같습니다.

```python
from abc import abstractmethod
class Base:
    @abstractmethod
    def foo(self) -> int: pass
    @abstractmethod
    def bar(self) -> int:
        return 0
class Sub(Base):
    def foo(self) -> int:
        return super().foo() + 1  # error: Call to abstract method "foo" of "Base"
                                  # with trivial body via super() is unsafe
    @abstractmethod
    def bar(self) -> int:
        return super().bar() + 1  # This is OK however.
```

클래스는 추상이든 구체든 여러 클래스를 개수 제한 없이 상속할 수 있습니다. 일반적인 재정의와 마찬가지로, 동적 타입 메서드는 추상 베이스 클래스에 정의된 추상 메서드를 포함하여 어떤 기반 클래스에 정의된 정적 타입 메서드든 재정의하거나 구현할 수 있습니다.

추상 프로퍼티는 일반 프로퍼티나 인스턴스 변수로 구현할 수 있습니다.

## 슬롯

클래스에 [__slots__](../python/glossary.md#term-__slots__ "(in Python v3.15)")가 명시적으로 정의되어 있으면, mypy는 할당하는 모든 어트리뷰트가 `__slots__`의 구성원인지 검사합니다.

```python
class Album:
    __slots__ = ('name', 'year')

    def __init__(self, name: str, year: int) -> None:
       self.name = name
       self.year = year
       # Error: Trying to assign name "released" that is not in "__slots__" of type "Album"
       self.released = True

my_album = Album('Songs about Python', 2021)
```

Mypy는 다음 조건이 충족될 때만 `__slots__`를 기준으로 어트리뷰트 할당을 검사합니다.

1. 모든 기반 클래스(내장 클래스 제외)에 명시적인 `__slots__`가 정의되어 있어야 합니다(Python의 의미 체계와 같습니다).
2. `__slots__`에 `__dict__`가 포함되어 있지 않아야 합니다. `__slots__`에 `__dict__`가 포함되어 있으면 `__slots__`가 정의되지 않았을 때와 비슷하게 임의의 어트리뷰트를 설정할 수 있습니다(Python의 의미 체계와 같습니다).
3. `__slots__`의 모든 값이 문자열 리터럴이어야 합니다.
