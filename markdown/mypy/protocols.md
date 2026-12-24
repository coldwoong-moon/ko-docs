<!-- 원문: https://mypy.readthedocs.io/en/stable/protocols.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 프로토콜과 구조적 서브타이핑

Python 타입 시스템은 두 객체가 타입으로서 호환되는지 결정하는 두 가지 방법, 즉 명목적 서브타이핑과 구조적 서브타이핑을 지원합니다.

*명목적(nominal)* 서브타이핑은 엄격하게 클래스 계층 구조를 기반으로 합니다. `Dog` 클래스가 `Animal` 클래스를 상속하면 `Dog`는 `Animal`의 서브타입입니다. `Animal` 인스턴스가 필요한 곳에 `Dog` 인스턴스를 사용할 수 있습니다. Python의 타입 시스템은 주로 이 형태의 서브타이핑을 사용합니다. 이해하기 쉽고, 명확하고 간결한 오류 메시지를 만들며, 클래스 계층 구조를 기반으로 하는 기본 [`isinstance`](../python/builtins/functions.md#isinstance "(in Python v3.15)") 검사의 작동 방식과도 일치하기 때문입니다.

*구조적(structural)* 서브타이핑은 객체로 수행할 수 있는 연산을 기반으로 합니다. `Dog` 클래스가 `Animal` 클래스의 모든 어트리뷰트와 메서드를 호환되는 타입으로 가지고 있으면, `Dog`는 `Animal`의 구조적 서브타입입니다.

구조적 서브타이핑은 Python 프로그래머에게 잘 알려진 덕 타이핑의 정적 버전으로 볼 수 있습니다. Python의 프로토콜과 구조적 서브타이핑의 자세한 명세는 [**PEP 544**](https://peps.python.org/pep-0544/)를 참고하세요.

## 미리 정의된 프로토콜

[`collections.abc`](../python/library/collections.abc.md#module-collections.abc "(in Python v3.15)"), [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")과 그 밖의 표준 라이브러리 모듈은 [`Iterable[T]`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")처럼 흔히 쓰이는 Python 프로토콜에 대응하는 여러 프로토콜 클래스를 정의합니다. 클래스가 알맞은 [`__iter__`](../python/reference/datamodel.md#object.__iter__ "(in Python v3.15)") 메서드를 정의하면, mypy는 그 클래스가 이터러블 프로토콜을 구현하며 [`Iterable[T]`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")과 호환된다는 것을 이해합니다. 예를 들어 아래의 `IntList`는 `int` 값에 대한 이터러블입니다.

```python
from __future__ import annotations

from collections.abc import Iterator, Iterable

class IntList:
    def __init__(self, value: int, next: IntList | None) -> None:
        self.value = value
        self.next = next

    def __iter__(self) -> Iterator[int]:
        current = self
        while current:
            yield current.value
            current = current.next

def print_numbered(items: Iterable[int]) -> None:
    for n, x in enumerate(items):
        print(n + 1, x)

x = IntList(3, IntList(5, None))
print_numbered(x)  # OK
print_numbered([4, 5])  # Also OK
```

[미리 정의된 프로토콜 레퍼런스](#predefined-protocols-reference)에는 [`collections.abc`](../python/library/collections.abc.md#module-collections.abc "(in Python v3.15)")와 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")에 정의된 여러 프로토콜과, 각 프로토콜을 구현하기 위해 정의해야 하는 메서드의 시그니처가 나열되어 있습니다.

참고

`typing`에는 [`Iterable[T]`](../python/library/typing.md#typing.Iterable "(in Python v3.15)")처럼 [`collections.abc`](../python/library/collections.abc.md#module-collections.abc "(in Python v3.15)")에 정의된 프로토콜과 ABC에 대한 사용 중단된 별칭도 들어 있습니다.

## 간단한 사용자 정의 프로토콜

특별한 `Protocol` 클래스를 상속하여 자신만의 프로토콜 클래스를 정의할 수 있습니다.

```python
from collections.abc import Iterable
from typing import Protocol

class SupportsClose(Protocol):
    # Empty method body (explicit '...')
    def close(self) -> None: ...

class Resource:  # No SupportsClose base class!

    def close(self) -> None:
       self.resource.release()

    # ... other methods ...

def close_all(items: Iterable[SupportsClose]) -> None:
    for item in items:
        item.close()

close_all([Resource(), open('some/file')])  # OK
```

`Resource`는 호환되는 `close` 메서드를 정의하므로 `SupportsClose` 프로토콜의 서브타입입니다. [`open()`](../python/builtins/functions.md#open "(in Python v3.15)")이 반환하는 일반 파일 객체도 `close()`를 지원하므로 마찬가지로 이 프로토콜과 호환됩니다.

## 서브프로토콜 정의와 프로토콜 서브클래싱

서브프로토콜을 정의할 수도 있습니다. 다중 상속을 사용하여 기존 프로토콜을 확장하고 병합할 수 있습니다. 예는 다음과 같습니다.

```python
# ... continuing from the previous example

class SupportsRead(Protocol):
    def read(self, amount: int) -> bytes: ...

class TaggedReadableResource(SupportsClose, SupportsRead, Protocol):
    label: str

class AdvancedResource(Resource):
    def __init__(self, label: str) -> None:
        self.label = label

    def read(self, amount: int) -> bytes:
        # some implementation
        ...

resource: TaggedReadableResource
resource = AdvancedResource('handle with care')  # OK
```

기존 프로토콜을 상속한다고 해서 서브클래스가 자동으로 프로토콜이 되는 것은 아니라는 점에 유의하세요. 주어진 프로토콜(들)을 구현하는 일반(프로토콜이 아닌) 클래스나 ABC가 만들어질 뿐입니다. 프로토콜을 정의하려면 항상 `Protocol` 기반 클래스가 명시적으로 있어야 합니다.

```python
class NotAProtocol(SupportsClose):  # This is NOT a protocol
    new_attr: int

class Concrete:
   new_attr: int = 0

   def close(self) -> None:
       ...

# Error: nominal subtyping used by default
x: NotAProtocol = Concrete()  # Error!
```

프로토콜에 메서드의 기본 구현을 포함할 수도 있습니다. 이런 프로토콜을 명시적으로 서브클래싱하면 기본 구현을 상속받을 수 있습니다.

프로토콜을 기반 클래스로 명시하는 것은 클래스가 특정 프로토콜을 구현한다는 것을 문서화하는 방법이기도 하며, 클래스 구현이 실제로 프로토콜과 호환되는지 mypy가 검증하도록 강제합니다. 특히 어트리뷰트의 값이나 메서드 본문을 생략하면 암시적으로 추상이 됩니다.

```python
class SomeProto(Protocol):
    attr: int  # Note, no right hand side
    def method(self) -> str: ...  # Literally just ... here

class ExplicitSubclass(SomeProto):
    pass

ExplicitSubclass()  # error: Cannot instantiate abstract class 'ExplicitSubclass'
                    # with abstract attributes 'attr' and 'method'
```

마찬가지로 프로토콜 인스턴스에 명시적으로 할당하는 것은 클래스가 프로토콜을 구현하는지 검증하도록 타입 검사기에 요청하는 방법이 될 수 있습니다.

```python
_proto: SomeProto = cast(ExplicitSubclass, None)
```

## 프로토콜 어트리뷰트의 불변성

프로토콜에서 흔히 겪는 문제는 프로토콜 어트리뷰트가 불변적(invariant)이라는 점입니다. 예를 들면 다음과 같습니다.

```python
class Box(Protocol):
      content: object

class IntBox:
      content: int

def takes_box(box: Box) -> None: ...

takes_box(IntBox())  # error: Argument 1 to "takes_box" has incompatible type "IntBox"; expected "Box"
                     # note:  Following member(s) of "IntBox" have conflicts:
                     # note:      content: expected "object", got "int"
```

이는 `Box`가 `content`를 가변 어트리뷰트로 정의하기 때문입니다. 이것이 왜 문제인지는 다음과 같습니다.

```python
def takes_box_evil(box: Box) -> None:
    box.content = "asdf"  # This is bad, since box.content is supposed to be an object

my_int_box = IntBox()
takes_box_evil(my_int_box)
my_int_box.content + 1  # Oops, TypeError!
```

`Box` 프로토콜에서 `@property`를 사용하여 `content`를 읽기 전용으로 선언하면 고칠 수 있습니다.

```python
class Box(Protocol):
    @property
    def content(self) -> object: ...

class IntBox:
    content: int

def takes_box(box: Box) -> None: ...

takes_box(IntBox(42))  # OK
```

## 재귀적 프로토콜

프로토콜은 재귀적(자기 참조)일 수 있고 상호 재귀적일 수도 있습니다. 이는 트리나 연결 리스트 같은 추상 재귀 컬렉션을 선언할 때 유용합니다.

```python
from __future__ import annotations

from typing import Protocol

class TreeLike(Protocol):
    value: int

    @property
    def left(self) -> TreeLike | None: ...

    @property
    def right(self) -> TreeLike | None: ...

class SimpleTree:
    def __init__(self, value: int) -> None:
        self.value = value
        self.left: SimpleTree | None = None
        self.right: SimpleTree | None = None

root: TreeLike = SimpleTree(0)  # OK
```

## 프로토콜과 함께 isinstance() 사용하기

프로토콜 클래스에 `@runtime_checkable` 클래스 데코레이터를 붙이면 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")와 함께 사용할 수 있습니다. 이 데코레이터는 런타임 구조 검사에 대한 기초적인 지원을 추가합니다.

```python
from typing import Protocol, runtime_checkable

@runtime_checkable
class Portable(Protocol):
    handles: int

class Mug:
    def __init__(self) -> None:
        self.handles = 1

def use(handles: int) -> None: ...

mug = Mug()
if isinstance(mug, Portable):  # Works at runtime!
   use(mug.handles)
```

[`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")는 [`Iterable`](../python/library/typing.md#typing.Iterable "(in Python v3.15)")처럼 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")에 있는 [미리 정의된 프로토콜](#predefined-protocols)에서도 작동합니다.

경고

프로토콜에 대한 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")는 런타임에 완전히 안전하지는 않습니다. 예를 들어 메서드의 시그니처는 검사하지 않습니다. 런타임 구현은 모든 프로토콜 멤버가 존재하는지만 검사할 뿐, 올바른 타입인지는 검사하지 않습니다. 프로토콜에 대한 [`issubclass()`](../python/builtins/functions.md#issubclass "(in Python v3.15)")는 메서드의 존재 여부만 검사합니다.

참고

프로토콜에 대한 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")는 놀랄 만큼 느릴 수도 있습니다. 많은 경우 [`hasattr()`](../python/builtins/functions.md#hasattr "(in Python v3.15)")로 어트리뷰트의 존재 여부를 검사하는 편이 더 낫습니다.

## 콜백 프로토콜

프로토콜을 사용하면 가변 인자, 오버로드, 복잡한 제네릭 콜백처럼 [`Callable[...]`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)") 구문으로는 표현하기 어렵거나 심지어 불가능한 유연한 콜백 타입을 정의할 수 있습니다. 이런 프로토콜은 특별한 [`__call__`](../python/reference/datamodel.md#object.__call__ "(in Python v3.15)") 멤버로 정의합니다.

```python
from collections.abc import Iterable
from typing import Optional, Protocol

class Combiner(Protocol):
    def __call__(self, *vals: bytes, maxlen: int | None = None) -> list[bytes]: ...

def batch_proc(data: Iterable[bytes], cb_results: Combiner) -> bytes:
    for item in data:
        ...

def good_cb(*vals: bytes, maxlen: int | None = None) -> list[bytes]:
    ...
def bad_cb(*vals: bytes, maxitems: int | None) -> list[bytes]:
    ...

batch_proc([], good_cb)  # OK
batch_proc([], bad_cb)   # Error! Argument 2 has incompatible type because of
                         # different name and kind in the callback
```

콜백 프로토콜과 [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)") 타입은 대부분 서로 바꾸어 사용할 수 있습니다. 매개변수가 위치 전용이 아니라면 [`__call__`](../python/reference/datamodel.md#object.__call__ "(in Python v3.15)") 메서드의 매개변수 이름이 같아야 합니다. 예는 다음과 같습니다(제네릭 함수의 레거시 구문 사용).

```python
from collections.abc import Callable
from typing import Protocol, TypeVar

T = TypeVar('T')

class Copy(Protocol):
    # '/' marks the end of positional-only parameters
    def __call__(self, origin: T, /) -> T: ...

copy_a: Callable[[T], T]
copy_b: Copy

copy_a = copy_b  # OK
copy_b = copy_a  # Also OK
```

## 프로토콜 어트리뷰트의 타입 바인딩

모든 프로토콜 어트리뷰트 어노테이션은 해당 어트리뷰트의 외부에서 보이는 타입으로 취급됩니다. 이는 예를 들어 콜러블이 바인딩되지 않고 디스크립터가 호출되지 않는다는 뜻입니다.

```python
from typing import Callable, Protocol, overload

class Integer:
    @overload
    def __get__(self, instance: None, owner: object) -> Integer: ...
    @overload
    def __get__(self, instance: object, owner: object) -> int: ...
    # <some implementation>

class Example(Protocol):
    foo: Callable[[object], int]
    bar: Integer

ex: Example
reveal_type(ex.foo)  # Revealed type is Callable[[object], int]
reveal_type(ex.bar)  # Revealed type is Integer
```

다시 말해 프로토콜 어트리뷰트 타입은 일반 클래스에서 `self` 어트리뷰트 어노테이션에 나타나는 것처럼 처리됩니다. 일부 프로토콜 어트리뷰트를 클래스 수준에서 정의된 것처럼 처리하려면 `ClassVar[...]`를 사용하여 명시적으로 선언해야 합니다. 앞의 예제를 이어 가면 다음과 같습니다.

```python
from typing import ClassVar

class OtherExample(Protocol):
    # This style is *not recommended*, but may be needed to reuse
    # some complex callable types. Otherwise use regular methods.
    foo: ClassVar[Callable[[object], int]]
    # This may be needed to mimic descriptor access on Type[...] types,
    # otherwise use a plain "bar: int" style.
    bar: ClassVar[Integer]

ex2: OtherExample
reveal_type(ex2.foo)  # Revealed type is Callable[[], int]
reveal_type(ex2.bar)  # Revealed type is int
```

## 미리 정의된 프로토콜 레퍼런스

### 이터레이션 프로토콜

이터레이션 프로토콜은 여러 문맥에서 유용합니다. 예를 들어 for 루프에서 객체를 이터레이션할 수 있게 합니다.

#### collections.abc.Iterable[T]

[위의 예제](#predefined-protocols)에 [`__iter__`](../python/reference/datamodel.md#object.__iter__ "(in Python v3.15)") 메서드의 간단한 구현이 있습니다.

```python
def __iter__(self) -> Iterator[T]
```

[`Iterable`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")도 참고하세요.

#### collections.abc.Iterator[T]

```python
def __next__(self) -> T
def __iter__(self) -> Iterator[T]
```

[`Iterator`](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")도 참고하세요.

### 컬렉션 프로토콜

이 중 다수는 [`list`](../python/builtins/stdtypes.md#list "(in Python v3.15)")와 [`dict`](../python/builtins/stdtypes.md#dict "(in Python v3.15)") 같은 내장 컨테이너 타입이 구현하며, 사용자 정의 컬렉션 객체에도 유용합니다.

#### collections.abc.Sized

[`len(x)`](../python/builtins/functions.md#len "(in Python v3.15)")을 지원하는 객체의 타입입니다.

```python
def __len__(self) -> int
```

[`Sized`](../python/library/collections.abc.md#collections.abc.Sized "(in Python v3.15)")도 참고하세요.

#### collections.abc.Container[T]

`in` 연산자를 지원하는 객체의 타입입니다.

```python
def __contains__(self, x: object) -> bool
```

[`Container`](../python/library/collections.abc.md#collections.abc.Container "(in Python v3.15)")도 참고하세요.

#### collections.abc.Collection[T]

```python
def __len__(self) -> int
def __iter__(self) -> Iterator[T]
def __contains__(self, x: object) -> bool
```

[`Collection`](../python/library/collections.abc.md#collections.abc.Collection "(in Python v3.15)")도 참고하세요.

### 일회성 프로토콜

이 프로토콜은 보통 표준 라이브러리의 함수나 클래스 하나에서만 유용합니다.

#### collections.abc.Reversible[T]

[`reversed(x)`](../python/builtins/functions.md#reversed "(in Python v3.15)")를 지원하는 객체의 타입입니다.

```python
def __reversed__(self) -> Iterator[T]
```

[`Reversible`](../python/library/collections.abc.md#collections.abc.Reversible "(in Python v3.15)")도 참고하세요.

#### typing.SupportsAbs[T]

[`abs(x)`](../python/builtins/functions.md#abs "(in Python v3.15)")를 지원하는 객체의 타입입니다. `T`는 [`abs(x)`](../python/builtins/functions.md#abs "(in Python v3.15)")가 반환하는 값의 타입입니다.

```python
def __abs__(self) -> T
```

[`SupportsAbs`](../python/library/typing.md#typing.SupportsAbs "(in Python v3.15)")도 참고하세요.

#### typing.SupportsBytes

[`bytes(x)`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)")를 지원하는 객체의 타입입니다.

```python
def __bytes__(self) -> bytes
```

[`SupportsBytes`](../python/library/typing.md#typing.SupportsBytes "(in Python v3.15)")도 참고하세요.

#### typing.SupportsComplex

[`complex(x)`](../python/builtins/functions.md#complex "(in Python v3.15)")를 지원하는 객체의 타입입니다. 산술 연산은 지원하지 않는다는 점에 유의하세요.

```python
def __complex__(self) -> complex
```

[`SupportsComplex`](../python/library/typing.md#typing.SupportsComplex "(in Python v3.15)")도 참고하세요.

#### typing.SupportsFloat

[`float(x)`](../python/builtins/functions.md#float "(in Python v3.15)")를 지원하는 객체의 타입입니다. 산술 연산은 지원하지 않는다는 점에 유의하세요.

```python
def __float__(self) -> float
```

[`SupportsFloat`](../python/library/typing.md#typing.SupportsFloat "(in Python v3.15)")도 참고하세요.

#### typing.SupportsInt

[`int(x)`](../python/builtins/functions.md#int "(in Python v3.15)")를 지원하는 객체의 타입입니다. 산술 연산은 지원하지 않는다는 점에 유의하세요.

```python
def __int__(self) -> int
```

[`SupportsInt`](../python/library/typing.md#typing.SupportsInt "(in Python v3.15)")도 참고하세요.

#### typing.SupportsRound[T]

[`round(x)`](../python/builtins/functions.md#round "(in Python v3.15)")를 지원하는 객체의 타입입니다.

```python
def __round__(self) -> T
```

[`SupportsRound`](../python/library/typing.md#typing.SupportsRound "(in Python v3.15)")도 참고하세요.

### 비동기 프로토콜

이 프로토콜은 비동기 코드에서 유용할 수 있습니다. 자세한 내용은 [async/await 타이핑](more_types.md#async-and-await)를 참고하세요.

#### collections.abc.Awaitable[T]

```python
def __await__(self) -> Generator[Any, None, T]
```

[`Awaitable`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")도 참고하세요.

#### collections.abc.AsyncIterable[T]

```python
def __aiter__(self) -> AsyncIterator[T]
```

[`AsyncIterable`](../python/library/collections.abc.md#collections.abc.AsyncIterable "(in Python v3.15)")도 참고하세요.

#### collections.abc.AsyncIterator[T]

```python
def __anext__(self) -> Awaitable[T]
def __aiter__(self) -> AsyncIterator[T]
```

[`AsyncIterator`](../python/library/collections.abc.md#collections.abc.AsyncIterator "(in Python v3.15)")도 참고하세요.

### 컨텍스트 관리자 프로토콜

컨텍스트 관리자 프로토콜은 두 가지입니다. 하나는 일반 컨텍스트 관리자용이고 다른 하나는 비동기 컨텍스트 관리자용입니다. 이를 사용하면 `with` 문과 `async with` 문에서 사용할 수 있는 객체를 정의할 수 있습니다.

#### contextlib.AbstractContextManager[T]

```python
def __enter__(self) -> T
def __exit__(self,
             exc_type: type[BaseException] | None,
             exc_value: BaseException | None,
             traceback: TracebackType | None) -> bool | None
```

[`AbstractContextManager`](../python/library/contextlib.md#contextlib.AbstractContextManager "(in Python v3.15)")도 참고하세요.

#### contextlib.AbstractAsyncContextManager[T]

```python
def __aenter__(self) -> Awaitable[T]
def __aexit__(self,
              exc_type: type[BaseException] | None,
              exc_value: BaseException | None,
              traceback: TracebackType | None) -> Awaitable[bool | None]
```

[`AbstractAsyncContextManager`](../python/library/contextlib.md#contextlib.AbstractAsyncContextManager "(in Python v3.15)")도 참고하세요.
