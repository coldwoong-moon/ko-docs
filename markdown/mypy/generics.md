<!-- 원문: https://mypy.readthedocs.io/en/stable/generics.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 제네릭

이 절에서는 `list[T]` 같은 내장 타입과 비슷하게 하나 이상의 타입 인자를 받는 제네릭 클래스를 직접 정의하는 방법을 설명합니다. 사용자 정의 제네릭은 어느 정도 고급 기능이며, 한 번도 사용하지 않고도 많은 일을 할 수 있습니다. 이 절은 건너뛰었다가 나중에 다시 와도 됩니다.

## 제네릭 클래스 정의하기

내장 컬렉션 클래스는 제네릭 클래스입니다. 제네릭 타입은 `[...]` 안에 하나 이상의 타입 인자를 받으며, 타입 인자는 임의의 타입일 수 있습니다. 예를 들어 `dict[int, str]` 타입의 타입 인자는 `int`와 `str`이고, `list[int]`의 타입 인자는 `int`입니다.

프로그램에서 새로운 제네릭 클래스를 정의할 수도 있습니다. 다음은 스택을 나타내는 아주 간단한 제네릭 클래스입니다(Python 3.12에서 도입된 구문 사용).

```python
class Stack[T]:
    def __init__(self) -> None:
        # Create an empty list with items of type T
        self.items: list[T] = []

    def push(self, item: T) -> None:
        self.items.append(item)

    def pop(self) -> T:
        return self.items.pop()

    def empty(self) -> bool:
        return not self.items
```

Python에서 제네릭 클래스를 정의하는 구문에는 두 가지 변형이 있습니다. Python 3.12에서는 제네릭 클래스(그리고 나중에 설명할 함수와 타입 별칭)를 정의하는 [새로운 전용 구문](https://docs.python.org/3/whatsnew/3.12.html#pep-695-type-parameter-syntax) 이 도입되었습니다. 위 예제는 새 구문을 사용했습니다. 대부분의 예제는 새 구문과 이전(또는 레거시) 구문을 모두 사용하여 제시합니다. 달리 언급하지 않는 한 둘은 똑같이 작동하지만, 새 구문이 더 읽기 쉽고 편리합니다.

다음은 같은 예제를 이전 구문으로 작성한 것입니다(Python 3.11 이하에서 필요하지만 더 새로운 Python 버전에서도 지원합니다).

```python
from typing import TypeVar, Generic

T = TypeVar('T')  # Define type variable "T"

class Stack(Generic[T]):
    def __init__(self) -> None:
        # Create an empty list with items of type T
        self.items: list[T] = []

    def push(self, item: T) -> None:
        self.items.append(item)

    def pop(self) -> T:
        return self.items.pop()

    def empty(self) -> bool:
        return not self.items
```

참고

현재 레거시 구문을 사용 중단할 계획은 없습니다. 단일 파일 안에서도(단, 단일 클래스 안에서는 *안 됩니다*) 새 구문과 이전 구문을 사용하는 코드를 자유롭게 섞을 수 있습니다.

`Stack` 클래스는 `Stack[int]`, `Stack[tuple[int, str]]` 등 어떤 타입의 스택이든 나타낼 수 있습니다. `Stack[int]`는 위의 `Stack` 정의를 가리키되 `T`의 모든 인스턴스를 `int`로 바꾼 것이라고 생각하면 됩니다.

`Stack`은 내장 컨테이너 타입과 비슷하게 사용합니다.

```python
# Construct an empty Stack[int] instance
stack = Stack[int]()
stack.push(2)
stack.pop()

# error: Argument 1 to "push" of "Stack" has incompatible type "str"; expected "int"
stack.push('x')

stack2: Stack[str] = Stack()
stack2.push('x')
```

제네릭 타입의 인스턴스 생성은 타입 검사됩니다(Python 3.12 구문).

```python
class Box[T]:
    def __init__(self, content: T) -> None:
        self.content = content

Box(1)       # OK, inferred type is Box[int]
Box[int](1)  # Also OK

# error: Argument 1 to "Box" has incompatible type "str"; expected "int"
Box[int]('some string')
```

다음은 레거시 구문을 사용한 `Box`의 정의입니다(Python 3.11 이하).

```python
from typing import TypeVar, Generic

T = TypeVar('T')

class Box(Generic[T]):
    def __init__(self, content: T) -> None:
        self.content = content
```

참고

넘어가기 전에 용어를 분명히 하겠습니다. `class Stack[T]`나 `class Stack(Generic[T])`의 이름 `T`는 (`Stack` 클래스의) *타입 매개변수* `T`를 선언합니다. `T`는 *타입 변수*라고도 부르며, 위의 `push` 시그니처처럼 타입 어노테이션에서 쓰일 때 특히 그렇습니다. 타입 어노테이션에서 `Stack[...]` 타입을 사용할 때 대괄호 안의 타입을 *타입 인자*라고 합니다. 이는 함수 매개변수와 인자의 구별과 비슷합니다.

## 제네릭 클래스의 서브클래스 정의하기

사용자 정의 제네릭 클래스와 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")에 정의된 제네릭 클래스는 다른 클래스(제네릭이든 아니든)의 기반 클래스로 사용할 수 있습니다. 예를 들면 다음과 같습니다(Python 3.12 구문).

```python
from typing import Mapping, Iterator

# This is a generic subclass of Mapping
class MyMap[KT, VT](Mapping[KT, VT]):
    def __getitem__(self, k: KT) -> VT: ...
    def __iter__(self) -> Iterator[KT]: ...
    def __len__(self) -> int: ...

items: MyMap[str, int]  # OK

# This is a non-generic subclass of dict
class StrDict(dict[str, str]):
    def __str__(self) -> str:
        return f'StrDict({super().__str__()})'

data: StrDict[int, int]  # Error! StrDict is not generic
data2: StrDict  # OK

# This is a user-defined generic class
class Receiver[T]:
    def accept(self, value: T) -> None: ...

# This is a generic subclass of Receiver
class AdvancedReceiver[T](Receiver[T]): ...
```

다음은 위 예제를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from typing import Generic, TypeVar, Mapping, Iterator

KT = TypeVar('KT')
VT = TypeVar('VT')

# This is a generic subclass of Mapping
class MyMap(Mapping[KT, VT]):
    def __getitem__(self, k: KT) -> VT: ...
    def __iter__(self) -> Iterator[KT]: ...
    def __len__(self) -> int: ...

items: MyMap[str, int]  # OK

# This is a non-generic subclass of dict
class StrDict(dict[str, str]):
    def __str__(self) -> str:
        return f'StrDict({super().__str__()})'

data: StrDict[int, int]  # Error! StrDict is not generic
data2: StrDict  # OK

# This is a user-defined generic class
class Receiver(Generic[T]):
    def accept(self, value: T) -> None: ...

# This is a generic subclass of Receiver
class AdvancedReceiver(Receiver[T]): ...
```

참고

mypy가 사용자 정의 클래스를 매핑으로 간주하게 하려면 명시적인 [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(in Python v3.15)") 기반 클래스를 추가해야 합니다(시퀀스라면 [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)") 등). [구조적 서브타이핑](protocols.md#protocol-types)을 사용하는 [`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)") 같은 더 단순한 프로토콜과 달리, mypy는 이런 ABC에 *구조적 서브타이핑*을 사용하지 않기 때문입니다.

