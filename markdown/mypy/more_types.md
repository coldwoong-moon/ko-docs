<!-- 원문: https://mypy.readthedocs.io/en/stable/more_types.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 더 많은 타입

이 절에서는 [`NoReturn`](../python/library/typing.md#typing.NoReturn "(in Python v3.15)"), [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)"), 비동기 코드용 타입 등 몇 가지 추가적인 종류의 타입을 소개합니다. 오버로드를 사용하여 함수에 더 정밀한 타입을 부여하는 방법도 설명합니다. 이들은 모두 특정 상황에서만 유용하므로, 이 절은 건너뛰었다가 필요할 때 다시 와도 됩니다.

여기서 다루는 내용을 간단히 요약하면 다음과 같습니다.

- [`NoReturn`](../python/library/typing.md#typing.NoReturn "(in Python v3.15)")을 사용하면 함수가 결코 정상적으로 반환하지 않는다고 mypy에 알릴 수 있습니다.
- [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")을 사용하면 mypy에서는 별도의 타입으로 취급되지만 런타임에는 원래 타입과 똑같은 타입 변형을 정의할 수 있습니다. 예를 들어 런타임에는 그냥 `int`인 `UserId`를 `int`의 변형으로 둘 수 있습니다.
- [`@overload`](../python/library/typing.md#typing.overload "(in Python v3.15)")를 사용하면 서로 다른 여러 시그니처를 받을 수 있는 함수를 정의할 수 있습니다. 보통의 방법으로는 표현하기 어려운 인자와 반환 타입 사이의 관계를 나타내야 할 때 유용합니다.
- 비동기 타입을 사용하면 `async`와 `await`를 사용하는 프로그램을 타입 검사할 수 있습니다.

## NoReturn 타입

Mypy는 결코 반환하지 않는 함수를 지원합니다. 예를 들어 무조건 예외를 발생시키는 함수가 있습니다.

```python
from typing import NoReturn

def stop() -> NoReturn:
    raise Exception('no way')
```

Mypy는 [`NoReturn`](../python/library/typing.md#typing.NoReturn "(in Python v3.15)")을 반환한다고 어노테이션된 함수가 암시적으로든 명시적으로든 정말로 반환하지 않는지 확인합니다. 또한 mypy는 그런 함수를 호출한 뒤의 코드에 도달할 수 없다는 것을 인식하고 그에 맞게 동작합니다.

```python
def f(x: int) -> int:
    if x == 0:
        return x
    stop()
    return 'whatever works'  # No error in an unreachable block
```

이전 Python 버전에서 코드에 [`NoReturn`](../python/library/typing.md#typing.NoReturn "(in Python v3.15)")을 사용하려면 pip로 `typing_extensions`를 설치해야 합니다. Python 3 명령줄은 다음과 같습니다.

```text
python3 -m pip install --upgrade typing-extensions
```

## NewType

특정 값을 기반 클래스 인스턴스와 구별하는 용도로만 사용하는 간단한 파생 클래스를 만들어 프로그래밍 오류를 피하고 싶은 상황이 있습니다. 예는 다음과 같습니다.

```python
class UserId(int):
    pass

def get_by_user_id(user_id: UserId):
    ...
```

그러나 이 접근법에는 약간의 런타임 부담이 있습니다. 이를 피하기 위해 typing 모듈은 런타임 부담이 거의 없는 단순하고 고유한 타입을 만드는 도우미 객체 [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")을 제공합니다. Mypy는 `Derived = NewType('Derived', Base)` 문을 대략 다음 정의와 동등한 것으로 취급합니다.

```python
class Derived(Base):
    def __init__(self, _x: Base) -> None:
        ...
```

그러나 런타임에 `NewType('Derived', Base)`는 인자를 그대로 반환하는 더미 콜러블을 반환합니다.

```python
def Derived(_x):
    return _x
```

Mypy는 `UserId`가 필요한 곳에서 `int`로부터의 명시적 캐스트를 요구하는 반면, `int`가 필요한 곳에서는 `UserId`를 암시적으로 캐스트합니다. 예는 다음과 같습니다.

```python
from typing import NewType

UserId = NewType('UserId', int)

def name_by_id(user_id: UserId) -> str:
    ...

UserId('user')          # Fails type check

name_by_id(42)          # Fails type check
name_by_id(UserId(42))  # OK

num: int = UserId(5) + 1
```

[`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")은 정확히 두 개의 인자를 받습니다. 첫 번째 인자는 새 타입의 이름을 담은 문자열 리터럴이어야 하며, 새 타입을 할당하는 변수의 이름과 같아야 합니다. 두 번째 인자는 제대로 서브클래싱할 수 있는 클래스여야 합니다. 즉, [유니언 타입](kinds_of_types.md#union-types) 같은 타입 구성이면 안 됩니다.

[`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")이 반환하는 콜러블은 인자를 하나만 받습니다. 이는 기반 클래스의 인스턴스를 받는 생성자 하나만 지원하는 것과 동등합니다(위 참고). 예는 다음과 같습니다.

```python
from typing import NewType

class PacketId:
    def __init__(self, major: int, minor: int) -> None:
        self._major = major
        self._minor = minor

TcpPacketId = NewType('TcpPacketId', PacketId)

packet = PacketId(100, 100)
tcp_packet = TcpPacketId(packet)  # OK

tcp_packet = TcpPacketId(127, 0)  # Fails in type checker and at runtime
```

[`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")이 반환한 객체에는 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")나 [`issubclass()`](../python/builtins/functions.md#issubclass "(in Python v3.15)")를 사용할 수 없으며, [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")이 반환한 객체를 서브클래싱할 수도 없습니다.

참고

타입 별칭과 달리 [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")을 사용하면 완전히 새롭고 고유한 타입이 만들어집니다. [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")의 의도된 목적은 이전 기반 타입과 새 파생 타입을 실수로 섞어 쓴 경우를 탐지하도록 돕는 것입니다.

예를 들어 타입 별칭을 사용하면 다음은 타입 검사를 통과합니다.

```python
UserId = int

def name_by_id(user_id: UserId) -> str:
    ...

name_by_id(3)  # ints and UserId are synonymous
```

그러나 [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)")을 사용한 비슷한 예제는 타입 검사를 통과하지 못합니다.

```python
from typing import NewType

UserId = NewType('UserId', int)

def name_by_id(user_id: UserId) -> str:
    ...

name_by_id(3)  # int is not the same as UserId
```

## 함수 오버로딩

때로는 함수의 인자와 타입이 [유니언 타입](kinds_of_types.md#union-types)으로는 나타낼 수 없는 방식으로 서로 의존합니다. 예를 들어 x-y 좌표를 받을 수 있는 함수를 작성하고 싶다고 합시다. x-y 좌표를 하나만 넘기면 `ClickEvent` 객체를 반환합니다. 그러나 x-y 좌표를 두 개 넘기면 `DragEvent` 객체를 반환합니다.

이 함수를 처음 작성하면 다음과 같을 수 있습니다.

```python
def mouse_event(x1: int,
                y1: int,
                x2: int | None = None,
                y2: int | None = None) -> ClickEvent | DragEvent:
    if x2 is None and y2 is None:
        return ClickEvent(x1, y1)
    elif x2 is not None and y2 is not None:
        return DragEvent(x1, y1, x2, y2)
    else:
        raise TypeError("Bad arguments")
```

이 함수 시그니처는 작동하지만 너무 느슨합니다. 넘기는 인자의 개수와 관계없이 `mouse_event`가 두 객체 중 어느 것이든 반환할 수 있다는 뜻이 됩니다. 또한 호출자가 잘못된 개수의 int를 넘기는 것도 막지 못합니다. 예를 들어 mypy는 `mouse_event(1, 2, 20)` 같은 호출을 유효한 것으로 취급합니다.

[**오버로딩**](https://peps.python.org/pep-0484/#function-method-overloading)을 사용하면 더 잘할 수 있습니다. 같은 함수에 여러 타입 어노테이션(시그니처)을 부여하여 함수의 동작을 더 정확하게 기술할 수 있습니다.

```python
from typing import overload

# Overload *variants* for 'mouse_event'.
# These variants give extra information to the type checker.
# They are ignored at runtime.

@overload
def mouse_event(x1: int, y1: int) -> ClickEvent: ...
@overload
def mouse_event(x1: int, y1: int, x2: int, y2: int) -> DragEvent: ...

# The actual *implementation* of 'mouse_event'.
# The implementation contains the actual runtime logic.
#
# It may or may not have type hints. If it does, mypy
# will check the body of the implementation against the
# type hints.
#
# Mypy will also check and make sure the signature is
# consistent with the provided variants.

def mouse_event(x1: int,
                y1: int,
                x2: int | None = None,
                y2: int | None = None) -> ClickEvent | DragEvent:
    if x2 is None and y2 is None:
        return ClickEvent(x1, y1)
    elif x2 is not None and y2 is not None:
        return DragEvent(x1, y1, x2, y2)
    else:
        raise TypeError("Bad arguments")
```

그러면 mypy가 `mouse_event` 호출을 훨씬 더 정밀하게 이해할 수 있습니다. 예를 들어 mypy는 `mouse_event(5, 25)`의 반환 타입이 항상 `ClickEvent`라는 것을 이해하고, `mouse_event(5, 25, 2)` 같은 호출에 대해 오류를 보고합니다.

또 다른 예로, [`__getitem__`](../python/reference/datamodel.md#object.__getitem__ "(in Python v3.15)") 메서드(`[]` 대괄호 인덱싱)를 구현하는 사용자 정의 컨테이너 클래스를 작성하고 싶다고 합시다. 이 메서드가 정수를 받으면 단일 항목을 반환합니다. `slice`를 받으면 항목의 [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")를 반환합니다.

다음과 같이 오버로드를 사용하면 인자와 반환 타입 사이의 이 관계를 정밀하게 나타낼 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Sequence
from typing import overload

class MyList[T](Sequence[T]):
    @overload
    def __getitem__(self, index: int) -> T: ...

    @overload
    def __getitem__(self, index: slice) -> Sequence[T]: ...

    def __getitem__(self, index: int | slice) -> T | Sequence[T]:
        if isinstance(index, int):
            # Return a T here
        elif isinstance(index, slice):
            # Return a sequence of Ts here
        else:
            raise TypeError(...)
```

다음은 같은 예제를 레거시 구문으로 작성한 것입니다(Python 3.11 이하).

```python
from collections.abc import Sequence
from typing import TypeVar, overload

T = TypeVar('T')

class MyList(Sequence[T]):
    @overload
    def __getitem__(self, index: int) -> T: ...

    @overload
    def __getitem__(self, index: slice) -> Sequence[T]: ...

    def __getitem__(self, index: int | slice) -> T | Sequence[T]:
        if isinstance(index, int):
            # Return a T here
        elif isinstance(index, slice):
            # Return a sequence of Ts here
        else:
            raise TypeError(...)
```

참고

타입 변수를 특정 타입이나 서브타입으로 제약하기만 하면 된다면 [값이 제약된 타입 변수](generics.md#value-constrained-type-variables)를 사용할 수 있습니다.

함수 인자의 기본값은 시그니처에 영향을 주지 않으며, 기본값의 존재 여부만 영향을 줍니다. 따라서 중복을 줄이기 위해 오버로드 정의에서 기본값을 자리 표시자 `...`로 바꿀 수 있습니다.

```python
from typing import overload

class M: ...

@overload
def get_model(model_or_pk: M, flag: bool = ...) -> M: ...
@overload
def get_model(model_or_pk: int, flag: bool = ...) -> M | None: ...

def get_model(model_or_pk: int | M, flag: bool = True) -> M | None:
    ...
```

### 런타임 동작

오버로드된 함수는 둘 이상의 오버로드 *변형*과 그 뒤에 오는 *구현*으로 이루어져야 합니다. 변형과 구현은 코드에서 인접해야 합니다. 이들을 나눌 수 없는 하나의 단위로 생각하세요.

변형의 본문은 모두 비어 있어야 하며, 구현에만 코드를 넣을 수 있습니다. 런타임에는 변형이 완전히 무시되기 때문입니다. 즉, 변형은 마지막 구현 함수로 재정의됩니다.

따라서 오버로드된 함수도 여전히 평범한 Python 함수입니다! 자동 디스패치 처리는 없으며, 구현에서 서로 다른 타입을 직접 처리해야 합니다(예: `if` 문과 [`isinstance`](../python/builtins/functions.md#isinstance "(in Python v3.15)") 검사 사용).

스텁 파일 안에 오버로드를 추가한다면 구현 함수를 생략해야 합니다. 스텁에는 런타임 로직이 없기 때문입니다.

참고

`pass` 키워드를 사용하여 변형의 본문을 비워 둘 수도 있지만, 대신 줄임표(`...`) 리터럴을 사용하는 것이 더 일반적인 관례입니다.

### 오버로드 호출의 타입 검사

오버로드된 함수를 호출하면 mypy는 인자의 타입과 개수를 모두 고려한 뒤 가장 잘 일치하는 변형을 골라 올바른 반환 타입을 추론합니다. 그러나 호출을 구현과 비교하여 타입 검사하는 일은 없습니다. 그래서 `mouse_event(5, 25, 3)` 같은 호출은 구현 시그니처와 일치하는데도 mypy가 유효하지 않다고 보고합니다.

똑같이 잘 일치하는 변형이 여러 개 있으면 mypy는 먼저 정의된 변형을 선택합니다. 예를 들어 다음 프로그램을 살펴보세요.

```python
# For Python 3.8 and below you must use `typing.List` instead of `list`. e.g.
# from typing import List
from typing import overload

@overload
def summarize(data: list[int]) -> float: ...

@overload
def summarize(data: list[str]) -> str: ...

def summarize(data):
    if not data:
        return 0.0
    elif isinstance(data[0], int):
        # Do int specific code
    else:
        # Do str-specific code

# What is the type of 'output'? float or str?
output = summarize([])
```

`summarize([])` 호출은 두 변형 모두와 일치합니다. 빈 리스트는 `list[int]`일 수도 있고 `list[str]`일 수도 있기 때문입니다. 이 경우 mypy는 일치하는 첫 번째 변형을 골라 동점을 해소합니다. 즉, `output`의 추론된 타입은 `float`가 됩니다. 런타임에 `summarize`가 같은 방식으로 동점을 해소하도록 하는 것은 구현자의 책임입니다.

그러나 “첫 번째 일치 항목 선택” 규칙에는 두 가지 예외가 있습니다. 첫째, 인자가 `Any` 타입이어서 여러 변형이 일치하면 mypy는 추론된 타입도 `Any`로 만듭니다.

```python
dynamic_var: Any = some_dynamic_function()

# output2 is of type 'Any'
output2 = summarize(dynamic_var)
```

둘째, 하나 이상의 인자가 유니언이어서 여러 변형이 일치하면 mypy는 추론된 타입을 일치하는 변형의 반환 타입의 유니언으로 만듭니다.

```python
some_list: list[int] | list[str]

# output3 is of type 'float | str'
output3 = summarize(some_list)
```

참고

“첫 번째 일치 항목 선택” 규칙 때문에 오버로드 변형의 순서를 바꾸면 mypy가 프로그램을 타입 검사하는 방식이 달라질 수 있습니다.

잠재적인 문제를 최소화하려면 다음을 권장합니다.

1. 오버로드 변형을 구현의 런타임 검사(예: [`isinstance`](../python/builtins/functions.md#isinstance "(in Python v3.15)") 검사)와 같은 순서로 나열합니다.
2. 변형과 런타임 검사를 가장 구체적인 것부터 가장 덜 구체적인 것 순으로 배치합니다. (예는 다음 절을 참고하세요.)

### 변형의 타입 검사

Mypy는 오버로드 변형 정의가 예상대로 동작하는지 확인하기 위해 여러 검사를 수행합니다. 먼저 mypy는 어떤 오버로드 변형도 뒤따르는 변형을 가리지 않는지 확인합니다. 예를 들어 두 `Expression` 객체를 더하며 두 `Literal` 타입을 받는 경우를 특별히 처리하는 다음 함수를 살펴보세요.

```python
from typing import overload

class Expression:
    # ...snip...

class Literal(Expression):
    # ...snip...

# Warning -- the first overload variant shadows the second!

@overload
def add(left: Expression, right: Expression) -> Expression: ...

@overload
def add(left: Literal, right: Literal) -> Literal: ...

def add(left: Expression, right: Expression) -> Expression:
    # ...snip...
```

이 코드 조각은 엄밀히 말해 타입 안전하지만 안티 패턴이 들어 있습니다. 두 번째 변형이 결코 선택되지 않습니다! `add(Literal(3), Literal(4))`를 호출하면 mypy는 항상 첫 번째 변형을 골라 함수 호출의 타입을 `Literal`이 아니라 `Expression`으로 평가합니다. `Literal`이 `Expression`의 서브타입이므로, “첫 번째 일치 항목 선택” 규칙은 항상 첫 번째 오버로드를 고려한 뒤 멈추기 때문입니다.

결코 일치할 수 없는 오버로드 변형이 있다는 것은 거의 확실히 실수이므로 mypy가 오류를 보고합니다. 오류를 고치려면 1) 두 번째 오버로드를 삭제하거나 2) 오버로드의 순서를 바꾸면 됩니다.

```python
# Everything is ok now -- the variants are correctly ordered
# from most to least specific.

@overload
def add(left: Literal, right: Literal) -> Literal: ...

@overload
def add(left: Expression, right: Expression) -> Expression: ...

def add(left: Expression, right: Expression) -> Expression:
    # ...snip...
```

Mypy는 또한 여러 변형을 타입 검사하여, 본질적으로 안전하지 않게 겹치는 변형이 있는 오버로드를 표시합니다. 예를 들어 다음의 안전하지 않은 오버로드 정의를 살펴보세요.

```python
from typing import overload

@overload
def unsafe_func(x: int) -> int: ...

@overload
def unsafe_func(x: object) -> str: ...

def unsafe_func(x: object) -> int | str:
    if isinstance(x, int):
        return 42
    else:
        return "some string"
```

겉보기에는 이 함수 정의에 문제가 없어 보입니다. 그러나 다음과 같이 사용하면 추론된 타입과 실제 런타임 타입이 서로 달라집니다.

```python
some_obj: object = 42
unsafe_func(some_obj) + " danger danger"  # Type checks, yet crashes at runtime!
```

`some_obj`는 [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입이므로 mypy는 `unsafe_func`가 `str` 타입의 무언가를 반환해야 한다고 판단하고 위 코드가 타입 검사를 통과한다고 결론짓습니다. 그러나 실제로 `unsafe_func`는 int를 반환하므로 코드가 런타임에 비정상 종료됩니다!

이런 종류의 문제를 막기 위해, mypy는 본질적으로 안전하지 않게 겹치는 오버로드를 최선을 다해 탐지하고 금지합니다. 다음 두 조건이 모두 참이면 두 변형이 안전하지 않게 겹치는 것으로 간주합니다.

1. 첫 번째 변형의 모든 인자가 두 번째 변형과 호환될 가능성이 있습니다.
2. 첫 번째 변형의 반환 타입이 두 번째 변형의 반환 타입과 호환되지 *않습니다*(예: 서브타입이 아닙니다).

따라서 이 예제에서 첫 번째 변형의 `int` 인자는 두 번째 변형의 `object` 인자의 서브타입이지만, 반환 타입 `int`는 `str`의 서브타입이 아닙니다. 두 조건이 모두 참이므로 mypy는 `unsafe_func`가 안전하지 않다고 올바르게 표시합니다.

겹치는 오버로드 오류를 무시하더라도, mypy는 보통 호출하는 곳에서 예상한 타입을 추론합니다.

그러나 mypy가 안전하지 않은 오버로드 사용을 *모두* 탐지하지는 않습니다. 예를 들어 위 코드 조각을 `unsafe_func` 대신 `summarize`를 호출하도록 수정한다고 합시다.

```python
some_list: list[str] = []
summarize(some_list) + "danger danger"  # Type safe, yet crashes at runtime!
```

여기서도 비슷한 문제가 생깁니다. 오버로드의 어노테이션만 보면 이 프로그램은 타입 검사를 통과합니다. 그러나 `summarize(...)`는 빈 리스트를 받으면 float를 반환하는 쪽으로 치우치도록 설계되었으므로, 이 프로그램은 실제로 런타임에 비정상 종료됩니다.

mypy가 `summarize` 같은 정의를 잠재적으로 안전하지 않다고 표시하지 않는 이유는, 그렇게 하면 안전한 오버로드를 작성하기가 극도로 어려워지기 때문입니다. 예를 들어 타입 `A`와 `B`를 각각 받는 두 변형이 있는 오버로드를 정의한다고 합시다. 두 타입이 전혀 관련이 없더라도, 사용자가 `A`와 `B`를 모두 상속하는 세 번째 타입 `C`의 값을 넘기면 위와 비슷한 런타임 오류가 발생할 수 있습니다.

다행히 이런 상황은 비교적 드뭅니다. 다만 겉보기에 관련 없는 두 타입의 인스턴스인 값을 받을 가능성이 있는 오버로드된 함수를 설계하거나 사용할 때는 주의해야 합니다.

### 구현의 타입 검사

구현의 본문은 구현에 제공된 타입 힌트를 기준으로 타입 검사합니다. 예를 들어 위의 `MyList` 예제에서 본문의 코드는 인자 목록 `index: int | slice`와 반환 타입 `T | Sequence[T]`로 검사합니다. 구현에 어노테이션이 없으면 본문은 타입 검사되지 않습니다. 그래도 mypy가 본문을 검사하도록 강제하려면 [`--check-untyped-defs`](command_line.md#cmdoption-mypy-check-untyped-defs) 플래그를 사용하세요([자세한 내용은 여기](command_line.md#untyped-definitions-and-calls)).

변형은 구현의 타입 힌트와도 호환되어야 합니다. `MyList` 예제에서 mypy는 첫 번째 변형의 매개변수 타입 `int`와 반환 타입 `T`가 `int | slice` 및 `T | Sequence`와 호환되는지 검사합니다. 두 번째 변형에 대해서는 매개변수 타입 `slice`와 반환 타입 `Sequence[T]`가 `int | slice` 및 `T | Sequence`와 호환되는지 검증합니다.

참고

위에 설명한 오버로드의 의미 체계는 mypy 0.620부터 새로 적용된 것입니다.

이전에는 mypy가 모든 오버로드 변형에 타입 소거(type erasure)를 수행했습니다. 예를 들어 앞 절의 `summarize` 예제는 `list[str]`과 `list[int]`가 모두 `list[Any]`로 소거되었기 때문에 허용되지 않았습니다. 이 제한은 mypy 0.620에서 제거되었습니다.

또한 이전에는 mypy가 다른 알고리즘으로 가장 잘 일치하는 변형을 선택했습니다. 이 알고리즘은 일치하는 것을 찾지 못하면 기본적으로 `Any`를 반환했습니다. 새 알고리즘은 “첫 번째 일치 항목 선택” 규칙을 사용하며, 입력 인자에도 `Any`가 있을 때만 `Any`를 반환합니다.

### 조건부 오버로드

때로는 오버로드를 조건부로 정의하는 것이 유용합니다. 흔한 사용 사례로는 런타임에 사용할 수 없거나 특정 Python 버전에만 존재하는 타입이 있습니다. 기존의 모든 오버로드 규칙은 그대로 적용됩니다. 예를 들어 오버로드가 두 개 이상 있어야 합니다.

참고

Mypy는 제한된 수의 조건만 추론할 수 있습니다. 현재 지원하는 것은 [`TYPE_CHECKING`](../python/library/typing.md#typing.TYPE_CHECKING "(in Python v3.15)"), `MYPY`, [Python 버전과 시스템 플랫폼 검사](common_issues.md#version-and-platform-checks), [`--always-true`](command_line.md#cmdoption-mypy-always-true), [`--always-false`](command_line.md#cmdoption-mypy-always-false) 값입니다.

```python
from typing import TYPE_CHECKING, Any, overload

if TYPE_CHECKING:
    class A: ...
    class B: ...

if TYPE_CHECKING:
    @overload
    def func(var: A) -> A: ...

    @overload
    def func(var: B) -> B: ...

def func(var: Any) -> Any:
    return var

reveal_type(func(A()))  # Revealed type is "A"
```

```python
# flags: --python-version 3.10
import sys
from typing import Any, overload

class A: ...
class B: ...
class C: ...
class D: ...

if sys.version_info < (3, 7):
    @overload
    def func(var: A) -> A: ...

elif sys.version_info >= (3, 10):
    @overload
    def func(var: B) -> B: ...

else:
    @overload
    def func(var: C) -> C: ...

@overload
def func(var: D) -> D: ...

def func(var: Any) -> Any:
    return var

reveal_type(func(B()))  # Revealed type is "B"
reveal_type(func(C()))  # No overload variant of "func" matches argument type "C"
    # Possible overload variants:
    #     def func(var: B) -> B
    #     def func(var: D) -> D
    # Revealed type is "Any"
```

참고

마지막 예제에서 mypy는 [`--python-version 3.10`](command_line.md#cmdoption-mypy-python-version)으로 실행됩니다. 따라서 `sys.version_info >= (3, 10)` 조건이 일치하여 `B`의 오버로드가 추가됩니다. `A`와 `C`의 오버로드는 무시됩니다! `D`의 오버로드는 조건부로 정의되지 않았으므로 역시 추가됩니다.

mypy가 조건이 항상 `True`인지 항상 `False`인지 추론할 수 없으면 오류를 냅니다.

```python
from typing import Any, overload

class A: ...
class B: ...

def g(bool_var: bool) -> None:
    if bool_var:  # Condition can't be inferred, unable to merge overloads
        @overload
        def func(var: A) -> A: ...

        @overload
        def func(var: B) -> B: ...

    def func(var: Any) -> Any: ...

    reveal_type(func(A()))  # Revealed type is "Any"
```

## self 타입의 고급 사용법

보통 mypy는 인스턴스 메서드와 클래스 메서드의 첫 번째 인자에 어노테이션을 요구하지 않습니다. 그러나 특정 프로그래밍 패턴에서 더 정밀한 정적 타이핑을 하려면 필요할 수 있습니다.

### 제네릭 클래스의 제한된 메서드

제네릭 클래스에서는 타입 인자가 특정 값일 때만 일부 메서드를 호출할 수 있게 할 수 있습니다(Python 3.12 구문).

```python
class Tag[T]:
    item: T

    def uppercase_item(self: Tag[str]) -> str:
        return self.item.upper()

def label(ti: Tag[int], ts: Tag[str]) -> None:
    ti.uppercase_item()  # E: Invalid self argument "Tag[int]" to attribute function
                         # "uppercase_item" with type "Callable[[Tag[str]], str]"
    ts.uppercase_item()  # This is OK
```

이 패턴을 사용하면 타입 인자 자체가 제네릭인 상황에서 중첩된 타입에 대해서도 일치시킬 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Sequence

class Storage[T]:
    def __init__(self, content: T) -> None:
        self._content = content

    def first_chunk[S](self: Storage[Sequence[S]]) -> S:
        return self._content[0]

page: Storage[list[str]]
page.first_chunk()  # OK, type is "str"

Storage(0).first_chunk()  # Error: Invalid self argument "Storage[int]" to attribute function
                          # "first_chunk" with type "Callable[[Storage[Sequence[S]]], S]"
```

마지막으로, self 타입에 오버로드를 사용하여 일부 까다로운 메서드의 정밀한 타입을 표현할 수 있습니다(Python 3.12 구문).

```python
from collections.abc import Callable
from typing import overload

class Tag[T]:
    @overload
    def export(self: Tag[str]) -> str: ...
    @overload
    def export(self, converter: Callable[[T], str]) -> str: ...

    def export(self, converter=None):
        if isinstance(self.item, str):
            return self.item
        return converter(self.item)
```

특히 self 타입에 대해 오버로드한 [`__init__()`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)") 메서드는, 타입 인자가 생성자 매개변수에 단순하지 않은 방식으로 의존하는 제네릭 클래스 생성자에 어노테이션을 달 때 유용할 수 있습니다. 예로 [`Popen`](../python/library/subprocess.md#subprocess.Popen "(in Python v3.15)")을 참고하세요.

### 믹스인 클래스

믹스인 메서드에서 호스트 클래스 프로토콜을 self 타입으로 사용하면 믹스인 클래스의 정적 타이핑에서 코드를 더 많이 재사용할 수 있습니다. 예를 들어 모든 믹스인에 필요한 추상 메서드를 추가하는 대신, 호스트 클래스의 공통 기능을 정의하는 프로토콜을 정의할 수 있습니다.

```python
class Lockable(Protocol):
    @property
    def lock(self) -> Lock: ...

class AtomicCloseMixin:
    def atomic_close(self: Lockable) -> int:
        with self.lock:
            # perform actions

class AtomicOpenMixin:
    def atomic_open(self: Lockable) -> int:
        with self.lock:
            # perform actions

class File(AtomicCloseMixin, AtomicOpenMixin):
    def __init__(self) -> None:
        self.lock = Lock()

class Bad(AtomicCloseMixin):
    pass

f = File()
b: Bad
f.atomic_close()  # OK
b.atomic_close()  # Error: Invalid self type for "atomic_close"
```

명시적인 self 타입이 현재 클래스의 슈퍼타입이 아닐 때는 *반드시* 프로토콜이어야 한다는 점에 유의하세요. 이 경우 mypy는 호출하는 곳에서만 self 타입의 유효성을 검사합니다.

### 대체 생성자의 정밀한 타이핑

일부 클래스는 대체 생성자를 정의할 수 있습니다. 이런 클래스가 제네릭이면 self 타입을 사용하여 정밀한 시그니처를 부여할 수 있습니다(Python 3.12 구문).

```python
from typing import Self

class Base[T]:
    def __init__(self, item: T) -> None:
        self.item = item

    @classmethod
    def make_pair(cls, item: T) -> tuple[Self, Self]:
        return cls(item), cls(item)

class Sub[T](Base[T]):
    ...

pair = Sub.make_pair('yes')  # Type is "tuple[Sub[str], Sub[str]]"
bad = Sub[int].make_pair('no')  # Error: Argument 1 to "make_pair" of "Base"
                                # has incompatible type "str"; expected "int"
```

## async/await 타이핑

Mypy에서는 `async/await` 구문을 사용하는 코루틴에 타입을 지정할 수 있습니다. 코루틴에 대한 자세한 내용은 [**PEP 492**](https://peps.python.org/pep-0492/)와 [asyncio 문서](https://mypy.readthedocs.io/en/stable/more_types/python:library/asyncio.html) 를 참고하세요.

`async def`로 정의한 함수에는 일반 함수와 비슷하게 타입을 지정합니다. 반환 타입 어노테이션은 코루틴을 `await`했을 때 돌려받을 것으로 예상하는 값의 타입과 같아야 합니다.

```python
import asyncio

async def format_string(tag: str, count: int) -> str:
    return f'T-minus {count} ({tag})'

async def countdown(tag: str, count: int) -> str:
    while count > 0:
        my_str = await format_string(tag, count)  # type is inferred to be str
        print(my_str)
        await asyncio.sleep(0.1)
        count -= 1
    return "Blastoff!"

asyncio.run(countdown("Millennium Falcon", 5))
```

`async def` 함수를 *await하지 않고* 호출한 결과는 자동으로 [`Coroutine[Any, Any, T]`](../python/library/collections.abc.md#collections.abc.Coroutine "(in Python v3.15)") 타입의 값으로 추론되며, 이는 [`Awaitable[T]`](../python/library/collections.abc.md#collections.abc.Awaitable "(in Python v3.15)")의 서브타입입니다.

```python
my_coroutine = countdown("Millennium Falcon", 5)
reveal_type(my_coroutine)  # Revealed type is "typing.Coroutine[Any, Any, builtins.str]"
```

### 비동기 이터레이터

비동기 이터레이터가 있다면 어노테이션에 [`AsyncIterator`](../python/library/collections.abc.md#collections.abc.AsyncIterator "(in Python v3.15)") 타입을 사용할 수 있습니다.

```python
from collections.abc import AsyncIterator
from typing import Optional
import asyncio

class arange:
    def __init__(self, start: int, stop: int, step: int) -> None:
        self.start = start
        self.stop = stop
        self.step = step
        self.count = start - step

    def __aiter__(self) -> AsyncIterator[int]:
        return self

    async def __anext__(self) -> int:
        self.count += self.step
        if self.count == self.stop:
            raise StopAsyncIteration
        else:
            return self.count

async def run_countdown(tag: str, countdown: AsyncIterator[int]) -> str:
    async for i in countdown:
        print(f'T-minus {i} ({tag})')
        await asyncio.sleep(0.1)
    return "Blastoff!"

asyncio.run(run_countdown("Serenity", arange(5, 0, -1)))
```

비동기 제너레이터([**PEP 525**](https://peps.python.org/pep-0525/)에서 도입)는 비동기 이터레이터를 만드는 쉬운 방법입니다.

```python
from collections.abc import AsyncGenerator
from typing import Optional
import asyncio

# Could also type this as returning AsyncIterator[int]
async def arange(start: int, stop: int, step: int) -> AsyncGenerator[int, None]:
    current = start
    while (step > 0 and current < stop) or (step < 0 and current > stop):
        yield current
        current += step

asyncio.run(run_countdown("Battlestar Galactica", arange(5, 0, -1)))
```

흔히 혼동하는 점은 `async def` 함수 안에 `yield` 문이 있으면 함수의 타입에 영향을 준다는 것입니다.

```python
from collections.abc import AsyncIterator

async def arange(stop: int) -> AsyncIterator[int]:
    # When called, arange gives you an async iterator
    # Equivalent to Callable[[int], AsyncIterator[int]]
    i = 0
    while i < stop:
        yield i
        i += 1

async def coroutine(stop: int) -> AsyncIterator[int]:
    # When called, coroutine gives you something you can await to get an async iterator
    # Equivalent to Callable[[int], Coroutine[Any, Any, AsyncIterator[int]]]
    return arange(stop)

async def main() -> None:
    reveal_type(arange(5))  # Revealed type is "typing.AsyncIterator[builtins.int]"
    reveal_type(coroutine(5))  # Revealed type is "typing.Coroutine[Any, Any, typing.AsyncIterator[builtins.int]]"

    await arange(5)  # Error: Incompatible types in "await" (actual type "AsyncIterator[int]", expected type "Awaitable[Any]")
    reveal_type(await coroutine(5))  # Revealed type is "typing.AsyncIterator[builtins.int]"
```

이는 기반 클래스나 프로토콜, 오버로드를 정의하려고 할 때 가끔 문제가 될 수 있습니다.

```python
from collections.abc import AsyncIterator
from typing import Protocol, overload

class LauncherIncorrect(Protocol):
    # Because launch does not have yield, this has type
    # Callable[[], Coroutine[Any, Any, AsyncIterator[int]]]
    # instead of
    # Callable[[], AsyncIterator[int]]
    async def launch(self) -> AsyncIterator[int]:
        raise NotImplementedError

class LauncherCorrect(Protocol):
    def launch(self) -> AsyncIterator[int]:
        raise NotImplementedError

class LauncherAlsoCorrect(Protocol):
    async def launch(self) -> AsyncIterator[int]:
        raise NotImplementedError
        if False:
            yield 0

# The type of the overloads is independent of the implementation.
# In particular, their type is not affected by whether or not the
# implementation contains a `yield`.
# Use of `def`` makes it clear the type is Callable[..., AsyncIterator[int]],
# whereas with `async def` it would be Callable[..., Coroutine[Any, Any, AsyncIterator[int]]]
@overload
def launch(*, count: int = ...) -> AsyncIterator[int]: ...
@overload
def launch(*, time: float = ...) -> AsyncIterator[int]: ...

async def launch(*, count: int = 0, time: float = 0) -> AsyncIterator[int]:
    # The implementation of launch is an async generator and contains a yield
    yield 0
```