레거시 구문을 사용할 때, 위 예제의 `Mapping[KT, VT]`처럼 타입 변수를 포함하는 다른 기반 클래스가 있으면 [`Generic`](../python/library/typing.md#typing.Generic "(in Python v3.15)")을 기반 클래스에서 생략할 수 있습니다. 기반 클래스에 `Generic[...]`을 포함한다면 다른 기반 클래스에 있는 모든 타입 변수를 나열해야 합니다(필요하면 더 많이 나열할 수 있습니다). 타입 매개변수의 순서는 다음 규칙으로 정해집니다.

- `Generic[...]`이 있으면 매개변수의 순서는 항상 `Generic[...]` 안의 순서로 정해집니다.
- 기반 클래스에 `Generic[...]`이 없으면 모든 타입 매개변수를 어휘 순서로(즉, 처음 나타난 순서대로) 수집합니다.

예:

```python
from typing import Generic, TypeVar, Any

T = TypeVar('T')
S = TypeVar('S')
U = TypeVar('U')

class One(Generic[T]): ...
class Another(Generic[T]): ...

class First(One[T], Another[S]): ...
class Second(One[T], Another[S], Generic[S, U, T]): ...

x: First[int, str]        # Here T is bound to int, S is bound to str
y: Second[int, str, Any]  # Here T is Any, S is int, and U is str
```

Python 3.12 구문을 사용할 때는 모든 타입 매개변수를 항상 클래스 이름 바로 뒤의 `[...]` 안에 명시적으로 정의해야 하며, `Generic[...]` 기반 클래스는 결코 사용하지 않습니다.

## 제네릭 함수

함수도 제네릭일 수 있습니다. 즉, 타입 매개변수를 가질 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Sequence

# A generic function!
def first[T](seq: Sequence[T]) -> T:
    return seq[0]
```

다음은 같은 예제를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from typing import TypeVar, Sequence

T = TypeVar('T')

# A generic function!
def first(seq: Sequence[T]) -> T:
    return seq[0]
```

제네릭 클래스와 마찬가지로 타입 매개변수 `T`는 어떤 타입으로든 바뀔 수 있습니다. 즉, `first`에는 어떤 시퀀스 타입의 인자든 넘길 수 있고, 반환 타입은 시퀀스 항목 타입에서 파생됩니다. 예는 다음과 같습니다.

```python
reveal_type(first([1, 2, 3]))   # Revealed type is "builtins.int"
reveal_type(first(('a', 'b')))  # Revealed type is "builtins.str"
```

레거시 구문을 사용할 때는 타입 변수의 단일 정의(위의 `T` 등)를 여러 제네릭 함수나 클래스에서 사용할 수 있습니다. 다음 예제에서는 두 제네릭 함수에서 같은 타입 변수를 사용하여 타입 매개변수를 선언합니다.

```python
from typing import TypeVar, Sequence

T = TypeVar('T')      # Define type variable

def first(seq: Sequence[T]) -> T:
    return seq[0]

def last(seq: Sequence[T]) -> T:
    return seq[-1]
```

Python 3.12 구문은 더 간결하므로 타입 매개변수 정의를 공유하는 동등한 방법이 필요하지 않습니다(그런 방법도 없습니다).

타입 변수가 변수를 감싸는 제네릭 클래스나 함수에 바인딩되어 있지 않으면, 변수의 타입에 타입 변수를 사용할 수 없습니다.

제네릭 함수를 호출할 때 타입 매개변수의 값을 타입 인자로 명시적으로 넘길 수는 없습니다. 타입 매개변수의 값은 항상 mypy가 추론합니다. 다음은 유효하지 않습니다.

```python
first[int]([1, 2])  # Error: can't use [...] with generic function
```

꼭 필요하다면 `__call__` 메서드가 있는 제네릭 클래스를 정의할 수 있습니다.

## 상한이 있는 타입 변수

타입 변수가 특정 타입의 서브타입인 값만 가질 수 있도록 제한할 수도 있습니다. 이 타입을 타입 변수의 상한(upper bound)이라고 하며, Python 3.12 구문에서는 `T: <bound>`로 지정합니다. 그런 타입 변수 `T`를 사용하는 제네릭 함수나 제네릭 클래스의 정의에서는 `T`가 나타내는 타입이 상한의 서브타입이라고 가정하므로, `T` 타입의 값에 상한의 메서드를 사용할 수 있습니다(Python 3.12 구문).

```python
from typing import SupportsAbs

def max_by_abs[T: SupportsAbs[float]](*xs: T) -> T:
    # We can use abs(), because T is a subtype of SupportsAbs[float].
    return max(xs, key=abs)
```

상한은 [`TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)")의 `bound=...` 키워드 인자로도 지정할 수 있습니다. 다음은 레거시 구문을 사용한 예제입니다(Python 3.11 이하).

```python
from typing import TypeVar, SupportsAbs

T = TypeVar('T', bound=SupportsAbs[float])

def max_by_abs(*xs: T) -> T:
    return max(xs, key=abs)
```

이런 함수를 호출할 때 타입 `T`는 상한의 서브타입인 타입으로 바뀌어야 합니다. 위 예제를 이어 가면 다음과 같습니다.

```python
max_by_abs(-3.5, 2)   # Okay, has type 'float'
max_by_abs(5+6j, 7)   # Okay, has type 'complex'
max_by_abs('a', 'b')  # Error: 'str' is not a subtype of SupportsAbs[float]
```

제네릭 클래스의 타입 매개변수에도 상한을 둘 수 있으며, 같은 방식으로 타입 매개변수에 유효한 값을 제한합니다.

## 제네릭 메서드와 제네릭 self

제네릭 메서드도 정의할 수 있습니다. 특히 `self` 매개변수도 제네릭일 수 있어, 접근 시점에 알려진 가장 정밀한 타입을 메서드가 반환할 수 있습니다. 이렇게 하면 예를 들어 설정자 메서드의 체인을 타입 검사할 수 있습니다(Python 3.12 구문).

```python
class Shape:
    def set_scale[T: Shape](self: T, scale: float) -> T:
        self.scale = scale
        return self

class Circle(Shape):
    def set_radius(self, r: float) -> 'Circle':
        self.radius = r
        return self

class Square(Shape):
    def set_width(self, w: float) -> 'Square':
        self.width = w
        return self

circle: Circle = Circle().set_scale(0.5).set_radius(2.7)
square: Square = Square().set_scale(0.5).set_width(3.2)
```

제네릭 `self`를 사용하지 않으면 마지막 두 줄을 제대로 타입 검사할 수 없습니다. `set_scale`의 반환 타입이 `set_radius`나 `set_width`를 정의하지 않는 `Shape`가 되기 때문입니다.

레거시 구문을 사용할 때는 메서드 시그니처에 (정의된 것이 있다면) 클래스 타입 매개변수와 다른 타입 변수를 사용하기만 하면 됩니다. 다음은 위 예제를 레거시 구문으로 작성한 것입니다(3.11 이하).

```python
from typing import TypeVar

T = TypeVar('T', bound='Shape')

class Shape:
    def set_scale(self: T, scale: float) -> T:
        self.scale = scale
        return self

class Circle(Shape):
    def set_radius(self, r: float) -> 'Circle':
        self.radius = r
        return self

class Square(Shape):
    def set_width(self, w: float) -> 'Square':
        self.width = w
        return self

circle: Circle = Circle().set_scale(0.5).set_radius(2.7)
square: Square = Square().set_scale(0.5).set_width(3.2)
```

다른 용도로는 복사 메서드나 역직렬화 메서드 같은 팩토리 메서드가 있습니다. 클래스 메서드에서는 `type[T]`나 [`Type[T]`](../python/library/typing.md#typing.Type "(in Python v3.15)")을 사용하여 제네릭 `cls`도 정의할 수 있습니다(Python 3.12 구문).

```python
class Friend:
    other: "Friend | None" = None

    @classmethod
    def make_pair[T: Friend](cls: type[T]) -> tuple[T, T]:
        a, b = cls(), cls()
        a.other = b
        b.other = a
        return a, b

class SuperFriend(Friend):
    pass

a, b = SuperFriend.make_pair()
```

다음은 같은 예제를 레거시 구문으로 작성한 것입니다(3.11 이하).

```python
from typing import TypeVar

T = TypeVar('T', bound='Friend')

class Friend:
    other: "Friend | None" = None

    @classmethod
    def make_pair(cls: type[T]) -> tuple[T, T]:
        a, b = cls(), cls()
        a.other = b
        b.other = a
        return a, b

class SuperFriend(Friend):
    pass

a, b = SuperFriend.make_pair()
```

제네릭 `self`가 있는 메서드를 재정의할 때는, 마찬가지로 제네릭 `self`를 반환하거나 현재 클래스의 인스턴스를 반환해야 한다는 점에 유의하세요. 후자의 경우 이후의 모든 서브클래스에서 이 메서드를 구현해야 합니다.

또한 복사 메서드나 역직렬화 메서드의 구현이 실제로 self의 타입을 반환하는지 mypy가 항상 검증할 수 있는 것은 아니라는 점에도 유의하세요. 따라서 이런 메서드 안에서는(호출하는 곳에서는 아닙니다) `Any` 타입이나 `# type: ignore` 주석을 사용하여 mypy를 잠재워야 할 수 있습니다.

Mypy는 흔한 관용구를 지원하기 위해 제네릭 self 타입을 안전하지 않은 특정 방식으로 사용하는 것을 허용합니다. 예를 들어 인자 타입에 제네릭 self 타입을 사용하는 것은 안전하지 않지만 허용됩니다(Python 3.12 구문).

```python
class Base:
    def compare[T: Base](self: T, other: T) -> bool:
        return False

class Sub(Base):
    def __init__(self, x: int) -> None:
        self.x = x

    # This is unsafe (see below) but allowed because it's
    # a common pattern and rarely causes issues in practice.
    def compare(self, other: 'Sub') -> bool:
        return self.x > other.x

b: Base = Sub(42)
b.compare(Base())  # Runtime error here: 'Base' object has no attribute 'x'
```

self 타입의 고급 사용법은 [추가 예제](more_types.md#advanced-self)를 참고하세요.

## typing.Self를 사용한 자동 self 타입

위에서 설명한 패턴은 꽤 흔하므로, mypy는 이를 더 쉽게 사용할 수 있도록 [**PEP 673**](https://peps.python.org/pep-0673/)에서 도입된 더 간단한 구문을 지원합니다. 타입 매개변수를 도입하고 `self`에 명시적 어노테이션을 사용하는 대신, 현재 클래스를 상한으로 하는 메서드 수준 타입 매개변수로 자동 변환되는 특별한 타입 `typing.Self`를 임포트할 수 있습니다. 그러면 `self`(또는 클래스 메서드의 `cls`)에 어노테이션이 필요하지 않습니다. 앞 절의 예제는 `Self`를 사용하여 더 간단하게 만들 수 있습니다.

```python
from typing import Self

class Friend:
    other: Self | None = None

    @classmethod
    def make_pair(cls) -> tuple[Self, Self]:
        a, b = cls(), cls()
        a.other = b
        b.other = a
        return a, b

class SuperFriend(Friend):
    pass

a, b = SuperFriend.make_pair()
```

명시적인 타입 매개변수를 사용하는 것보다 더 간결합니다. 또한 메서드뿐 아니라 어트리뷰트 어노테이션에도 `Self`를 사용할 수 있습니다.

참고

Python 3.11 이전 버전에서 이 기능을 사용하려면 `typing_extensions`(버전 4.0 이상)에서 `Self`를 임포트해야 합니다.

## 제네릭 타입의 변성

서브타입 관계의 관점에서 제네릭 타입에는 불변적(invariant), 공변적(covariant), 반공변적(contravariant)이라는 세 가지 주요 종류가 있습니다. 타입 `A`와 `B`가 있고 `B`가 `A`의 서브타입이라고 할 때, 이들은 다음과 같이 정의됩니다.

- 제네릭 클래스 `MyCovGen[T]`에서 `MyCovGen[B]`가 항상 `MyCovGen[A]`의 서브타입이면, 타입 변수 `T`에 대해 공변적이라고 합니다.
- 제네릭 클래스 `MyContraGen[T]`에서 `MyContraGen[A]`가 항상 `MyContraGen[B]`의 서브타입이면, 타입 변수 `T`에 대해 반공변적이라고 합니다.
- 제네릭 클래스 `MyInvGen[T]`에서 위의 어느 것도 참이 아니면, `T`에 대해 불변적이라고 합니다.

몇 가지 간단한 예로 설명하겠습니다.

```python
# We'll use these classes in the examples below
class Shape: ...
class Triangle(Shape): ...
class Square(Shape): ...
```

- [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")와 [`frozenset`](../python/builtins/stdtypes.md#frozenset "(in Python v3.15)") 같은 대부분의 불변 컨테이너 타입은 공변적입니다. 유니언 타입도 모든 유니언 항목에 대해 공변적입니다. 즉, `Triangle | int`는 `Shape | int`의 서브타입입니다.

  ```python
  def count_lines(shapes: Sequence[Shape]) -> int:
      return sum(shape.num_sides for shape in shapes)

  triangles: Sequence[Triangle]
  count_lines(triangles)  # OK

  def foo(triangle: Triangle, num: int) -> None:
      shape_or_number: Union[Shape, int]
      # a Triangle is a Shape, and a Shape is a valid Union[Shape, int]
      shape_or_number = triangle
  ```

  공변성은 비교적 직관적으로 느껴지지만, 반공변성과 불변성은 이해하기가 더 어려울 수 있습니다.
- [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")은 인자의 타입에 대해 반공변적으로 동작하는 타입의 예입니다. 즉, `Shape`가 `Triangle`의 슈퍼타입인데도 `Callable[[Shape], int]`는 `Callable[[Triangle], int]`의 서브타입입니다. 이를 이해하기 위해 다음을 살펴보세요.

  ```python
  def cost_of_paint_required(
      triangle: Triangle,
      area_calculator: Callable[[Triangle], float]
  ) -> float:
      return area_calculator(triangle) * DOLLAR_PER_SQ_FT

  # This straightforwardly works
  def area_of_triangle(triangle: Triangle) -> float: ...
  cost_of_paint_required(triangle, area_of_triangle)  # OK

  # But this works as well!
  def area_of_any_shape(shape: Shape) -> float: ...
  cost_of_paint_required(triangle, area_of_any_shape)  # OK
  ```

  `cost_of_paint_required`에는 삼각형의 넓이를 계산할 수 있는 콜러블이 필요합니다. 삼각형뿐 아니라 임의 도형의 넓이를 계산할 수 있는 콜러블을 주어도 모든 것이 여전히 작동합니다.
- `list`는 불변적인 제네릭 타입입니다. 단순하게 생각하면 위의 [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")처럼 공변적일 것 같지만, 다음 코드를 살펴보세요.

  ```python
  class Circle(Shape):
      # The rotate method is only defined on Circle, not on Shape
      def rotate(self): ...

  def add_one(things: list[Shape]) -> None:
      things.append(Shape())

  my_circles: list[Circle] = []
  add_one(my_circles)     # This may appear safe, but...
  my_circles[0].rotate()  # ...this will fail, since my_circles[0] is now a Shape, not a Circle
  ```

  불변적인 타입의 또 다른 예는 `dict`입니다. 대부분의 가변 컨테이너는 불변적입니다.

제네릭에 Python 3.12 구문을 사용하면 mypy가 각 클래스 타입 변수에 대해 가장 유연한 변성을 자동으로 추론합니다. 다음에서 `Box`는 공변적으로 추론됩니다.

```python
class Box[T]:  # this type is implicitly covariant
    def __init__(self, content: T) -> None:
        self._content = content

    def get_content(self) -> T:
        return self._content

def look_into(box: Box[Shape]): ...

my_box = Box(Square())
look_into(my_box)  # OK, but mypy would complain here for an invariant type
```

여기서 `_content`의 밑줄 접두사는 중요합니다. 밑줄 접두사가 없으면 어트리뷰트가 공개된 가변 어트리뷰트로 이해되므로 클래스가 불변적이 됩니다(다른 대부분의 문맥에서는 밑줄 하나로 된 접두사가 mypy에 특별한 의미가 없습니다). 어트리뷰트를 `Final`로 선언하면 클래스를 여전히 공변적으로 만들 수 있습니다.

```python
from typing import Final

class Box[T]:  # this type is implicitly covariant
    def __init__(self, content: T) -> None:
        self.content: Final = content

    def get_content(self) -> T:
        return self.content
```

레거시 구문을 사용할 때 mypy는 기본적으로 모든 사용자 정의 제네릭이 불변적이라고 가정합니다. 주어진 제네릭 클래스를 공변적이거나 반공변적이라고 선언하려면, 특별한 키워드 인자 `covariant`나 `contravariant`로 정의한 타입 변수를 사용하세요. 예를 들면 다음과 같습니다(Python 3.11 이하).

```python
from typing import Generic, TypeVar

T_co = TypeVar('T_co', covariant=True)

class Box(Generic[T_co]):  # this type is declared covariant
    def __init__(self, content: T_co) -> None:
        self._content = content

    def get_content(self) -> T_co:
        return self._content

def look_into(box: Box[Shape]): ...

my_box = Box(Square())
look_into(my_box)  # OK, but mypy would complain here for an invariant type
```

## 값이 제약된 타입 변수

기본적으로 타입 변수는 어떤 타입으로든, 정확히는 상한(기본값은 `object`)의 서브타입인 어떤 타입으로든 바뀔 수 있습니다. 그러나 몇 가지 특정 타입만 값으로 가질 수 있는 타입 변수가 유용할 때도 있습니다. 전형적인 예는 `str`과 `bytes` 값만 가질 수 있는 타입 변수입니다. 이를 사용하면 두 문자열이나 두 bytes 객체를 연결할 수 있지만 다른 인자 타입으로는 호출할 수 없는 함수를 정의할 수 있습니다(Python 3.12 구문).

```python
def concat[S: (str, bytes)](x: S, y: S) -> S:
    return x + y

concat('a', 'b')    # Okay
concat(b'a', b'b')  # Okay
concat(1, 2)        # Error!
```

레거시 구문으로도 같은 일을 할 수 있습니다(Python 3.11 이하).

```python
from typing import TypeVar

AnyStr = TypeVar('AnyStr', str, bytes)

def concat(x: AnyStr, y: AnyStr) -> AnyStr:
    return x + y
```

어느 구문을 사용하든 이런 타입 변수를 값이 제약된 타입 변수(value-constrained type variable)라고 합니다(허용되는 타입은 런타임에 `TypeVar.__constraints__`로 접근할 수 있습니다). 중요한 점은 유니언 타입과 다르다는 것입니다. `str`과 `bytes`의 조합은 허용되지 않습니다.

```python
concat('string', b'bytes')   # Error!
```

이 경우 문자열과 bytes 객체를 연결할 수는 없으므로 정확히 원하는 동작입니다! 유니언 타입을 사용하려고 했다면 타입 검사기가 이 가능성에 대해 불평했을 것입니다.

```python
def union_concat(x: str | bytes, y: str | bytes) -> str | bytes:
    return x + y  # Error: can't concatenate str and bytes
```

또 다른 흥미로운 특수 사례는 `str`의 서브타입으로 `concat()`을 호출하는 경우입니다.

```python
class S(str): pass

ss = concat(S('foo'), S('bar'))
reveal_type(ss)  # Revealed type is "builtins.str"
```

`ss`의 타입이 `S`일 것이라고 예상할 수 있지만 실제 타입은 `str`입니다. 서브타입은 타입 변수에 유효한 값 중 하나, 이 경우에는 `str`로 승격됩니다.

따라서 이는 `str | bytes`를 상한으로 사용하는 것과 미묘하게 다릅니다. 상한을 사용하면 반환 타입이 `S`가 됩니다([상한이 있는 타입 변수](#type-variable-upper-bound) 참고). 위 예제에서 `concat`은 실제로 `str` 인스턴스를 반환하므로 `concat`에는 값 제약을 사용하는 것이 올바릅니다.

```python
>>> print(type(ss))
<class 'str'>
```

제네릭 클래스를 정의할 때도 가능한 값의 집합이 제한된 타입 변수를 사용할 수 있습니다. 예를 들어 [`re.compile()`](../python/library/re.md#re.compile "(in Python v3.15)")의 반환 값에는 [`Pattern[S]`](../python/library/typing.md#typing.Pattern "(in Python v3.15)") 타입이 사용되며, 여기서 `S`는 `str`이나 `bytes`일 수 있습니다. 정규식은 문자열 패턴이나 bytes 패턴을 기반으로 할 수 있습니다.

타입 변수는 값 제약과 상한을 동시에 가질 수 없습니다.

[`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")에서 임포트한 [`AnyStr`](../python/library/typing.md#typing.AnyStr "(in Python v3.15)")을 마주칠 수 있습니다. 이 기능은 이제 사용 중단되었지만, 위에서 정의한 `AnyStr`과 의미가 같습니다.

## 데코레이터 선언하기

데코레이터는 보통 함수를 인자로 받아 다른 함수를 반환하는 함수입니다. 이 동작을 타입으로 기술하는 것은 조금 까다로울 수 있습니다. 여기서는 타입 변수와 *매개변수 명세(parameter specification)*라는 특별한 종류의 타입 변수를 사용하여 기술하는 방법을 보여 줍니다.

아직 타입 어노테이션이 없는 다음 데코레이터가 있다고 합시다. 이 데코레이터는 원래 함수의 시그니처를 유지하며, 데코레이트된 함수의 이름을 출력하기만 합니다.

```python
def printing_decorator(func):
    def wrapper(*args, **kwds):
        print("Calling", func)
        return func(*args, **kwds)
    return wrapper
```

이를 사용하여 `add_forty_two` 함수를 데코레이트할 수 있습니다.

```python
# A decorated function.
@printing_decorator
def add_forty_two(value: int) -> int:
    return value + 42

a = add_forty_two(3)
```

`printing_decorator`에는 타입 어노테이션이 없으므로 다음은 타입 검사되지 않습니다.

```python
reveal_type(a)        # Revealed type is "Any"
add_forty_two('foo')  # No type checker error :(
```

안타까운 상황입니다! `--strict`로 실행하면 mypy가 이 사실을 알려 주기까지 합니다: `Untyped decorator makes function "add_forty_two" untyped`

mypy에서 클래스 데코레이터는 함수 데코레이터와 다르게 처리된다는 점에 유의하세요. 클래스를 데코레이트하면 데코레이터의 타입 어노테이션이 불완전하더라도 클래스의 타입이 지워지지 않습니다.

데코레이터에는 다음과 같이 어노테이션을 달 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Callable
from typing import Any, cast

# A decorator that preserves the signature.
def printing_decorator[F: Callable[..., Any]](func: F) -> F:
    def wrapper(*args, **kwds):
        print("Calling", func)
        return func(*args, **kwds)
    return cast(F, wrapper)

@printing_decorator
def add_forty_two(value: int) -> int:
    return value + 42

a = add_forty_two(3)
reveal_type(a)      # Revealed type is "builtins.int"
add_forty_two('x')  # Argument 1 to "add_forty_two" has incompatible type "str"; expected "int"
```

다음은 레거시 구문(Python 3.11 이하)을 사용한 예입니다.

```python
from collections.abc import Callable
from typing import Any, TypeVar, cast

F = TypeVar('F', bound=Callable[..., Any])

# A decorator that preserves the signature.
def printing_decorator(func: F) -> F:
    def wrapper(*args, **kwds):
        print("Calling", func)
        return func(*args, **kwds)
    return cast(F, wrapper)

@printing_decorator
def add_forty_two(value: int) -> int:
    return value + 42

a = add_forty_two(3)
reveal_type(a)      # Revealed type is "builtins.int"
add_forty_two('x')  # Argument 1 to "add_forty_two" has incompatible type "str"; expected "int"
```

여기에는 아직 몇 가지 단점이 있습니다. 첫째, `wrapper()`의 시그니처가 `func`와 같다고 mypy를 납득시키려면 안전하지 않은 [`cast()`](../python/library/typing.md#typing.cast "(in Python v3.15)")를 사용해야 합니다([캐스트](type_narrowing.md#casts) 참고).

둘째, `wrapper()` 함수가 엄밀하게 타입 검사되지 않습니다. 다만 래퍼 함수는 보통 작아서 큰 문제가 되지 않습니다. `printing_decorator()`의 `return` 문에서 [`cast()`](../python/library/typing.md#typing.cast "(in Python v3.15)")를 호출하는 이유이기도 합니다.

그러나 `**P`로 도입하는 매개변수 명세를 사용하면 더 충실한 타입 어노테이션을 작성할 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Callable

def printing_decorator[**P, T](func: Callable[P, T]) -> Callable[P, T]:
    def wrapper(*args: P.args, **kwds: P.kwargs) -> T:
        print("Calling", func)
        return func(*args, **kwds)
    return wrapper
```

레거시 구문에서도 [`ParamSpec`](../python/library/typing.md#typing.ParamSpec "(in Python v3.15)")을 사용하여 같은 일을 할 수 있습니다(Python 3.11 이하).

```python
from collections.abc import Callable
from typing import TypeVar
from typing_extensions import ParamSpec

P = ParamSpec('P')
T = TypeVar('T')

def printing_decorator(func: Callable[P, T]) -> Callable[P, T]:
    def wrapper(*args: P.args, **kwds: P.kwargs) -> T:
        print("Calling", func)
        return func(*args, **kwds)
    return wrapper
```

매개변수 명세를 사용하면 입력 함수의 시그니처를 바꾸는 데코레이터도 기술할 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Callable

# We reuse 'P' in the return type, but replace 'T' with 'str'
def stringify[**P, T](func: Callable[P, T]) -> Callable[P, str]:
    def wrapper(*args: P.args, **kwds: P.kwargs) -> str:
        return str(func(*args, **kwds))
    return wrapper

 @stringify
 def add_forty_two(value: int) -> int:
     return value + 42

 a = add_forty_two(3)
 reveal_type(a)      # Revealed type is "builtins.str"
 add_forty_two('x')  # error: Argument 1 to "add_forty_two" has incompatible type "str"; expected "int"
```

다음은 위 예제를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from collections.abc import Callable
from typing import TypeVar
from typing_extensions import ParamSpec

P = ParamSpec('P')
T = TypeVar('T')

# We reuse 'P' in the return type, but replace 'T' with 'str'
def stringify(func: Callable[P, T]) -> Callable[P, str]:
    def wrapper(*args: P.args, **kwds: P.kwargs) -> str:
        return str(func(*args, **kwds))
    return wrapper
```

데코레이터에서 인자를 삽입할 수도 있습니다(Python 3.12 구문).

```python
from collections.abc import Callable
from typing import Concatenate

def printing_decorator[**P, T](func: Callable[P, T]) -> Callable[Concatenate[str, P], T]:
    def wrapper(msg: str, /, *args: P.args, **kwds: P.kwargs) -> T:
        print("Calling", func, "with", msg)
        return func(*args, **kwds)
    return wrapper

@printing_decorator
def add_forty_two(value: int) -> int:
    return value + 42

a = add_forty_two('three', 3)
```

다음은 같은 함수를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from collections.abc import Callable
from typing import TypeVar
from typing_extensions import Concatenate, ParamSpec

P = ParamSpec('P')
T = TypeVar('T')

def printing_decorator(func: Callable[P, T]) -> Callable[Concatenate[str, P], T]:
    def wrapper(msg: str, /, *args: P.args, **kwds: P.kwargs) -> T:
        print("Calling", func, "with", msg)
        return func(*args, **kwds)
    return wrapper
```

### 데코레이터 팩토리

인자를 받아 데코레이터를 반환하는 함수(2차 데코레이터라고도 합니다)도 마찬가지로 제네릭으로 지원합니다(Python 3.12 구문).

```python
from collections.abc import Callable
from typing import Any

def route[F: Callable[..., Any]](url: str) -> Callable[[F], F]:
    ...

@route(url='/')
def index(request: Any) -> str:
    return 'Hello world'
```

`F`는 반환 타입에서만 사용되므로, mypy는 `F`가 `route` 자체를 제네릭으로 만드는 것이 아니라 `route`의 `Callable` 반환 값을 제네릭으로 만드는 데 사용된다고 추론합니다. Python에는 `F`가 반환 값에만 바인딩된다고 표시하는 명시적인 구문이 없습니다.

다음은 레거시 구문(Python 3.11 이하)을 사용한 예입니다.

```python
from collections.abc import Callable
from typing import Any, TypeVar

F = TypeVar('F', bound=Callable[..., Any])

def route(url: str) -> Callable[[F], F]:
    ...

@route(url='/')
def index(request: Any) -> str:
    return 'Hello world'
```

때로는 같은 데코레이터가 괄호 없는 호출과 인자가 있는 호출을 모두 지원합니다. [`@overload`](../python/library/typing.md#typing.overload "(in Python v3.15)")와 결합하면 이를 구현할 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Callable
from typing import Any, overload

# Bare decorator usage
@overload
def atomic[F: Callable[..., Any]](func: F, /) -> F: ...
# Decorator with arguments
@overload
def atomic[F: Callable[..., Any]](*, savepoint: bool = True) -> Callable[[F], F]: ...

# Implementation
def atomic(func: Callable[..., Any] | None = None, /, *, savepoint: bool = True):
    def decorator(func: Callable[..., Any]):
        ...  # Code goes here
    if __func is not None:
        return decorator(__func)
    else:
        return decorator

# Usage
@atomic
def func1() -> None: ...

@atomic(savepoint=False)
def func2() -> None: ...
```

다음은 예제의 데코레이터를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from collections.abc import Callable
from typing import Any, Optional, TypeVar, overload

F = TypeVar('F', bound=Callable[..., Any])

# Bare decorator usage
@overload
def atomic(func: F, /) -> F: ...
# Decorator with arguments
@overload
def atomic(*, savepoint: bool = True) -> Callable[[F], F]: ...

# Implementation
def atomic(func: Optional[Callable[..., Any]] = None, /, *, savepoint: bool = True):
    ...  # Same as above
```

## 제네릭 프로토콜

Mypy는 제네릭 프로토콜을 지원합니다([프로토콜과 구조적 서브타이핑](protocols.md#protocol-types)도 참고하세요). [`Iterable[T]`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")처럼 [미리 정의된 프로토콜](protocols.md#predefined-protocols) 중 여러 개가 제네릭이며, 추가로 제네릭 프로토콜을 정의할 수 있습니다. 제네릭 프로토콜은 대부분 제네릭 클래스의 일반 규칙을 따릅니다. 예는 다음과 같습니다(Python 3.12 구문).

```python
from typing import Protocol

class Box[T](Protocol):
    content: T

def do_stuff(one: Box[str], other: Box[bytes]) -> None:
    ...

class StringWrapper:
    def __init__(self, content: str) -> None:
        self.content = content

class BytesWrapper:
    def __init__(self, content: bytes) -> None:
        self.content = content

do_stuff(StringWrapper('one'), BytesWrapper(b'other'))  # OK

x: Box[float] = ...
y: Box[int] = ...
x = y  # Error -- Box is invariant
```

다음은 위 예제의 `Box` 정의를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from typing import Protocol, TypeVar

T = TypeVar('T')

class Box(Protocol[T]):
    content: T
```

레거시 구문을 사용할 때는 [**PEP 544: Generic protocols**](https://peps.python.org/pep-0544/#generic-protocols)에 따라 `class ClassName(Protocol[T])`를 `class ClassName(Protocol, Generic[T])`의 줄임 표현으로 사용할 수 있습니다. 이 형태는 레거시 구문을 사용할 때만 유효합니다.

레거시 구문을 사용할 때는 제네릭 프로토콜과 일반 제네릭 클래스 사이에 중요한 차이가 있습니다. mypy는 프로토콜에서 선언된 제네릭 타입 변수의 변성이 프로토콜 정의에서 사용되는 방식과 일치하는지 검사합니다. 다음 예제의 프로토콜은 거부됩니다. 타입 변수 `T`가 반환 타입으로 공변적으로 사용되는데 타입 변수는 불변적이기 때문입니다.

```python
from typing import Protocol, TypeVar

T = TypeVar('T')

class ReadOnlyBox(Protocol[T]):  # error: Invariant type variable "T" used in protocol where covariant one is expected
    def content(self) -> T: ...
```

다음 예제는 공변적인 타입 변수를 올바르게 사용합니다.

```python
from typing import Protocol, TypeVar

T_co = TypeVar('T_co', covariant=True)

class ReadOnlyBox(Protocol[T_co]):  # OK
    def content(self) -> T_co: ...

ax: ReadOnlyBox[float] = ...
ay: ReadOnlyBox[int] = ...
ax = ay  # OK -- ReadOnlyBox is covariant
```

변성에 대한 자세한 내용은 [제네릭 타입의 변성](#variance-of-generics)를 참고하세요.

제네릭 프로토콜은 재귀적일 수도 있습니다. 예는 다음과 같습니다(Python 3.12 구문).

```python
class Linked[T](Protocol):
    val: T
    def next(self) -> 'Linked[T]': ...

class L:
    val: int
    def next(self) -> 'L': ...

def last(seq: Linked[T]) -> T: ...

result = last(L())
reveal_type(result)  # Revealed type is "builtins.int"
```

다음은 레거시 구문을 사용한 `Linked`의 정의입니다(Python 3.11 이하).

```python
from typing import TypeVar

T = TypeVar('T')

class Linked(Protocol[T]):
    val: T
    def next(self) -> 'Linked[T]': ...
```

## 제네릭 타입 별칭

타입 별칭은 제네릭일 수 있습니다. 이 경우 두 가지 방법으로 사용할 수 있습니다. 첫째, 첨자를 붙인 별칭은 타입 변수를 대입한 원래 타입과 동등합니다. 둘째, 첨자를 붙이지 않은 별칭은 타입 매개변수를 `Any`로 바꾼 원래 타입으로 취급됩니다.

제네릭 타입 별칭을 정의할 때는 Python 3.12에서 도입된 `type` 문을 사용합니다(제네릭이 아닌 타입 별칭도 지원합니다).

```python
from collections.abc import Callable, Iterable

type TInt[S] = tuple[int, S]
type UInt[S] = S | int
type CBack[S] = Callable[..., S]

def response(query: str) -> UInt[str]:  # Same as str | int
    ...
def activate[S](cb: CBack[S]) -> S:        # Same as Callable[..., S]
    ...
table_entry: TInt  # Same as tuple[int, Any]

type Vec[T: (int, float, complex)] = Iterable[tuple[T, T]]

def inproduct[T: (int, float, complex)](v: Vec[T]) -> T:
    return sum(x*y for x, y in v)

def dilate[T: (int, float, complex)](v: Vec[T], scale: T) -> Vec[T]:
    return ((x * scale, y * scale) for x, y in v)

v1: Vec[int] = []      # Same as Iterable[tuple[int, int]]
v2: Vec = []           # Same as Iterable[tuple[Any, Any]]
v3: Vec[int, int] = [] # Error: Invalid alias, too many type arguments!
```

`TypeVar`에 의존하는 레거시 구문도 있습니다. 이때 타입 인자의 개수는 제네릭 타입 별칭 정의에 있는 자유 타입 변수의 개수와 일치해야 합니다. 타입 변수가 그것을 둘러싼 클래스나 함수의 타입 매개변수가 아니면 자유 타입 변수입니다. 예는 다음과 같습니다([**PEP 484: Type aliases**](https://peps.python.org/pep-0484/#type-aliases)를 따름, Python 3.11 이하).

```python
from typing import TypeVar, Iterable, Union, Callable

S = TypeVar('S')

TInt = tuple[int, S]  # 1 type parameter, since only S is free
UInt = Union[S, int]
CBack = Callable[..., S]

def response(query: str) -> UInt[str]:  # Same as Union[str, int]
    ...
def activate(cb: CBack[S]) -> S:        # Same as Callable[..., S]
    ...
table_entry: TInt  # Same as tuple[int, Any]

T = TypeVar('T', int, float, complex)

Vec = Iterable[tuple[T, T]]

def inproduct(v: Vec[T]) -> T:
    return sum(x*y for x, y in v)

def dilate(v: Vec[T], scale: T) -> Vec[T]:
    return ((x * scale, y * scale) for x, y in v)

v1: Vec[int] = []      # Same as Iterable[tuple[int, int]]
v2: Vec = []           # Same as Iterable[tuple[Any, Any]]
v3: Vec[int, int] = [] # Error: Invalid alias, too many type arguments!
```

타입 별칭은 다른 이름과 마찬가지로 모듈에서 임포트할 수 있습니다. 별칭이 다른 별칭을 대상으로 할 수도 있지만, 별칭의 복잡한 체인을 만드는 것은 권장하지 않습니다. 코드 가독성을 해쳐 별칭을 사용하는 목적이 무색해지기 때문입니다. 예는 다음과 같습니다(Python 3.12 구문).

```python
from example1 import AliasType
from example2 import Vec

# AliasType and Vec are type aliases (Vec as defined above)

def fun() -> AliasType:
    ...

type OIntVec = Vec[int] | None
```

`type` 문으로 정의한 타입 별칭은 기반 클래스로 유효하지 않으며, 인스턴스를 만드는 데 사용할 수 없습니다.

```python
from example1 import AliasType
from example2 import Vec

# AliasType and Vec are type aliases (Vec as defined above)

class NewVec[T](Vec[T]):  # Error: not valid as base class
    ...

x = AliasType()  # Error: can't be used to create instances
```

다음은 레거시 구문을 사용한 예제입니다(Python 3.11 이하).

```python
from typing import TypeVar, Generic, Optional
from example1 import AliasType
from example2 import Vec

# AliasType and Vec are type aliases (Vec as defined above)

def fun() -> AliasType:
    ...

OIntVec = Optional[Vec[int]]

T = TypeVar('T')

# Old-style type aliases can be used as base classes and you can
# construct instances using them

class NewVec(Vec[T]):
    ...

x = AliasType()

for i, j in NewVec[int]():
    ...
```

제네릭 별칭에서 타입 변수의 상한이나 값 제약을 사용하면 제네릭 클래스와 함수에서와 같은 효과가 있습니다.

## 새 구문과 이전 구문의 차이

명백한 구문상의 차이 외에도, 제네릭 클래스, 함수, 타입 별칭에 대한 새 구문(Python 3.12 이상)과 이전 구문 사이에는 몇 가지 주목할 만한 차이가 있습니다.

> - 이전 구문으로 정의한 타입 변수는 런타임에 이를 둘러싼 네임스페이스에 정의를 만들지만, 새 구문으로 정의한 타입 변수는 이를 사용하는 클래스, 함수, 타입 변수 안에서만 정의됩니다.
> - 이전 구문을 사용하면 타입 변수 정의를 공유할 수 있지만, 새 구문은 이를 지원하지 않습니다.
> - 새 구문을 사용하면 클래스 타입 변수의 변성이 항상 추론됩니다.
> - 새 구문으로 정의한 타입 별칭에는 문자열 리터럴로 이스케이프하지 않고도 전방 참조와 재귀 참조를 넣을 수 있습니다. 타입 변수의 상한과 제약도 마찬가지입니다.
> - 새 구문에서는 정의에 타입 매개변수에 대한 참조가 없는 제네릭 별칭을 정의할 수 있습니다. 적어도 타입 별칭을 조건부로 정의할 때는 가끔 유용합니다.
> - 이전 구문으로 정의한 별칭과 달리, 새 구문으로 정의한 타입 별칭은 기반 클래스로 사용할 수 없고 인스턴스를 만드는 데도 사용할 수 없습니다.

## 제네릭 클래스의 내부

제네릭 클래스를 인덱싱하면 런타임에 무슨 일이 일어나는지 궁금할 수 있습니다. 인덱싱은 원래 클래스에 대한 *제네릭 별칭(generic alias)*을 반환하며, 이를 인스턴스화하면 원래 클래스의 인스턴스를 반환합니다(Python 3.12 구문).

```python
>>> class Stack[T]: ...
>>> Stack
__main__.Stack
>>> Stack[int]
__main__.Stack[int]
>>> instance = Stack[int]()
>>> instance.__class__
__main__.Stack
```

다음은 같은 예제를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
>>> from typing import TypeVar, Generic
>>> T = TypeVar('T')
>>> class Stack(Generic[T]): ...
>>> Stack
__main__.Stack
>>> Stack[int]
__main__.Stack[int]
>>> instance = Stack[int]()
>>> instance.__class__
__main__.Stack
```

제네릭 별칭은 실제 클래스와 비슷하게 인스턴스화하거나 서브클래싱할 수 있지만, 위 예제는 타입 변수가 런타임에 지워진다는 것을 보여 줍니다. 제네릭 `Stack` 인스턴스는 일반적인 Python 객체일 뿐이며, `__class_getitem__`을 사용하여 인덱싱 연산자를 오버로드하는 `Generic` 기반 클래스를 제외하면 제네릭이라고 해서 추가적인 런타임 부담이나 마법이 있는 것은 아닙니다. 새 구문을 사용할 때도 `typing.Generic`은 암시적인 기반 클래스로 포함됩니다.

```python
>>> class Stack[T]: ...
>>> Stack.mro()
[<class '__main__.Stack'>, <class 'typing.Generic'>, <class 'object'>]
```

Python 3.8 이하에서는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)"), [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 등의 내장 타입이 인덱싱을 지원하지 않습니다. 그래서 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈에 [`List`](../python/library/typing.md#typing.List "(in Python v3.15)"), [`Dict`](../python/library/typing.md#typing.Dict "(in Python v3.15)") 같은 별칭이 있습니다. 이 별칭을 인덱싱하면, 더 최근 Python 버전에서 대상 클래스를 직접 인덱싱하여 만든 제네릭 별칭과 비슷한 제네릭 별칭을 얻습니다.

```python
>>> # Prefer the 'list[int]' syntax
>>> from typing import List
>>> List[int]
typing.List[int]
```

`typing`의 제네릭 별칭은 대응하는 내장 클래스와 달리 인스턴스 생성을 지원하지 않는다는 점에 유의하세요.

```python
>>> list[int]()
[]
>>> from typing import List
>>> List[int]()
Traceback (most recent call last):
...
TypeError: Type List cannot be instantiated; use list() instead
```
