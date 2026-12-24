<!-- 원문: https://docs.python.org/3.15/library/typing.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `typing` — 형 힌트 지원

버전 3.5에 추가.

**소스 코드:** [Lib/typing.py](https://github.com/python/cpython/tree/3.15/Lib/typing.py)

참고

파이썬 런타임은 함수와 변수 형 어노테이션을 강제하지 않습니다. 이들은 [형 검사기](../glossary.md#term-static-type-checker), IDE, 린터(linter) 등과 같은 제삼자 도구에서 사용할 수 있습니다.

---

이 모듈은 형 힌트에 대한 런타임 지원을 제공합니다.

아래 함수를 살펴보세요:

```python
def surface_area_of_cube(edge_length: float) -> str:
    return f"The surface area of the cube is {6 * edge_length ** 2}."
```

함수 `surface_area_of_cube`는 [형 힌트](../glossary.md#term-type-hint) `edge_length: float`로 표시된 것처럼, [`float`](../builtins/functions.md#float "float")의 인스턴스일 것으로 기대되는 인자를 받습니다. 이 함수는 `-> str` 힌트로 표시된 것처럼, [`str`](../builtins/stdtypes.md#str "str")의 인스턴스를 반환할 것으로 기대됩니다.

형 힌트는 [`float`](../builtins/functions.md#float "float")나 [`str`](../builtins/stdtypes.md#str "str")과 같은 간단한 클래스일 수 있지만, 더 복잡할 수도 있습니다. [`typing`](#module-typing "typing: Support for type hints (see :pep:`484`).") 모듈은 고급 형 힌트의 어휘를 제공합니다.

`typing` 모듈에는 새로운 기능이 자주 추가됩니다. [typing_extensions](https://pypi.org/project/typing_extensions/) 패키지는 이러한 새로운 기능을 이전 버전의 파이썬으로 백 포트 하여 제공합니다.

더 보기

**[Typing cheat sheet](https://mypy.readthedocs.io/en/stable/cheat_sheet_py3.html)**
  형 힌트에 대한 간략한 개요 (mypy 설명서에서 호스팅)

**[mypy 설명서](https://mypy.readthedocs.io/en/stable/index.html)의 형 시스템 레퍼런스 섹션**
  파이썬 형 시스템은 PEP를 통해 표준화되었으므로, 이 레퍼런스는 대부분의 파이썬 형 검사기에 폭넓게 적용됩니다. (일부는 여전히 mypy에만 해당할 수 있습니다.)

**[Static Typing with Python](https://typing.python.org/en/latest/)**
  형 시스템 기능, 유용한 형 관련 도구, 형 사용 모범 사례를 자세히 설명하는, 커뮤니티에서 작성한 형 검사기에 구애받지 않는 설명서.

## 파이썬 형 시스템 명세

파이썬 형 시스템의 규범적인 최신 명세는 [파이썬 형 시스템 명세](https://typing.python.org/en/latest/spec/index.html)에서 찾을 수 있습니다.

## 형 에일리어스

형 에일리어스는 [`TypeAliasType`](#typing.TypeAliasType "typing.TypeAliasType")의 인스턴스를 만드는 [`type`](../reference/simple_stmts.md#type) 문을 사용하여 정의됩니다. 이 예에서, 정적 형 검사기는 `Vector`와 `list[float]`를 동등하게 취급합니다:

```python
type Vector = list[float]

def scale(scalar: float, vector: Vector) -> Vector:
    return [scalar * num for num in vector]

# passes type checking; a list of floats qualifies as a Vector.
new_vector = scale(2.0, [1.0, -4.2, 5.4])
```

형 에일리어스는 복잡한 형 서명을 단순화하는 데 유용합니다. 예를 들면:

```python
from collections.abc import Sequence

type ConnectionOptions = dict[str, str]
type Address = tuple[str, int]
type Server = tuple[Address, ConnectionOptions]

def broadcast_message(message: str, servers: Sequence[Server]) -> None:
    ...

# The static type checker will treat the previous type signature as
# being exactly equivalent to this one.
def broadcast_message(
    message: str,
    servers: Sequence[tuple[tuple[str, int], dict[str, str]]]
) -> None:
    ...
```

[`type`](../reference/simple_stmts.md#type) 문은 파이썬 3.12에서 새로 추가되었습니다. 이전 버전과의 호환성을 위해, 간단한 대입으로 형 에일리어스를 만들 수도 있습니다:

```python
Vector = list[float]
```

또는 일반 변수 대입이 아니라 형 에일리어스임을 명시하기 위해 [`TypeAlias`](#typing.TypeAlias "typing.TypeAlias")로 표시할 수 있습니다:

```python
from typing import TypeAlias

Vector: TypeAlias = list[float]
```

## NewType

[`NewType`](#typing.NewType "typing.NewType") 도우미를 사용하여 별개의 형을 만드세요:

```python
from typing import NewType

UserId = NewType('UserId', int)
some_id = UserId(524313)
```

정적 형 검사기는 새 형을 원래 형의 서브 클래스인 것처럼 다룹니다. 논리 에러를 잡는 데 유용합니다:

```python
def get_user_name(user_id: UserId) -> str:
    ...

# passes type checking
user_a = get_user_name(UserId(42351))

# fails type checking; an int is not a UserId
user_b = get_user_name(-1)
```

`UserId` 형의 변수에 대해 모든 `int` 연산을 여전히 수행할 수 있지만, 결과는 항상 `int` 형이 됩니다. 이것은 `int`가 기대되는 모든 곳에 `UserId`를 전달할 수 있지만, 잘못된 방식으로 의도하지 않게 `UserId`를 만들지 않도록 합니다:

```python
# 'output' is of type 'int', not 'UserId'
output = UserId(23413) + UserId(54341)
```

이러한 검사는 정적 형 검사기에 의해서만 강제됨에 유의하세요. 실행 시간에, 문장 `Derived = NewType('Derived', Base)`는 `Derived`를 전달하는 매개 변수를 즉시 반환하는 콜러블로 만듭니다. 즉, 표현식 `Derived(some_value)`는 새 클래스를 만들거나 일반 함수 호출 이상의 많은 오버헤드를 도입하지 않습니다.

더욱 정확하게, 표현식 `some_value is Derived(some_value)`는 실행 시간에 항상 참입니다.

`Derived`의 서브 형을 만드는 것은 유효하지 않습니다:

```python
from typing import NewType

UserId = NewType('UserId', int)

# Fails at runtime and does not pass type checking
class AdminUserId(UserId): pass
```

그러나 ‘파생된’ `NewType`을 기반으로 [`NewType`](#typing.NewType "typing.NewType")을 만들 수 있습니다:

```python
from typing import NewType

UserId = NewType('UserId', int)

ProUserId = NewType('ProUserId', UserId)
```

그리고 `ProUserId`에 대한 형 검사는 예상대로 작동합니다.

자세한 내용은 [**PEP 484**](https://peps.python.org/pep-0484/)를 참조하십시오.

참고

형 에일리어스를 사용하면 두 형이 서로 *동등한* 것으로 선언됨을 상기하세요. `type Alias = Original`을 수행하면 정적 형 검사기가 모든 경우에 `Alias`를 `Original`과 *정확히 동등한* 것으로 취급합니다. 이것은 복잡한 형 서명을 단순화하려는 경우에 유용합니다.

반면에, `NewType`은 한 형을 다른 형의 *서브 형*으로 선언합니다. `Derived = NewType('Derived', Original)`은 정적 형 검사기가 `Derived`를 `Original`의 *서브 클래스*로 취급하게 합니다. 이는 `Original` 형의 값이 `Derived` 형의 값이 예상되는 위치에서 사용될 수 없음을 의미합니다. 실행 시간 비용을 최소화하면서 논리 에러를 방지하려는 경우에 유용합니다.

버전 3.5.2에 추가.

버전 3.10에서 변경: `NewType`은 이제 함수가 아니라 클래스입니다. 그 결과, `NewType`을 호출할 때 일반 함수에 비해 약간의 추가 런타임 비용이 있습니다.

버전 3.11에서 변경: `NewType` 호출 성능이 파이썬 3.9 수준으로 복원되었습니다.

## 콜러블 객체 어노테이트 하기

함수 – 또는 다른 [콜러블](../glossary.md#term-callable) 객체 – 는 [`collections.abc.Callable`](collections.abc.md#collections.abc.Callable "collections.abc.Callable")이나 폐지된 [`typing.Callable`](#typing.Callable "typing.Callable")을 사용하여 어노테이트 할 수 있습니다. `Callable[[int], str]`은 [`int`](../builtins/functions.md#int "int") 형의 단일 매개 변수를 받아서 [`str`](../builtins/stdtypes.md#str "str")을 반환하는 함수를 나타냅니다.

예를 들면:

```python
from collections.abc import Callable, Awaitable

def feeder(get_next_item: Callable[[], str]) -> None:
    ...  # Body

def async_query(on_success: Callable[[int], None],
                on_error: Callable[[int, Exception], None]) -> None:
    ...  # Body

async def on_update(value: str) -> None:
    ...  # Body

callback: Callable[[str], Awaitable[None]] = on_update
```

서브스크립션 문법은 항상 정확히 두 개의 값과 함께 사용해야 합니다: 인자 리스트와 반환형. 인자 리스트는 형의 리스트, [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec"), [`Concatenate`](#typing.Concatenate "typing.Concatenate") 또는 생략 부호(`...`)여야 합니다. 반환형은 단일 형이어야 합니다.

리터럴 생략 부호 `...`이 인자 리스트로 제공되면, 임의의 매개 변수 리스트를 갖는 콜러블이 허용됨을 나타냅니다:

```python
def concat(x: str, y: str) -> str:
    return x + y

x: Callable[..., str]
x = str     # OK
x = concat  # Also OK
```

`Callable`은 가변 개수의 인자를 받는 함수, [오버로드된 함수](#overload), 키워드 전용 매개 변수가 있는 함수와 같은 복잡한 서명을 표현할 수 없습니다. 그러나, 이러한 서명은 [`__call__()`](../reference/datamodel.md#object.__call__ "object.__call__") 메서드가 있는 [`Protocol`](#typing.Protocol "typing.Protocol") 클래스를 정의하여 표현할 수 있습니다:

```python
from collections.abc import Iterable
from typing import Protocol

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

다른 콜러블을 인자로 취하는 콜러블은 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")을 사용하여 매개 변수 형이 서로 의존함을 나타낼 수 있습니다. 또한, 그 콜러블이 다른 콜러블에서 인자를 추가하거나 제거하면, [`Concatenate`](#typing.Concatenate "typing.Concatenate") 연산자를 사용할 수 있습니다. 이들은 각각 `Callable[ParamSpecVariable, ReturnType]`과 `Callable[Concatenate[Arg1Type, Arg2Type, ..., ParamSpecVariable], ReturnType]` 형식을 취합니다.

버전 3.10에서 변경: `Callable`은 이제 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")과 [`Concatenate`](#typing.Concatenate "typing.Concatenate")를 지원합니다. 자세한 내용은 [**PEP 612**](https://peps.python.org/pep-0612/)를 참조하세요.

더 보기

[`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")과 [`Concatenate`](#typing.Concatenate "typing.Concatenate") 설명서는 `Callable`에서의 사용 예를 제공합니다.

## 제네릭

컨테이너에 보관된 객체에 대한 형 정보는 일반적인 방식으로 정적으로 추론될 수 없으므로, 표준 라이브러리의 많은 컨테이너 클래스는 컨테이너 요소의 기대되는 형을 나타내는 서브스크립션을 지원합니다.

```python
from collections.abc import Mapping, Sequence

class Employee: ...

# Sequence[Employee] indicates that all elements in the sequence
# must be instances of "Employee".
# Mapping[str, str] indicates that all keys and all values in the mapping
# must be strings.
def notify_by_email(employees: Sequence[Employee],
                    overrides: Mapping[str, str]) -> None: ...
```

제네릭 함수와 클래스는 [형 매개 변수 문법](../reference/compound_stmts.md#type-params)을 사용하여 매개 변수화할 수 있습니다:

```python
from collections.abc import Sequence

def first[T](l: Sequence[T]) -> T:  # Function is generic over the TypeVar "T"
    return l[0]
```

또는 [`TypeVar`](#typing.TypeVar "typing.TypeVar") 팩토리를 직접 사용하여 매개 변수화할 수 있습니다:

```python
from collections.abc import Sequence
from typing import TypeVar

U = TypeVar('U')                  # Declare type variable "U"

def second(l: Sequence[U]) -> U:  # Function is generic over the TypeVar "U"
    return l[1]
```

버전 3.12에서 변경: 제네릭에 대한 문법 지원은 파이썬 3.12에서 새로 추가되었습니다.

## 튜플 어노테이트 하기

파이썬의 대부분의 컨테이너에 대해, 형 시스템은 컨테이너의 모든 요소가 같은 형일 것으로 가정합니다. 예를 들어:

```python
from collections.abc import Mapping

# Type checker will infer that all elements in ``x`` are meant to be ints
x: list[int] = []

# Type checker error: ``list`` only accepts a single type argument:
y: list[int, str] = [1, 'foo']

# Type checker will infer that all keys in ``z`` are meant to be strings,
# and that all values in ``z`` are meant to be either strings or ints
z: Mapping[str, str | int] = {}
```

[`list`](../builtins/stdtypes.md#list "list")는 하나의 형 인자만 받아들이므로, 형 검사기는 위의 `y` 대입에서 에러를 낼 것입니다. 마찬가지로, [`Mapping`](collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")은 두 개의 형 인자만 받아들입니다: 첫 번째는 키의 형을 나타내고, 두 번째는 값의 형을 나타냅니다.

그러나 다른 대부분의 파이썬 컨테이너와 달리, 관용적인 파이썬 코드에서 튜플은 모두 같은 형이 아닌 요소를 갖는 경우가 흔합니다. 이러한 이유로, 튜플은 파이썬의 형 시스템에서 특별하게 처리됩니다. [`tuple`](../builtins/stdtypes.md#tuple "tuple")은 *임의의 수*의 형 인자를 받아들입니다:

```python
# OK: ``x`` is assigned to a tuple of length 1 where the sole element is an int
x: tuple[int] = (5,)

# OK: ``y`` is assigned to a tuple of length 2;
# element 1 is an int, element 2 is a str
y: tuple[int, str] = (5, "foo")

# Error: the type annotation indicates a tuple of length 1,
# but ``z`` has been assigned to a tuple of length 3
z: tuple[int] = (1, 2, 3)
```

*임의의* 길이일 수 있고 모든 요소가 같은 형 `T`인 튜플을 나타내려면, 리터럴 생략 부호 `...`을 사용하세요: `tuple[T, ...]`. 빈 튜플을 나타내려면, `tuple[()]`를 사용하세요. 일반 `tuple`을 어노테이션으로 사용하는 것은 `tuple[Any, ...]`를 사용하는 것과 동등합니다:

```python
x: tuple[int, ...] = (1, 2)
# These reassignments are OK: ``tuple[int, ...]`` indicates x can be of any length
x = (1, 2, 3)
x = ()
# This reassignment is an error: all elements in ``x`` must be ints
x = ("foo", "bar")

# ``y`` can only ever be assigned to an empty tuple
y: tuple[()] = ()

z: tuple = ("foo", "bar")
# These reassignments are OK: plain ``tuple`` is equivalent to ``tuple[Any, ...]``
z = (1, 2, 3)
z = ()
```

## 클래스 객체의 형

`C`로 어노테이트 된 변수는 `C` 형의 값을 받아들일 수 있습니다. 반대로, `type[C]`(또는 폐지된 [`typing.Type[C]`](#typing.Type "typing.Type"))로 어노테이트 된 변수는 클래스 자체인 값을 받아들일 수 있습니다 – 구체적으로, `C`의 *클래스 객체*를 받아들입니다. 예를 들어:

```python
a = 3         # Has type ``int``
b = int       # Has type ``type[int]``
c = type(a)   # Also has type ``type[int]``
```

`type[C]`는 공변적(covariant)임에 유의하세요:

```python
class User: ...
class ProUser(User): ...
class TeamUser(User): ...

def make_new_user(user_class: type[User]) -> User:
    # ...
    return user_class()

make_new_user(User)      # OK
make_new_user(ProUser)   # Also OK: ``type[ProUser]`` is a subtype of ``type[User]``
make_new_user(TeamUser)  # Still fine
make_new_user(User())    # Error: expected ``type[User]`` but got ``User``
make_new_user(int)       # Error: ``type[int]`` is not a subtype of ``type[User]``
```

[`type`](../builtins/functions.md#type "type")의 유일한 유효 매개 변수는 클래스, [`Any`](#typing.Any "typing.Any"), [형 변수](#generics) 및 이러한 형의 임의의 유니언입니다. 예를 들어:

```python
def new_non_team_user(user_class: type[BasicUser | ProUser]): ...

new_non_team_user(BasicUser)  # OK
new_non_team_user(ProUser)    # OK
new_non_team_user(TeamUser)   # Error: ``type[TeamUser]`` is not a subtype
                              # of ``type[BasicUser | ProUser]``
new_non_team_user(User)       # Also an error
```

`type[Any]`는 파이썬의 [메타 클래스 계층](../reference/datamodel.md#metaclasses)의 루트인 [`type`](../builtins/functions.md#type "type")과 동등합니다.

## 제너레이터와 코루틴 어노테이트 하기

제너레이터는 제네릭 형 [`Generator[YieldType, SendType, ReturnType]`](collections.abc.md#collections.abc.Generator "collections.abc.Generator")를 사용하여 어노테이트 할 수 있습니다. 예를 들어:

```python
def echo_round() -> Generator[int, float, str]:
    sent = yield 0
    while sent >= 0:
        sent = yield round(sent)
    return 'Done'
```

표준 라이브러리의 다른 많은 제네릭 클래스와 달리, [`Generator`](collections.abc.md#collections.abc.Generator "collections.abc.Generator")의 `SendType`은 공변적이거나 불변적이지 않고 반변적으로(contravariantly) 동작함에 유의하세요.

`SendType`과 `ReturnType` 매개 변수의 기본값은 `None`입니다:

```python
def infinite_stream(start: int) -> Generator[int]:
    while True:
        yield start
        start += 1
```

이러한 형을 명시적으로 설정할 수도 있습니다:

```python
def infinite_stream(start: int) -> Generator[int, None, None]:
    while True:
        yield start
        start += 1
```

값만 산출하는 간단한 제너레이터는 반환형이 [`Iterable[YieldType]`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")이나 [`Iterator[YieldType]`](collections.abc.md#collections.abc.Iterator "collections.abc.Iterator")인 것으로 어노테이트 할 수도 있습니다:

```python
def infinite_stream(start: int) -> Iterator[int]:
    while True:
        yield start
        start += 1
```

비동기 제너레이터도 비슷한 방식으로 처리되지만, `ReturnType` 형 인자를 기대하지 않습니다 ([`AsyncGenerator[YieldType, SendType]`](collections.abc.md#collections.abc.AsyncGenerator "collections.abc.AsyncGenerator")). `SendType` 인자의 기본값은 `None`이므로, 다음 정의는 동등합니다:

```python
async def infinite_stream(start: int) -> AsyncGenerator[int]:
    while True:
        yield start
        start = await increment(start)

async def infinite_stream(start: int) -> AsyncGenerator[int, None]:
    while True:
        yield start
        start = await increment(start)
```

동기적인 경우와 마찬가지로, [`AsyncIterable[YieldType]`](collections.abc.md#collections.abc.AsyncIterable "collections.abc.AsyncIterable")과 [`AsyncIterator[YieldType]`](collections.abc.md#collections.abc.AsyncIterator "collections.abc.AsyncIterator")도 사용할 수 있습니다:

```python
async def infinite_stream(start: int) -> AsyncIterator[int]:
    while True:
        yield start
        start = await increment(start)
```

코루틴은 [`Coroutine[YieldType, SendType, ReturnType]`](collections.abc.md#collections.abc.Coroutine "collections.abc.Coroutine")을 사용하여 어노테이트 할 수 있습니다. 제네릭 인자는 [`Generator`](collections.abc.md#collections.abc.Generator "collections.abc.Generator")의 인자에 해당합니다, 예를 들어:

```python
from collections.abc import Coroutine
c: Coroutine[list[str], str, int]  # Some coroutine defined elsewhere
x = c.send('hi')                   # Inferred type of 'x' is list[str]
async def bar() -> None:
    y = await c                    # Inferred type of 'y' is int
```

## 사용자 정의 제네릭 형

사용자 정의 클래스는 제네릭 클래스로 정의 할 수 있습니다.

```python
from logging import Logger

class LoggedVar[T]:
    def __init__(self, value: T, name: str, logger: Logger) -> None:
        self.name = name
        self.logger = logger
        self.value = value

    def set(self, new: T) -> None:
        self.log('Set ' + repr(self.value))
        self.value = new

    def get(self) -> T:
        self.log('Get ' + repr(self.value))
        return self.value

    def log(self, message: str) -> None:
        self.logger.info('%s: %s', self.name, message)
```

이 문법은 클래스 `LoggedVar`가 단일 [형 변수](#typevar) `T`를 중심으로 매개 변수화되었음을 나타냅니다. 이는 또한 `T`를 클래스 본문 내에서 유효한 형으로 만듭니다.

제네릭 클래스는 묵시적으로 [`Generic`](#typing.Generic "typing.Generic")을 상속합니다. 파이썬 3.11 이하와의 호환성을 위해, 제네릭 클래스임을 나타내기 위해 `Generic`을 명시적으로 상속하는 것도 가능합니다:

```python
from typing import TypeVar, Generic

T = TypeVar('T')

class LoggedVar(Generic[T]):
    ...
```

제네릭 클래스에는 [`__class_getitem__()`](../reference/datamodel.md#object.__class_getitem__ "object.__class_getitem__") 메서드가 있어서, 실행 시간에 매개 변수화할 수 있습니다 (예를 들어 아래의 `LoggedVar[int]`):

```python
from collections.abc import Iterable

def zero_all_vars(vars: Iterable[LoggedVar[int]]) -> None:
    for var in vars:
        var.set(0)
```

제네릭 형은 임의의 수의 형 변수를 가질 수 있습니다. 모든 종류의 [`TypeVar`](#typing.TypeVar "typing.TypeVar")가 제네릭 형의 매개 변수로 허용됩니다:

```python
from typing import TypeVar, Generic, Sequence

class WeirdTrio[T, B: Sequence[bytes], S: (int, str)]:
    ...

OldT = TypeVar('OldT', contravariant=True)
OldB = TypeVar('OldB', bound=Sequence[bytes], covariant=True)
OldS = TypeVar('OldS', int, str)

class OldWeirdTrio(Generic[OldT, OldB, OldS]):
    ...
```

[`Generic`](#typing.Generic "typing.Generic")에 대한 각 형 변수 인자는 달라야 합니다. 그래서 이것은 잘못되었습니다:

```python
from typing import TypeVar, Generic
...

class Pair[M, M]:  # SyntaxError
    ...

T = TypeVar('T')

class Pair(Generic[T, T]):   # INVALID
    ...
```

제네릭 클래스는 다른 클래스를 상속할 수도 있습니다:

```python
from collections.abc import Sized

class LinkedList[T](Sized):
    ...
```

제네릭 클래스를 상속할 때, 일부 형 매개 변수를 고정할 수 있습니다:

```python
from collections.abc import Mapping

class MyDict[T](Mapping[str, T]):
    ...
```

이 경우 `MyDict`는 단일 매개 변수 `T`를 갖습니다.

형 매개 변수를 지정하지 않고 제네릭 클래스를 사용하면 각 위치에 [`Any`](#typing.Any "typing.Any")를 가정합니다. 다음 예에서, `MyIterable`은 제네릭이 아니지만 묵시적으로 `Iterable[Any]`를 상속합니다:

```python
from collections.abc import Iterable

class MyIterable(Iterable): # Same as Iterable[Any]
    ...
```

사용자 정의 제네릭 형 에일리어스도 지원됩니다. 예:

```python
from collections.abc import Iterable

type Response[S] = Iterable[S] | int

# Return type here is same as Iterable[str] | int
def response(query: str) -> Response[str]:
    ...

type Vec[T] = Iterable[tuple[T, T]]

def inproduct[T: (int, float, complex)](v: Vec[T]) -> T: # Same as Iterable[tuple[T, T]]
    return sum(x*y for x, y in v)
```

이전 버전과의 호환성을 위해, 간단한 대입으로 제네릭 형 에일리어스를 만들 수도 있습니다:

```python
from collections.abc import Iterable
from typing import TypeVar

S = TypeVar("S")
Response = Iterable[S] | int
```

버전 3.7에서 변경: [`Generic`](#typing.Generic "typing.Generic")에는 더는 사용자 정의 메타 클래스가 없습니다.

버전 3.12에서 변경: 제네릭과 형 에일리어스에 대한 문법 지원은 버전 3.12에서 새로 추가되었습니다. 이전에는, 제네릭 클래스는 [`Generic`](#typing.Generic "typing.Generic")을 명시적으로 상속하거나 베이스 중 하나에 형 변수를 포함해야 했습니다.

매개 변수 표현식에 대한 사용자 정의 제네릭도 `[**P]` 형식의 매개 변수 명세 변수를 통해 지원됩니다. 매개 변수 명세 변수는 `typing` 모듈에서 특수한 형 변수로 취급되므로 동작은 위에서 설명한 형 변수와 일관됩니다. 이에 대한 한 가지 예외는 형의 리스트를 사용하여 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")을 치환할 수 있다는 것입니다:

```python
>>> class Z[T, **P]: ...  # T is a TypeVar; P is a ParamSpec
...
>>> Z[int, [dict, float]]
__main__.Z[int, [dict, float]]
```

[`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")에 대해 제네릭인 클래스는 [`Generic`](#typing.Generic "typing.Generic")을 명시적으로 상속하여 만들 수도 있습니다. 이 경우, `**`는 사용되지 않습니다:

```python
from typing import ParamSpec, Generic

P = ParamSpec('P')

class Z(Generic[P]):
    ...
```

[`TypeVar`](#typing.TypeVar "typing.TypeVar")와 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")의 또 다른 차이점은, 매개 변수 명세 변수가 하나뿐인 제네릭은 미적인 이유로 `X[[Type1, Type2, ...]]`와 `X[Type1, Type2, ...]` 형식의 매개 변수 리스트를 모두 받아들인다는 것입니다. 내부적으로, 후자는 전자로 변환되므로, 다음은 동등합니다:

```python
>>> class X[**P]: ...
...
>>> X[int, str]
__main__.X[[int, str]]
>>> X[[int, str]]
__main__.X[[int, str]]
```

[`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")이 있는 제네릭은 주로 정적 형 검사를 위한 것이므로 경우에 따라 치환 후 올바른 `__parameters__`를 갖지 않을 수 있음에 유의하세요.

버전 3.10에서 변경: [`Generic`](#typing.Generic "typing.Generic")은 이제 매개 변수 표현식에 대해 매개 변수화할 수 있습니다. 자세한 내용은 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")과 [**PEP 612**](https://peps.python.org/pep-0612/)를 참조하세요.

사용자 정의 제네릭 클래스는 메타 클래스 충돌 없이 ABC를 베이스 클래스로 가질 수 있습니다. 제네릭 메타 클래스는 지원되지 않습니다. 제네릭을 매개 변수화한 결과는 캐시 되며, `typing` 모듈의 대부분의 형은 [해시 가능](../glossary.md#term-hashable)하고 동등성을 비교할 수 있습니다.

## [`Any`](#typing.Any "typing.Any") 형

특별한 종류의 형은 [`Any`](#typing.Any "typing.Any")입니다. 정적 형 검사기는 모든 형을 `Any`에 대입할 수 있는 것으로, `Any`를 모든 형에 대입할 수 있는 것으로 취급합니다.

이것은 [`Any`](#typing.Any "typing.Any") 형의 값에 대해 어떤 연산이나 메서드 호출을 수행하고, 그것을 임의의 변수에 대입할 수 있다는 것을 의미합니다:

```python
from typing import Any

a: Any = None
a = []          # OK
a = 2           # OK

s: str = ''
s = a           # OK

def foo(item: Any) -> int:
    # Passes type checking; 'item' could be any type,
    # and that type might have a 'bar' method
    item.bar()
    ...
```

[`Any`](#typing.Any "typing.Any") 형의 값을 더 정밀한 형에 대입할 때 형 검사가 수행되지 않음에 유의하세요. 예를 들어, `s`가 [`str`](../builtins/stdtypes.md#str "str") 형으로 선언되고 실행 시간에 [`int`](../builtins/functions.md#int "int") 값을 받더라도 정적 형 검사기는 `a`를 `s`에 대입할 때 에러를 보고하지 않았습니다!

또한, 반환형이나 매개 변수 형이 없는 모든 함수는 묵시적으로 [`Any`](#typing.Any "typing.Any") 기본값을 사용합니다:

```python
def legacy_parser(text):
    ...
    return data

# A static type checker will treat the above
# as having the same signature as:
def legacy_parser(text: Any) -> Any:
    ...
    return data
```

이 동작은 여러분이 동적으로 형이 지정되는 코드와 정적으로 형이 지정되는 코드를 혼합해야 할 때 [`Any`](#typing.Any "typing.Any")를 *탈출구*로 사용할 수 있도록 합니다.

[`Any`](#typing.Any "typing.Any")의 동작과 [`object`](../builtins/functions.md#object "object")의 동작을 대조하십시오. `Any`와 유사하게, 모든 형은 `object`의 서브 형입니다. 그러나, `Any`와는 달리, 그 반대는 사실이 아닙니다: `object`는 다른 모든 형의 서브 형이 *아닙*니다.

이것은 값의 형이 [`object`](../builtins/functions.md#object "object")일 때, 형 검사기가 그것에 대한 거의 모든 연산을 거부하고, 그것을 더 특수한 형의 변수에 대입(또는 그것을 반환 값으로 사용)하는 것이 형 에러임을 의미합니다. 예를 들면:

```python
def hash_a(item: object) -> int:
    # Fails type checking; an object does not have a 'magic' method.
    item.magic()
    ...

def hash_b(item: Any) -> int:
    # Passes type checking
    item.magic()
    ...

# Passes type checking, since ints and strs are subclasses of object
hash_a(42)
hash_a("foo")

# Passes type checking, since Any is assignable to all types
hash_b(42)
hash_b("foo")
```

값이 형 안전한 방식으로 모든 형이 될 수 있음을 표시하려면 [`object`](../builtins/functions.md#object "object")를 사용하십시오. 값이 동적으로 형이 지정됨을 표시하려면 [`Any`](#typing.Any "typing.Any")를 사용하십시오.

## 명목적 대 구조적 서브 타이핑

처음에 [**PEP 484**](https://peps.python.org/pep-0484/)는 파이썬 정적 형 시스템을 *명목적 서브 타이핑(nominal subtyping)*을 사용하는 것으로 정의했습니다. 이는 `A`가 `B`의 서브 클래스인 경우에만 클래스 `B`가 기대되는 곳에 클래스 `A`가 허용됨을 의미합니다.

이 요구 사항은 이전에 [`Iterable`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")과 같은 추상 베이스 클래스에도 적용되었습니다. 이 접근 방식의 문제점은 이것을 지원하려면 클래스를 명시적으로 표시해야만 한다는 점입니다. 이는 파이썬답지 않고 관용적인 동적으로 형이 지정된 파이썬 코드에서 일반적으로 수행하는 것과는 다릅니다. 예를 들어, 이것은 [**PEP 484**](https://peps.python.org/pep-0484/)를 만족합니다:

```python
from collections.abc import Sized, Iterable, Iterator

class Bucket(Sized, Iterable[int]):
    ...
    def __len__(self) -> int: ...
    def __iter__(self) -> Iterator[int]: ...
```

[**PEP 544**](https://peps.python.org/pep-0544/)는 사용자가 클래스 정의에 명시적인 베이스 클래스 없이 위의 코드를 작성할 수 있도록 하여 이 문제를 해결하며, 정적 형 검사기가 `Bucket`을 묵시적으로 `Sized`와 `Iterable[int]`의 서브 형으로 간주하도록 합니다. 이것을 *구조적 서브 타이핑(structural subtyping)*(또는 정적 덕 타이핑)이라고 합니다:

```python
from collections.abc import Iterator, Iterable

class Bucket:  # Note: no base classes
    ...
    def __len__(self) -> int: ...
    def __iter__(self) -> Iterator[int]: ...

def collect(items: Iterable[int]) -> int: ...
result = collect(Bucket())  # Passes type check
```

또한, 특별한 클래스 [`Protocol`](#typing.Protocol "typing.Protocol")을 서브 클래싱 함으로써, 사용자는 새로운 사용자 정의 프로토콜을 정의하여 구조적 서브 타이핑을 완전히 누릴 수 있습니다 (아래 예를 참조하십시오).

## 모듈 내용

`typing` 모듈은 다음 클래스, 함수 및 데코레이터를 정의합니다.

### 특수 타이핑 프리미티브

#### 특수형

이들은 어노테이션에서 형으로 사용할 수 있습니다. `[]`를 사용하는 서브스크립션을 지원하지 않습니다.

**typing.Any**
  제한되지 않는 형을 나타내는 특수형.

  - 모든 형은 [`Any`](#typing.Any "typing.Any")에 대입할 수 있습니다.
  - [`Any`](#typing.Any "typing.Any")는 모든 형에 대입할 수 있습니다.

  버전 3.11에서 변경: [`Any`](#typing.Any "typing.Any")는 이제 베이스 클래스로 사용할 수 있습니다. 이는 어디서나 덕 타이핑 할 수 있거나 매우 동적인 클래스에서 형 검사기 에러를 피하는 데 유용할 수 있습니다.

**typing.AnyStr**
  [제약된 타입 변수](#typing-constrained-typevar).

  정의:

  ```python
  AnyStr = TypeVar('AnyStr', str, bytes)
  ```

  `AnyStr`은 [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 인자를 받아들일 수 있지만 둘을 섞는 것은 허용할 수 없는 함수에 사용하기 위한 것입니다.

  예를 들면:

  ```python
  def concat(a: AnyStr, b: AnyStr) -> AnyStr:
      return a + b

  concat("foo", "bar")    # OK, output has type 'str'
  concat(b"foo", b"bar")  # OK, output has type 'bytes'
  concat("foo", b"bar")   # Error, cannot mix str and bytes
  ```

  이름에도 불구하고, `AnyStr`은 [`Any`](#typing.Any "typing.Any") 형과 아무 관련이 없으며, “임의의 문자열”을 의미하지도 않음에 유의하세요. 특히, `AnyStr`과 `str | bytes`는 서로 다르며 사용 사례도 다릅니다:

  ```python
  # Invalid use of AnyStr:
  # The type variable is used only once in the function signature,
  # so cannot be "solved" by the type checker
  def greet_bad(cond: bool) -> AnyStr:
      return "hi there!" if cond else b"greetings!"

  # The better way of annotating this function:
  def greet_proper(cond: bool) -> str | bytes:
      return "hi there!" if cond else b"greetings!"
  ```

  Deprecated since version 3.13, will be removed in version 3.18: 새로운 [형 매개 변수 문법](../reference/compound_stmts.md#type-params)을 위해 폐지되었습니다. `AnyStr`을 임포트 하는 대신 `class A[T: (str, bytes)]: ...`를 사용하세요. 자세한 내용은 [**PEP 695**](https://peps.python.org/pep-0695/)를 참조하세요.

  파이썬 3.16에서, `AnyStr`은 `typing.__all__`에서 제거되며, 액세스하거나 `typing`에서 임포트 하면 실행 시간에 폐지 경고가 발생합니다. `AnyStr`은 파이썬 3.18에서 `typing`에서 제거됩니다.

**typing.LiteralString**
  리터럴 문자열만 포함하는 특수형.

  모든 문자열 리터럴은 `LiteralString`과 호환되며, 다른 `LiteralString`도 마찬가지입니다. 그러나, 단지 `str`로 형이 지정된 객체는 그렇지 않습니다. `LiteralString` 형의 객체를 조합하여 만들어진 문자열도 `LiteralString`으로 허용됩니다.

  예:

  ```python
  def run_query(sql: LiteralString) -> None:
      ...

  def caller(arbitrary_string: str, literal_string: LiteralString) -> None:
      run_query("SELECT * FROM students")  # OK
      run_query(literal_string)  # OK
      run_query("SELECT * FROM " + literal_string)  # OK
      run_query(arbitrary_string)  # type checker error
      run_query(  # type checker error
          f"SELECT * FROM students WHERE name = {arbitrary_string}"
      )
  ```

  `LiteralString`은 임의의 사용자 생성 문자열이 문제를 일으킬 수 있는 민감한 API에 유용합니다. 예를 들어, 형 검사기 에러를 발생시키는 위의 두 경우는 SQL 주입 공격에 취약할 수 있습니다.

  자세한 내용은 [**PEP 675**](https://peps.python.org/pep-0675/)를 참조하세요.

  버전 3.11에 추가.

**typing.Never**

**typing.NoReturn**
  `Never`와 `NoReturn`은 멤버가 없는 형인 [바닥형(bottom type)](https://en.wikipedia.org/wiki/Bottom_type)을 나타냅니다.

  [`sys.exit()`](sys.md#sys.exit "sys.exit")와 같이 함수가 절대 반환하지 않음을 나타내는 데 사용할 수 있습니다:

  ```python
  from typing import Never  # or NoReturn

  def stop() -> Never:
      raise RuntimeError('no way')
  ```

  또는 [`assert_never()`](#typing.assert_never "typing.assert_never")와 같이 유효한 인자가 없으므로 절대 호출되지 않아야 하는 함수를 정의하는 데 사용할 수 있습니다:

  ```python
  from typing import Never  # or NoReturn

  def never_call_me(arg: Never) -> None:
      pass

  def int_or_str(arg: int | str) -> None:
      never_call_me(arg)  # type checker error
      match arg:
          case int():
              print("It's an int")
          case str():
              print("It's a str")
          case _:
              never_call_me(arg)  # OK, arg is of type Never (or NoReturn)
  ```

  `Never`와 `NoReturn`은 형 시스템에서 같은 의미를 가지며 정적 형 검사기는 둘을 동등하게 취급합니다.

  버전 3.6.2에 추가: [`NoReturn`](#typing.NoReturn "typing.NoReturn")을 추가했습니다.

  버전 3.11에 추가: [`Never`](#typing.Never "typing.Never")를 추가했습니다.

**typing.Self**
  현재 둘러싸인 클래스를 나타내는 특수형.

  예를 들면:

  ```python
  from typing import Self, reveal_type

  class Foo:
      def return_self(self) -> Self:
          ...
          return self

  class SubclassOfFoo(Foo): pass

  reveal_type(Foo().return_self())  # Revealed type is "Foo"
  reveal_type(SubclassOfFoo().return_self())  # Revealed type is "SubclassOfFoo"
  ```

  이 어노테이션은 다음과 의미상 동등하지만, 더 간결한 방식입니다:

  ```python
  from typing import TypeVar

  Self = TypeVar("Self", bound="Foo")

  class Foo:
      def return_self(self: Self) -> Self:
          ...
          return self
  ```

  일반적으로, 위의 예와 같이 무언가가 `self`를 반환하면, 반환 어노테이션으로 `Self`를 사용해야 합니다. `Foo.return_self`가 `"Foo"`를 반환하는 것으로 어노테이트 되었다면, 형 검사기는 `SubclassOfFoo.return_self`에서 반환된 객체를 `SubclassOfFoo`가 아닌 `Foo` 형으로 추론할 것입니다.

  다른 일반적인 사용 사례는 다음과 같습니다:

  - 대체 생성자로 사용되고 `cls` 매개 변수의 인스턴스를 반환하는 [`classmethod`](../builtins/functions.md#classmethod "classmethod")들.
  - self를 반환하는 [`__enter__()`](../reference/datamodel.md#object.__enter__ "object.__enter__") 메서드를 어노테이트 하기.

  클래스가 서브 클래싱될 때 메서드가 서브 클래스의 인스턴스를 반환한다고 보장되지 않으면 `Self`를 반환 어노테이션으로 사용해서는 안 됩니다:

  ```python
  class Eggs:
      # Self would be an incorrect return annotation here,
      # as the object returned is always an instance of Eggs,
      # even in subclasses
      def returns_eggs(self) -> "Eggs":
          return Eggs()
  ```

  자세한 내용은 [**PEP 673**](https://peps.python.org/pep-0673/)을 참조하세요.

  버전 3.11에 추가.

**typing.TypeAlias**
  [형 에일리어스](#type-aliases)를 명시적으로 선언하기 위한 특수 어노테이션.

  예를 들면:

  ```python
  from typing import TypeAlias

  Factors: TypeAlias = list[int]
  ```

  `TypeAlias`는 이전 파이썬 버전에서 전방 참조를 사용하는 에일리어스를 어노테이트 하는 데 특히 유용한데, 형 검사기가 이를 일반 변수 대입과 구별하기 어려울 수 있기 때문입니다:

  ```python
  from typing import Generic, TypeAlias, TypeVar

  T = TypeVar("T")

  # "Box" does not exist yet,
  # so we have to use quotes for the forward reference on Python <3.12.
  # Using ``TypeAlias`` tells the type checker that this is a type alias declaration,
  # not a variable assignment to a string.
  BoxOfStrings: TypeAlias = "Box[str]"

  class Box(Generic[T]):
      @classmethod
      def make_box_of_strings(cls) -> BoxOfStrings: ...
  ```

  자세한 내용은 [**PEP 613**](https://peps.python.org/pep-0613/)을 참조하세요.

  버전 3.10에 추가.

  버전 3.12부터 폐지됨: [`TypeAlias`](#typing.TypeAlias "typing.TypeAlias")는 [`TypeAliasType`](#typing.TypeAliasType "typing.TypeAliasType")의 인스턴스를 만들고 전방 참조를 기본적으로 지원하는 [`type`](../reference/simple_stmts.md#type) 문을 위해 폐지되었습니다. `TypeAlias`와 `TypeAliasType`은 비슷한 목적을 수행하고 이름도 비슷하지만, 서로 별개이며 후자는 전자의 형이 아님에 유의하세요. `TypeAlias`의 제거는 현재 계획되어 있지 않지만, 사용자는 `type` 문으로 이전하는 것이 좋습니다.

#### 특수 형태

이들은 어노테이션에서 형으로 사용할 수 있습니다. 모두 `[]`를 사용하는 서브스크립션을 지원하지만, 각각 고유한 문법이 있습니다.

**class typing.Union**
  유니언형; `Union[X, Y]`는 `X | Y`와 동등하며 X나 Y를 의미합니다.

  유니언을 정의하려면, 예를 들어 `Union[int, str]`이나 줄임 표현 `int | str`을 사용하세요. 줄임 표현을 사용하는 것이 좋습니다. 세부 사항:

  - 인자는 형이어야 하며 적어도 하나 있어야 합니다.
  - 공용체의 공용체는 펼쳐집니다, 예를 들어:

    ```python
    Union[Union[int, str], float] == Union[int, str, float]
    ```

    그러나, 하부 [`TypeAliasType`](#typing.TypeAliasType "typing.TypeAliasType")의 평가를 강제하지 않도록, 형 에일리어스를 통해 참조되는 유니언에는 적용되지 않습니다:

    ```python
    type A = Union[int, str]
    Union[A, float] != Union[int, str, float]
    ```
  - 단일 인자의 공용체는 사라집니다. 예를 들어:

    ```python
    Union[int] == int  # The constructor actually returns int
    ```
  - 중복 인자는 건너뜁니다. 예를 들어:

    ```python
    Union[int, str, int] == Union[int, str] == int | str
    ```
  - 공용체를 비교할 때, 인자 순서가 무시됩니다, 예를 들어:

    ```python
    Union[int, str] == Union[str, int]
    ```
  - `Union`을 서브 클래싱하거나 인스턴스화 할 수 없습니다.
  - `Union[X][Y]`라고 쓸 수 없습니다.

  버전 3.7에서 변경: 실행 시간에 공용체의 명시적 서브 클래스를 제거하지 않습니다.

  버전 3.10에서 변경: 이제 유니언을 `X | Y`로 쓸 수 있습니다. [유니언형 표현식](../builtins/stdtypes.md#types-union)을 참조하세요.

  버전 3.14에서 변경: [`types.UnionType`](types.md#types.UnionType "types.UnionType")은 이제 [`Union`](#typing.Union "typing.Union")의 에일리어스이며, `Union[int, str]`과 `int | str`은 모두 같은 클래스의 인스턴스를 만듭니다. 실행 시간에 객체가 `Union`인지 확인하려면, `isinstance(obj, Union)`을 사용하세요. 이전 버전의 파이썬과의 호환성을 위해서는, `get_origin(obj) is typing.Union or get_origin(obj) is types.UnionType`을 사용하세요.

**typing.Optional**
  `Optional[X]`는 `X | None`(또는 `Union[X, None]`)과 동등합니다.

  이는 기본값을 갖는 선택적 인자와 같은 개념이 아님에 유의하십시오. 단지 선택적이기 때문에 기본값을 갖는 선택적 인자가 형 어노테이션에 `Optional` 한정자가 필요하지는 않습니다. 예를 들면:

  ```python
  def foo(arg: int = 0) -> None:
      ...
  ```

  한편, 명시적인 `None` 값이 허용되면, 인자가 선택적인지와 관계없이 `Optional`을 사용하는 것이 적합합니다. 예를 들면:

  ```python
  def foo(arg: Optional[int] = None) -> None:
      ...
  ```

  버전 3.10에서 변경: 이제 Optional을 `X | None`으로 쓸 수 있습니다. [유니언형 표현식](../builtins/stdtypes.md#types-union)을 참조하세요.

**typing.Concatenate**
  고차 함수를 어노테이트 하기 위한 특수 형식.

  `Concatenate`는 [Callable](#annotating-callables)및 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")과 함께 사용하여 다른 콜러블의 매개 변수를 추가, 제거 또는 변환하는 고차 콜러블을 어노테이트 할 수 있습니다. 사용법은 `Concatenate[Arg1Type, Arg2Type, ..., ParamSpecVariable]` 형식입니다. `Concatenate`는 [Callable](#annotating-callables) 형 힌트에서 사용될 때와 `ParamSpec` 매개 변수가 있는 사용자 정의 제네릭 클래스를 인스턴스화 할 때 유효합니다. `Concatenate`의 마지막 매개 변수는 `ParamSpec`이나 생략 부호(`...`)여야 합니다.

  예를 들어, 데코레이트 된 함수에 [`threading.Lock`](threading.md#threading.Lock "threading.Lock")을 제공하는 데코레이터 `with_lock`을 어노테이트 하려면, `Concatenate`를 사용하여 `with_lock`이 첫 번째 인자로 `Lock`을 취하는 콜러블을 기대하고, 다른 형 서명을 가진 콜러블을 반환함을 나타낼 수 있습니다. 이 경우, [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")은 반환된 콜러블의 매개 변수 형이 전달되는 콜러블의 매개 변수 형에 의존함을 나타냅니다:

  ```python
  from collections.abc import Callable
  from threading import Lock
  from typing import Concatenate

  # Use this lock to ensure that only one thread is executing a function
  # at any time.
  my_lock = Lock()

  def with_lock[**P, R](f: Callable[Concatenate[Lock, P], R]) -> Callable[P, R]:
      '''A type-safe decorator which provides a lock.'''
      def inner(*args: P.args, **kwargs: P.kwargs) -> R:
          # Provide the lock as the first argument.
          return f(my_lock, *args, **kwargs)
      return inner

  @with_lock
  def sum_threadsafe(lock: Lock, numbers: list[float]) -> float:
      '''Add a list of numbers together in a thread-safe manner.'''
      with lock:
          return sum(numbers)

  # We don't need to pass in the lock ourselves thanks to the decorator.
  sum_threadsafe([1.1, 2.2, 3.3])
  ```

  버전 3.10에 추가.

  더 보기

  - [**PEP 612**](https://peps.python.org/pep-0612/) – 매개 변수 명세 변수 (`ParamSpec`과 `Concatenate`를 도입한 PEP)
  - [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")
  - [콜러블 객체 어노테이트 하기](#annotating-callables)

**typing.Literal**
  “리터럴 형”을 정의하기 위한 특수 형 형식.

  `Literal`은 어노테이트 된 객체가 제공된 리터럴 중 하나와 동등한 값을 가짐을 형 검사기에 나타내는 데 사용할 수 있습니다.

  예를 들면:

  ```python
  def validate_simple(data: Any) -> Literal[True]:  # always returns True
      ...

  type Mode = Literal['r', 'rb', 'w', 'wb']
  def open_helper(file: str, mode: Mode) -> str:
      ...

  open_helper('/some/path', 'r')      # Passes type check
  open_helper('/other/path', 'typo')  # Error in type checker
  ```

  `Literal[...]`은 서브 클래싱 될 수 없습니다. 실행 시간에는, 임의의 값이 `Literal[...]`에 대한 형 인자로 허용되지만, 형 검사기는 제한을 부과할 수 있습니다. 리터럴 형에 대한 자세한 내용은 [**PEP 586**](https://peps.python.org/pep-0586/)을 참조하십시오.

  추가 세부 사항:

  - 인자는 리터럴 값이어야 하고 적어도 하나가 있어야 합니다.
  - 중첩된 `Literal` 형은 평탄화됩니다, 예를 들어:

    ```python
    assert Literal[Literal[1, 2], 3] == Literal[1, 2, 3]
    ```

    그러나, 하부 [`TypeAliasType`](#typing.TypeAliasType "typing.TypeAliasType")의 평가를 강제하지 않도록, 형 에일리어스를 통해 참조되는 `Literal` 형에는 적용되지 않습니다:

    ```python
    type A = Literal[1, 2]
    assert Literal[A, 3] != Literal[1, 2, 3]
    ```
  - 중복 인자는 건너뜁니다. 예를 들어:

    ```python
    assert Literal[1, 2, 1] == Literal[1, 2]
    ```
  - 리터럴을 비교할 때, 인자 순서는 무시됩니다, 예를 들어:

    ```python
    assert Literal[1, 2] == Literal[2, 1]
    ```
  - `Literal`을 서브 클래싱하거나 인스턴스화 할 수 없습니다.
  - `Literal[X][Y]`를 쓸 수 없습니다.

  버전 3.8에 추가.

  버전 3.9.1에서 변경: `Literal`은 이제 매개 변수의 중복을 제거합니다. `Literal` 객체의 동등 비교는 더는 순서에 의존하지 않습니다. `Literal` 객체는 이제 매개 변수 중 하나가 [해시 가능](../glossary.md#term-hashable)하지 않으면 동등 비교 중에 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError") 예외를 발생시킵니다.

**typing.ClassVar**
  클래스 변수를 표시하기 위한 특수 형 구조물.

  [**PEP 526**](https://peps.python.org/pep-0526/)에서 소개된 것처럼, ClassVar로 감싼 변수 어노테이션은 주어진 어트리뷰트가 클래스 변수로 사용되도록 의도되었으며 해당 클래스의 인스턴스에 설정되어서는 안 됨을 나타냅니다. 용법:

  ```python
  class Starship:
      stats: ClassVar[dict[str, int]] = {} # class variable
      damage: int = 10                     # instance variable
  ```

  [`ClassVar`](#typing.ClassVar "typing.ClassVar")는 형만 받아들이며 더는 서브 스크립트 할 수 없습니다.

  [`ClassVar`](#typing.ClassVar "typing.ClassVar")는 그 자체로 클래스가 아니며, [`isinstance()`](../builtins/functions.md#isinstance "isinstance")나 [`issubclass()`](../builtins/functions.md#issubclass "issubclass")와 함께 사용할 수 없습니다. `ClassVar`는 파이썬 런타임 동작을 변경하지 않지만, 정적 형 검사기에서 사용할 수 있습니다. 예를 들어, 형 검사기는 다음 코드를 에러로 표시할 수 있습니다:

  ```python
  enterprise_d = Starship(3000)
  enterprise_d.stats = {} # Error, setting class variable on instance
  Starship.stats = {}     # This is OK
  ```

  버전 3.5.3에 추가.

  버전 3.13에서 변경: 이제 [`ClassVar`](#typing.ClassVar "typing.ClassVar")를 [`Final`](#typing.Final "typing.Final")에 중첩할 수 있으며 그 반대도 가능합니다.

**typing.Final**
  최종 이름을 형 검사기에 나타내기 위한 특수 형 구조.

  최종 이름은 어떤 스코프에서도 다시 대입할 수 없습니다. 클래스 스코프에서 선언된 최종 이름은 서브 클래스에서 재정의될 수 없습니다.

  예를 들면:

  ```python
  MAX_SIZE: Final = 9000
  MAX_SIZE += 1  # Error reported by type checker

  class Connection:
      TIMEOUT: Final[int] = 10

  class FastConnector(Connection):
      TIMEOUT = 1  # Error reported by type checker
  ```

  이러한 속성에 대한 실행 시간 검사는 없습니다. 자세한 내용은 [**PEP 591**](https://peps.python.org/pep-0591/)을 참조하십시오.

  버전 3.8에 추가.

  버전 3.13에서 변경: 이제 [`Final`](#typing.Final "typing.Final")을 [`ClassVar`](#typing.ClassVar "typing.ClassVar")에 중첩할 수 있으며 그 반대도 가능합니다.

**typing.Required**
  [`TypedDict`](#typing.TypedDict "typing.TypedDict") 키를 필수로 표시하기 위한 특수 형 구조.

  이는 주로 `total=False` TypedDict에 유용합니다. 자세한 내용은 [`TypedDict`](#typing.TypedDict "typing.TypedDict")와 [**PEP 655**](https://peps.python.org/pep-0655/)를 참조하세요.

  버전 3.11에 추가.

**typing.NotRequired**
  [`TypedDict`](#typing.TypedDict "typing.TypedDict") 키를 잠재적으로 누락될 수 있는 것으로 표시하기 위한 특수 형 구조.

  자세한 내용은 [`TypedDict`](#typing.TypedDict "typing.TypedDict")와 [**PEP 655**](https://peps.python.org/pep-0655/)를 참조하세요.

  버전 3.11에 추가.

**typing.ReadOnly**
  [`TypedDict`](#typing.TypedDict "typing.TypedDict")의 항목을 읽기 전용으로 표시하기 위한 특수 형 구조.

  예를 들면:

  ```python
  class Movie(TypedDict):
     title: ReadOnly[str]
     year: int

  def mutate_movie(m: Movie) -> None:
     m["year"] = 1999  # allowed
     m["title"] = "The Matrix"  # type checker error
  ```

  이 속성에 대한 실행 시간 검사는 없습니다.

  자세한 내용은 [`TypedDict`](#typing.TypedDict "typing.TypedDict")와 [**PEP 705**](https://peps.python.org/pep-0705/)를 참조하세요.

  버전 3.13에 추가.

**typing.Annotated**
  어노테이션에 문맥별 메타 데이터를 추가하기 위한 특수 형 형식.

  어노테이션 `Annotated[T, x]`를 사용하여 주어진 형 `T`에 메타 데이터 `x`를 추가하세요. `Annotated`를 사용하여 추가된 메타 데이터는 정적 분석 도구나 실행 시간에 사용할 수 있습니다. 실행 시간에, 메타 데이터는 `__metadata__` 어트리뷰트에 저장됩니다.

  라이브러리나 도구가 어노테이션 `Annotated[T, x]`를 만나고 메타 데이터에 대한 특별한 논리가 없으면, 메타 데이터를 무시하고 단순히 어노테이션을 `T`로 취급해야 합니다. 따라서, `Annotated`는 파이썬의 정적 형 시스템 외부의 목적으로 어노테이션을 사용하려는 코드에 유용할 수 있습니다.

  `Annotated[T, x]`를 어노테이션으로 사용해도 형 검사기가 메타 데이터 `x`를 단순히 무시하므로 `T`의 정적 형 검사가 여전히 가능합니다. 이런 식으로, `Annotated`는 형 시스템의 범위를 벗어나 어노테이션을 추가하는 데도 사용할 수 있지만 함수나 클래스의 형 검사를 완전히 비활성화하는 [`@no_type_check`](#typing.no_type_check "typing.no_type_check") 데코레이터와 다릅니다.

  메타 데이터를 해석하는 방법에 대한 책임은 `Annotated` 어노테이션을 만나는 도구나 라이브러리에 있습니다. `Annotated` 형을 만나는 도구나 라이브러리는 메타 데이터 요소를 훑어서 관심 대상인지 판별할 수 있습니다 (예를 들어, [`isinstance()`](../builtins/functions.md#isinstance "isinstance")를 사용하여).

  **Annotated[<type>, <metadata>]**

  다음은 범위 분석을 수행하는 경우 `Annotated`를 사용하여 형 어노테이션에 메타 데이터를 추가하는 방법의 예입니다:

  ```python
  @dataclass
  class ValueRange:
      lo: int
      hi: int

  T1 = Annotated[int, ValueRange(-10, 5)]
  T2 = Annotated[T1, ValueRange(-20, 3)]
  ```

  `Annotated`의 첫 번째 인자는 유효한 형이어야 합니다. `Annotated`는 가변 인자를 지원하므로 여러 메타 데이터 요소를 제공할 수 있습니다. 메타 데이터 요소의 순서는 보존되며 동등성 검사에 중요합니다:

  ```python
  @dataclass
  class ctype:
       kind: str

  a1 = Annotated[int, ValueRange(3, 10), ctype("char")]
  a2 = Annotated[int, ctype("char"), ValueRange(3, 10)]

  assert a1 != a2  # Order matters
  ```

  클라이언트가 하나의 어노테이션에 여러 메타 데이터 요소를 추가할 수 있는지와 해당 어노테이션을 병합하는 방법은 어노테이션을 소비하는 도구에 달려 있습니다.

  중첩된 `Annotated` 형은 평탄화됩니다. 메타 데이터 요소의 순서는 가장 안쪽 어노테이션부터 시작합니다:

  ```python
  assert Annotated[Annotated[int, ValueRange(3, 10)], ctype("char")] == Annotated[
      int, ValueRange(3, 10), ctype("char")
  ]
  ```

  그러나, 하부 [`TypeAliasType`](#typing.TypeAliasType "typing.TypeAliasType")의 평가를 강제하지 않도록, 형 에일리어스를 통해 참조되는 `Annotated` 형에는 적용되지 않습니다:

  ```python
  type From3To10[T] = Annotated[T, ValueRange(3, 10)]
  assert Annotated[From3To10[int], ctype("char")] != Annotated[
     int, ValueRange(3, 10), ctype("char")
  ]
  ```

  중복된 메타 데이터 요소는 제거되지 않습니다:

  ```python
  assert Annotated[int, ValueRange(3, 10)] != Annotated[
      int, ValueRange(3, 10), ValueRange(3, 10)
  ]
  ```

  `Annotated`는 중첩 및 제네릭 에일리어스와 함께 사용할 수 있습니다:

  > ```python
  > @dataclass
  > class MaxLen:
  >     value: int
  >
  > type Vec[T] = Annotated[list[tuple[T, T]], MaxLen(10)]
  >
  > # When used in a type annotation, a type checker will treat "V" the same as
  > # ``Annotated[list[tuple[int, int]], MaxLen(10)]``:
  > type V = Vec[int]
  > ```

  `Annotated`는 언패킹된 [`TypeVarTuple`](#typing.TypeVarTuple "typing.TypeVarTuple")과 함께 사용할 수 없습니다:

  ```python
  type Variadic[*Ts] = Annotated[*\Ts, Ann1] = Annotated[T1, T2, T3, ..., Ann1]  # NOT valid
  ```

  여기서 `T1`, `T2`, …는 [`TypeVars`](#typing.TypeVar "typing.TypeVar")입니다. Annotated에는 하나의 형만 전달해야 하므로 유효하지 않습니다.

  기본적으로, [`get_type_hints()`](#typing.get_type_hints "typing.get_type_hints")는 어노테이션에서 메타 데이터를 제거합니다. 메타 데이터를 보존하려면 `include_extras=True`를 전달하세요:

  > ```pycon
  > >>> from typing import Annotated, get_type_hints
  > >>> def func(x: Annotated[int, "metadata"]) -> None: pass
  > ...
  > >>> get_type_hints(func)
  > {'x': <class 'int'>, 'return': <class 'NoneType'>}
  > >>> get_type_hints(func, include_extras=True)
  > {'x': typing.Annotated[int, 'metadata'], 'return': <class 'NoneType'>}
  > ```

  실행 시간에, `Annotated` 형과 연결된 메타 데이터는 `__metadata__` 어트리뷰트를 통해 가져올 수 있습니다:

  > ```pycon
  > >>> from typing import Annotated
  > >>> X = Annotated[int, "very", "important", "metadata"]
  > >>> X
  > typing.Annotated[int, 'very', 'important', 'metadata']
  > >>> X.__metadata__
  > ('very', 'important', 'metadata')
  > ```

  `Annotated`로 감싼 원래 형을 가져오려면, `__origin__` 어트리뷰트를 사용하세요:

  > ```pycon
  > >>> from typing import Annotated, get_origin
  > >>> Password = Annotated[str, "secret"]
  > >>> Password.__origin__
  > <class 'str'>
  > ```

  [`get_origin()`](#typing.get_origin "typing.get_origin")을 사용하면 `Annotated` 자체가 반환됨에 유의하세요:

  > ```pycon
  > >>> get_origin(Password)
  > typing.Annotated
  > ```

  더 보기

  **[PEP 593](https://peps.python.org/pep-0593/) - 유연한 함수와 변수 어노테이션**
    표준 라이브러리에 `Annotated`를 도입한 PEP.

  버전 3.9에 추가.

**typing.TypeForm**
  형 표현식을 평가한 결과인 값을 나타내는 특수 형식.

  이 값은 형 표현식에 제공된 정보를 인코딩하며, 그 형 표현식이 설명하는 형을 나타냅니다.

  형 표현식에서 사용될 때, `TypeForm`은 형 형식 객체의 집합을 설명합니다. 유효한 형 표현식이어야 하는 단일 형 인자를 받아들입니다. `TypeForm[T]`는 형 `T`나 `T`에 대입할 수 있는 형을 나타내는 모든 형 형식 객체의 집합을 설명합니다.

  `TypeForm(obj)`는 단순히 `obj`를 변경하지 않고 반환합니다. 이는 정적 형 검사기를 위해 값을 형 형식으로 명시적으로 표시하는 데 유용합니다.

  예:

  ```python
  from typing import Any, TypeForm

  def cast[T](typ: TypeForm[T], value: Any) -> T: ...

  reveal_type(cast(int, "x"))  # Revealed type is "int"
  ```

  자세한 내용은 [**PEP 747**](https://peps.python.org/pep-0747/)을 참조하세요.

  버전 3.15에 추가.

**typing.TypeIs**
  사용자 정의 형 술어 함수를 표시하기 위한 특수 형 구조.

  `TypeIs`는 사용자 정의 형 술어 함수의 반환형을 어노테이트 하는 데 사용할 수 있습니다. `TypeIs`는 단일 형 인자만 받아들입니다. 실행 시간에, 이런 식으로 표시된 함수는 불리언을 반환하고 적어도 하나의 위치 인자를 받아야 합니다.

  `TypeIs`는 *형 축소(type narrowing)*에 도움이 되는 것을 목표로 합니다 – 정적 형 검사기가 프로그램 코드 흐름 내에서 표현식의 더 정밀한 형을 결정하는 데 사용하는 기법. 일반적으로 형 축소는 조건부 코드 흐름을 분석하고 축소를 코드 블록에 적용하여 수행됩니다. 여기서 조건식은 때때로 “형 술어(type predicate)”라고 합니다:

  ```python
  def is_str(val: str | float):
      # "isinstance" type predicate
      if isinstance(val, str):
          # Type of ``val`` is narrowed to ``str``
          ...
      else:
          # Else, type of ``val`` is narrowed to ``float``.
          ...
  ```

  때로는 사용자 정의 불리언 함수를 형 술어로 사용하는 것이 편리합니다. 이러한 함수는 정적 형 검사기에 이 의도를 알리기 위해 반환형으로 `TypeIs[...]`나 [`TypeGuard`](#typing.TypeGuard "typing.TypeGuard")를 사용해야 합니다. `TypeIs`는 일반적으로 `TypeGuard`보다 더 직관적으로 동작하지만, 입력 형과 출력 형이 호환되지 않거나 (예를 들어, `list[object]`에서 `list[int]`로), 함수가 축소된 형의 모든 인스턴스에 대해 `True`를 반환하지 않으면 사용할 수 없습니다.

  `-> TypeIs[NarrowedType]`를 사용하면 정적 형 검사기에 주어진 함수에 대해 다음을 알립니다:

  1. 반환 값은 불리언입니다.
  2. 반환 값이 `True`이면, 인자의 형은 인자의 원래 형과 `NarrowedType`의 교집합입니다.
  3. 반환 값이 `False`이면, 인자의 형은 `NarrowedType`을 제외하도록 축소됩니다.

  예를 들면:

  ```python
  from typing import assert_type, final, TypeIs

  class Parent: pass
  class Child(Parent): pass
  @final
  class Unrelated: pass

  def is_parent(val: object) -> TypeIs[Parent]:
      return isinstance(val, Parent)

  def run(arg: Child | Unrelated):
      if is_parent(arg):
          # Type of ``arg`` is narrowed to the intersection
          # of ``Parent`` and ``Child``, which is equivalent to
          # ``Child``.
          assert_type(arg, Child)
      else:
          # Type of ``arg`` is narrowed to exclude ``Parent``,
          # so only ``Unrelated`` is left.
          assert_type(arg, Unrelated)
  ```

  `TypeIs` 안의 형은 함수 인자의 형과 일관되어야 합니다; 그렇지 않으면, 정적 형 검사기가 에러를 발생시킵니다. 잘못 작성된 `TypeIs` 함수는 형 시스템에서 건전하지 않은 동작으로 이어질 수 있습니다; 이러한 함수를 형 안전한 방식으로 작성하는 것은 사용자의 책임입니다.

  `TypeIs` 함수가 클래스 메서드나 인스턴스 메서드이면, `TypeIs`의 형은 (`cls`나 `self` 다음의) 두 번째 매개 변수의 형에 매핑됩니다.

  요컨대, `def foo(arg: TypeA) -> TypeIs[TypeB]: ...` 형식은 `foo(arg)`가 `True`를 반환하면 `arg`는 `TypeB`의 인스턴스이고, `False`를 반환하면 `TypeB`의 인스턴스가 아님을 의미합니다.

  `TypeIs`는 형 변수와도 작동합니다. 자세한 정보는 [**PEP 742**](https://peps.python.org/pep-0742/) (`TypeIs`로 형 축소하기)를 참조하세요.

  버전 3.13에 추가.

**typing.TypeGuard**
  사용자 정의 형 술어 함수를 표시하기 위한 특수 형 구조.

  형 술어 함수는 인자가 특정 형의 인스턴스인지를 반환하는 사용자 정의 함수입니다. `TypeGuard`는 [`TypeIs`](#typing.TypeIs "typing.TypeIs")와 비슷하게 작동하지만, 형 검사 동작에 미치는 효과가 미묘하게 다릅니다 (아래를 참조하세요).

  `-> TypeGuard`를 사용하면 정적 형 검사기에 주어진 함수에 대해 다음을 알립니다:

  1. 반환 값은 불리언입니다.
  2. 반환 값이 `True`이면, 인자의 형은 `TypeGuard` 안의 형입니다.

  `TypeGuard`는 형 변수와도 작동합니다. 자세한 내용은 [**PEP 647**](https://peps.python.org/pep-0647/)을 참조하세요.

  예를 들면:

  ```python
  def is_str_list(val: list[object]) -> TypeGuard[list[str]]:
      '''Determines whether all objects in the list are strings'''
      return all(isinstance(x, str) for x in val)

  def func1(val: list[object]):
      if is_str_list(val):
          # Type of ``val`` is narrowed to ``list[str]``.
          print(" ".join(val))
      else:
          # Type of ``val`` remains as ``list[object]``.
          print("Not a list of strings!")
  ```

  `TypeIs`와 `TypeGuard`는 다음과 같은 점에서 다릅니다:

  - `TypeIs`는 축소된 형이 입력 형의 서브 형이어야 하지만, `TypeGuard`는 그렇지 않습니다. 주된 이유는 `list`가 불변적이므로 `list[str]`이 `list[object]`의 서브 형이 아니더라도, `list[object]`를 `list[str]`로 축소하는 것과 같은 일을 허용하기 위해서입니다.
  - `TypeGuard` 함수가 `True`를 반환하면, 형 검사기는 변수의 형을 정확히 `TypeGuard` 형으로 축소합니다. `TypeIs` 함수가 `True`를 반환하면, 형 검사기는 이전에 알려진 변수의 형과 `TypeIs` 형을 결합하여 더 정밀한 형을 추론할 수 있습니다. (기술적으로, 이것을 교차형이라고 합니다.)
  - `TypeGuard` 함수가 `False`를 반환하면, 형 검사기는 변수의 형을 전혀 축소할 수 없습니다. `TypeIs` 함수가 `False`를 반환하면, 형 검사기는 `TypeIs` 형을 제외하도록 변수의 형을 축소할 수 있습니다.

  버전 3.10에 추가.

**typing.Unpack**
  객체가 언패킹되었음을 개념적으로 표시하는 형 연산자.

  예를 들어, [형 변수 튜플](#typevartuple)에 언팩 연산자 `*`를 사용하는 것은 `Unpack`을 사용하여 형 변수 튜플이 언패킹되었음을 표시하는 것과 동등합니다:

  ```python
  Ts = TypeVarTuple('Ts')
  tup: tuple[*Ts]
  # Effectively does:
  tup: tuple[Unpack[Ts]]
  ```

  사실, `Unpack`은 [`typing.TypeVarTuple`](#typing.TypeVarTuple "typing.TypeVarTuple")과 [`builtins.tuple`](../builtins/stdtypes.md#tuple "tuple") 형의 문맥에서 `*`와 바꿔 사용할 수 있습니다. 특정 위치에서 `*`를 사용할 수 없었던 이전 버전의 파이썬에서 `Unpack`이 명시적으로 사용되는 것을 볼 수 있습니다:

  ```python
  # In older versions of Python, TypeVarTuple and Unpack
  # are located in the `typing_extensions` backports package.
  from typing_extensions import TypeVarTuple, Unpack

  Ts = TypeVarTuple('Ts')
  tup: tuple[*Ts]         # Syntax error on Python <= 3.10!
  tup: tuple[Unpack[Ts]]  # Semantically equivalent, and backwards-compatible
  ```

  `Unpack`은 함수 서명에서 `**kwargs`의 형을 지정하기 위해 [`typing.TypedDict`](#typing.TypedDict "typing.TypedDict")와 함께 사용할 수도 있습니다:

  ```python
  from typing import TypedDict, Unpack

  class Movie(TypedDict):
      name: str
      year: int

  # This function expects two keyword arguments - `name` of type `str`
  # and `year` of type `int`.
  def foo(**kwargs: Unpack[Movie]): ...
  ```

  `**kwargs` 형 지정에 `Unpack`을 사용하는 것에 대한 자세한 내용은 [**PEP 692**](https://peps.python.org/pep-0692/)를 참조하세요.

  버전 3.11에 추가.

#### 제네릭 형과 형 에일리어스 구축하기

다음 클래스는 어노테이션으로 직접 사용해서는 안 됩니다. 이들의 의도된 목적은 제네릭 형과 형 에일리어스를 만들기 위한 빌딩 블록이 되는 것입니다.

이러한 객체는 특수 문법([형 매개 변수 목록](../reference/compound_stmts.md#type-params)과 [`type`](../reference/simple_stmts.md#type) 문)을 통해 만들 수 있습니다. 파이썬 3.11 이하와의 호환성을 위해, 아래 설명된 대로 전용 문법 없이 만들 수도 있습니다.

**class typing.Generic**
  제네릭 형을 위한 추상 베이스 클래스.

  제네릭 형은 일반적으로 클래스 이름 뒤에 형 매개 변수의 목록을 추가하여 선언됩니다:

  ```python
  class Mapping[KT, VT]:
      def __getitem__(self, key: KT) -> VT:
          ...
          # Etc.
  ```

  이러한 클래스는 묵시적으로 `Generic`을 상속합니다. 이 문법의 런타임 의미는 [언어 레퍼런스](../reference/compound_stmts.md#generic-classes)에서 논의합니다.

  이 클래스는 다음과 같이 사용할 수 있습니다:

  ```python
  def lookup_name[X, Y](mapping: Mapping[X, Y], key: X, default: Y) -> Y:
      try:
          return mapping[key]
      except KeyError:
          return default
  ```

  여기서 함수 이름 뒤의 대괄호는 [제네릭 함수](../reference/compound_stmts.md#generic-functions)를 나타냅니다.

  이전 버전과의 호환성을 위해, 제네릭 클래스는 `Generic`을 명시적으로 상속하여 선언할 수도 있습니다. 이 경우, 형 매개 변수는 별도로 선언해야 합니다:

  ```python
  KT = TypeVar('KT')
  VT = TypeVar('VT')

  class Mapping(Generic[KT, VT]):
      def __getitem__(self, key: KT) -> VT:
          ...
          # Etc.
  ```

**class typing.TypeVar(*name*, constraints*, *bound=None*, *covariant=False*, *contravariant=False*, *infer_variance=False*, *default=typing.NoDefault*)**
  형 변수.

  형 변수를 구성하는 선호되는 방법은 [제네릭 함수](../reference/compound_stmts.md#generic-functions), [제네릭 클래스](../reference/compound_stmts.md#generic-classes) 및 [제네릭 형 에일리어스](../reference/compound_stmts.md#generic-type-aliases)를 위한 전용 문법을 사용하는 것입니다:

  ```python
  class Sequence[T]:  # T is a TypeVar
      ...
  ```

  이 문법은 상한이 있는 형 변수와 제약이 있는 형 변수를 만드는 데도 사용할 수 있습니다:

  ```python
  class StrSequence[S: str]:  # S is a TypeVar with a `str` upper bound;
      ...                     # we can say that S is "bounded by `str`"

  class StrOrBytesSequence[A: (str, bytes)]:  # A is a TypeVar constrained to str or bytes
      ...
  ```

  그러나 원한다면, 다음과 같이 재사용 가능한 형 변수를 수동으로 구성할 수도 있습니다:

  ```python
  T = TypeVar('T')  # Can be anything
  S = TypeVar('S', bound=str)  # Can be str or any subtype of str (including str itself)
  A = TypeVar('A', str, bytes)  # Must be exactly str or bytes
  ```

  형 변수는 주로 정적 형 검사기를 위해 존재합니다. 이들은 제네릭 형뿐만 아니라 제네릭 함수와 형 에일리어스 정의의 매개 변수 역할을 합니다. 제네릭 형에 대한 자세한 내용은 [`Generic`](#typing.Generic "typing.Generic")을 참조하세요. 제네릭 함수는 다음과 같이 작동합니다:

  ```python
  def repeat[T](x: T, n: int) -> Sequence[T]:
      """Return a list containing n references to x."""
      return [x]*n

  def print_capitalized[S: str](x: S) -> S:
      """Print x capitalized, and return x."""
      print(x.capitalize())
      return x

  def concatenate[A: (str, bytes)](x: A, y: A) -> A:
      """Add two strings or bytes objects together."""
      return x + y
  ```

  형 변수는 *상한이 있거나(bounded)*, *제약이 있거나(constrained)*, 둘 다 아닐 수 있지만, 상한이 있으면서 *동시에* 제약이 있을 수는 없음에 유의하세요.

  형 변수의 가변성은 [형 매개 변수 문법](../reference/compound_stmts.md#type-params)을 통해 만들어지거나 `infer_variance=True`가 전달될 때 형 검사기에 의해 추론됩니다. 수동으로 만든 형 변수는 `covariant=True`나 `contravariant=True`를 전달하여 공변적이나 반변적으로 명시적으로 표시할 수 있습니다. 기본적으로, 수동으로 만든 형 변수는 불변적입니다. 자세한 내용은 [**PEP 484**](https://peps.python.org/pep-0484/)와 [**PEP 695**](https://peps.python.org/pep-0695/)를 참조하세요.

  상한이 있는 형 변수와 제약이 있는 형 변수는 여러 중요한 면에서 의미가 다릅니다. *상한이 있는* 형 변수를 사용하면 가능한 가장 구체적인 형을 사용하여 `TypeVar`가 해석됩니다:

  ```python
  x = print_capitalized('a string')
  reveal_type(x)  # revealed type is str

  class StringSubclass(str):
      pass

  y = print_capitalized(StringSubclass('another string'))
  reveal_type(y)  # revealed type is StringSubclass

  z = print_capitalized(45)  # error: int is not a subtype of str
  ```

  형 변수의 상한은 구상형, 추상형(ABC나 Protocol) 또는 심지어 형의 유니언일 수 있습니다:

  ```python
  # Can be anything with an __abs__ method
  def print_abs[T: SupportsAbs](arg: T) -> None:
      print("Absolute value:", abs(arg))

  U = TypeVar('U', bound=str|bytes)  # Can be any subtype of the union str|bytes
  V = TypeVar('V', bound=SupportsAbs)  # Can be anything with an __abs__ method
  ```

  그러나 *제약이 있는* 형 변수를 사용하면 `TypeVar`가 주어진 제약 조건 중 정확히 하나로만 해석될 수 있습니다:

  ```python
  a = concatenate('one', 'two')
  reveal_type(a)  # revealed type is str

  b = concatenate(StringSubclass('one'), StringSubclass('two'))
  reveal_type(b)  # revealed type is str, despite StringSubclass being passed in

  c = concatenate('one', b'two')  # error: type variable 'A' can be either str or bytes in a function call, but not both
  ```

  실행 시간에, `isinstance(x, T)`는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

  **__name__**
    형 변수의 이름.

  **__covariant__**
    형 변수가 명시적으로 공변적으로 표시되었는지 여부.

  **__contravariant__**
    형 변수가 명시적으로 반변적으로 표시되었는지 여부.

  **__infer_variance__**
    형 변수의 가변성을 형 검사기가 추론해야 하는지 여부.

    버전 3.12에 추가.

  **__bound__**
    있다면, 형 변수의 상한.

    버전 3.12에서 변경: [형 매개 변수 문법](../reference/compound_stmts.md#type-params)을 통해 만들어진 형 변수의 경우, 상한은 형 변수가 만들어질 때가 아니라 어트리뷰트에 액세스할 때만 평가됩니다 ([느긋한 평가](../reference/executionmodel.md#lazy-evaluation)을 참조하세요).

  **evaluate_bound()**
    [`__bound__`](#typing.TypeVar.__bound__ "typing.TypeVar.__bound__") 어트리뷰트에 해당하는 [평가 함수](../glossary.md#term-evaluate-function). 직접 호출될 때, 이 메서드는 [`VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하며, 이는 `__bound__` 어트리뷰트에 직접 액세스하는 것과 동등하지만, 메서드 객체를 [`annotationlib.call_evaluate_function()`](annotationlib.md#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function")에 전달하여 값을 다른 형식으로 평가할 수 있습니다.

    버전 3.14에 추가.

  **__constraints__**
    있다면, 형 변수의 제약 조건을 포함하는 튜플.

    버전 3.12에서 변경: [형 매개 변수 문법](../reference/compound_stmts.md#type-params)을 통해 만들어진 형 변수의 경우, 제약 조건은 형 변수가 만들어질 때가 아니라 어트리뷰트에 액세스할 때만 평가됩니다 ([느긋한 평가](../reference/executionmodel.md#lazy-evaluation)을 참조하세요).

  **evaluate_constraints()**
    [`__constraints__`](#typing.TypeVar.__constraints__ "typing.TypeVar.__constraints__") 어트리뷰트에 해당하는 [평가 함수](../glossary.md#term-evaluate-function). 직접 호출될 때, 이 메서드는 [`VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하며, 이는 `__constraints__` 어트리뷰트에 직접 액세스하는 것과 동등하지만, 메서드 객체를 [`annotationlib.call_evaluate_function()`](annotationlib.md#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function")에 전달하여 값을 다른 형식으로 평가할 수 있습니다.

    버전 3.14에 추가.

  **__default__**
    형 변수의 기본값, 또는 기본값이 없으면 [`typing.NoDefault`](#typing.NoDefault "typing.NoDefault").

    버전 3.13에 추가.

  **evaluate_default()**
    [`__default__`](#typing.TypeVar.__default__ "typing.TypeVar.__default__") 어트리뷰트에 해당하는 [평가 함수](../glossary.md#term-evaluate-function). 직접 호출될 때, 이 메서드는 [`VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하며, 이는 `__default__` 어트리뷰트에 직접 액세스하는 것과 동등하지만, 메서드 객체를 [`annotationlib.call_evaluate_function()`](annotationlib.md#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function")에 전달하여 값을 다른 형식으로 평가할 수 있습니다.

    버전 3.14에 추가.

  **has_default()**
    형 변수에 기본값이 있는지를 반환합니다. 이것은 [지연 평가되는](../reference/executionmodel.md#lazy-evaluation) 기본값의 평가를 강제하지 않는다는 점을 제외하고, [`__default__`](#typing.TypeVar.__default__ "typing.TypeVar.__default__")가 [`typing.NoDefault`](#typing.NoDefault "typing.NoDefault") 싱글톤이 아닌지 확인하는 것과 동등합니다.

    버전 3.13에 추가.

  버전 3.12에서 변경: 이제 [**PEP 695**](https://peps.python.org/pep-0695/)에서 도입된 [형 매개 변수](../reference/compound_stmts.md#type-params) 문법을 사용하여 형 변수를 선언할 수 있습니다. `infer_variance` 매개 변수가 추가되었습니다.

  버전 3.13에서 변경: 기본값에 대한 지원이 추가되었습니다.

**class typing.TypeVarTuple(*name*, *, *bound=None*, *covariant=False*, *contravariant=False*, *infer_variance=False*, *default=typing.NoDefault*)**
  형 변수 튜플. *가변* 제네릭을 가능하게 하는 특수한 형식의 [형 변수](#typevar).

  형 변수 튜플은 [형 매개 변수 목록](../reference/compound_stmts.md#type-params)에서 이름 앞에 단일 애스터리스크(`*`)를 사용하여 선언할 수 있습니다:

  ```python
  def move_first_element_to_last[T, *Ts](tup: tuple[T, *Ts]) -> tuple[*Ts, T]:
      return (*tup[1:], tup[0])
  ```

  또는 `TypeVarTuple` 생성자를 명시적으로 호출하여 선언할 수 있습니다:

  ```python
  T = TypeVar("T")
  Ts = TypeVarTuple("Ts")

  def move_first_element_to_last(tup: tuple[T, *Ts]) -> tuple[*Ts, T]:
      return (*tup[1:], tup[0])
  ```

  일반 형 변수는 단일 형으로 매개 변수화할 수 있게 합니다. 반대로, 형 변수 튜플은 튜플로 감싼 *임의의* 수의 형 변수처럼 작동하여 *임의의* 수의 형으로 매개 변수화할 수 있게 합니다. 예를 들어:

  ```python
  # T is bound to int, Ts is bound to ()
  # Return value is (1,), which has type tuple[int]
  move_first_element_to_last(tup=(1,))

  # T is bound to int, Ts is bound to (str,)
  # Return value is ('spam', 1), which has type tuple[str, int]
  move_first_element_to_last(tup=(1, 'spam'))

  # T is bound to int, Ts is bound to (str, float)
  # Return value is ('spam', 3.0, 1), which has type tuple[str, float, int]
  move_first_element_to_last(tup=(1, 'spam', 3.0))

  # This fails to type check (and fails at runtime)
  # because tuple[()] is not compatible with tuple[T, *Ts]
  # (at least one element is required)
  move_first_element_to_last(tup=())
  ```

  `tuple[T, *Ts]`에서 언패킹 연산자 `*`를 사용한 것에 유의하세요. 개념적으로, `Ts`를 형 변수의 튜플 `\ (T1, T2, ...)`로 생각할 수 있습니다. 그러면 `tuple[T, *Ts]`는 `tuple[T, *(T1, T2, ...)]`가 되고, 이는 `tuple[T, T1, T2, ...]`와 동등합니다. (이전 버전의 파이썬에서는, 대신 [`Unpack`](#typing.Unpack "typing.Unpack")을 사용하여 `Unpack[Ts]`로 작성된 것을 볼 수 있음에 유의하세요.)

  형 변수 튜플은 *항상* 언패킹되어야 합니다. 이는 형 변수 튜플을 일반 형 변수와 구별하는 데 도움이 됩니다:

  ```python
  x: Ts          # Not valid
  x: tuple[Ts]   # Not valid
  x: tuple[*Ts]  # The correct way to do it
  ```

  형 변수 튜플은 일반 형 변수와 같은 문맥에서 사용할 수 있습니다. 예를 들어, 클래스 정의, 인자 및 반환형에서 사용할 수 있습니다:

  ```python
  class Array[*Shape]:
      def __getitem__(self, key: tuple[*Shape]) -> float: ...
      def __abs__(self) -> "Array[*Shape]": ...
      def get_shape(self) -> tuple[*Shape]: ...
  ```

  형 변수 튜플은 일반 형 변수와 문제없이 결합할 수 있습니다:

  ```python
  class Array[DType, *Shape]:  # This is fine
      pass

  class Array2[*Shape, DType]:  # This would also be fine
      pass

  class Height: ...
  class Width: ...

  float_array_1d: Array[float, Height] = Array()     # Totally fine
  int_array_2d: Array[int, Height, Width] = Array()  # Yup, fine too
  ```

  그러나, 단일 형 인자 목록이나 형 매개 변수 목록에는 최대 하나의 형 변수 튜플만 나타날 수 있음에 유의하세요:

  ```python
  x: tuple[*Ts, *Ts]            # Not valid
  class Array[*Shape, *Shape]:  # Not valid
      pass
  ```

  마지막으로, 언패킹된 형 변수 튜플은 `*args`의 형 어노테이션으로 사용할 수 있습니다:

  ```python
  def call_soon[*Ts](
      callback: Callable[[*Ts], None],
      *args: *Ts
  ) -> None:
      ...
      callback(*args)
  ```

  `*args`의 언패킹되지 않은 어노테이션(예를 들어 *모든* 인자가 `int`임을 지정하는 `*args: int`)과 달리, `*args: *Ts`는 `*args`에 있는 *개별* 인자의 형을 참조할 수 있게 합니다. 여기서는, `call_soon`에 전달된 `*args`의 형이 `callback`의 (위치) 인자의 형과 일치함을 보장할 수 있습니다.

  형 변수 튜플에 대한 자세한 내용은 [**PEP 646**](https://peps.python.org/pep-0646/)을 참조하세요.

  **__name__**
    형 변수 튜플의 이름.

  **__covariant__**
    형 변수 튜플이 명시적으로 공변적으로 표시되었는지 여부.

    버전 3.15에 추가.

  **__contravariant__**
    형 변수 튜플이 명시적으로 반변적으로 표시되었는지 여부.

    버전 3.15에 추가.

  **__infer_variance__**
    형 변수 튜플의 가변성을 형 검사기가 추론해야 하는지 여부.

    버전 3.15에 추가.

  **__default__**
    형 변수 튜플의 기본값, 또는 기본값이 없으면 [`typing.NoDefault`](#typing.NoDefault "typing.NoDefault").

    버전 3.13에 추가.

  **evaluate_default()**
    [`__default__`](#typing.TypeVarTuple.__default__ "typing.TypeVarTuple.__default__") 어트리뷰트에 해당하는 [평가 함수](../glossary.md#term-evaluate-function). 직접 호출될 때, 이 메서드는 [`VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하며, 이는 `__default__` 어트리뷰트에 직접 액세스하는 것과 동등하지만, 메서드 객체를 [`annotationlib.call_evaluate_function()`](annotationlib.md#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function")에 전달하여 값을 다른 형식으로 평가할 수 있습니다.

    버전 3.14에 추가.

  **has_default()**
    형 변수 튜플에 기본값이 있는지를 반환합니다. 이것은 [지연 평가되는](../reference/executionmodel.md#lazy-evaluation) 기본값의 평가를 강제하지 않는다는 점을 제외하고, [`__default__`](#typing.TypeVarTuple.__default__ "typing.TypeVarTuple.__default__")가 [`typing.NoDefault`](#typing.NoDefault "typing.NoDefault") 싱글톤이 아닌지 확인하는 것과 동등합니다.

    버전 3.13에 추가.

  `covariant=True`나 `contravariant=True`로 만든 형 변수 튜플은 공변적이나 반변적인 제네릭 형을 선언하는 데 사용할 수 있습니다. [`TypeVar`](#typing.TypeVar "typing.TypeVar")와 비슷하게 `bound` 인자도 받아들이지만, 실제 의미는 아직 결정되지 않았습니다.

  버전 3.11에 추가.

  버전 3.12에서 변경: 이제 [**PEP 695**](https://peps.python.org/pep-0695/)에서 도입된 [형 매개 변수](../reference/compound_stmts.md#type-params) 문법을 사용하여 형 변수 튜플을 선언할 수 있습니다.

  버전 3.13에서 변경: 기본값에 대한 지원이 추가되었습니다.

  버전 3.15에서 변경: `bound`, `covariant`, `contravariant`, `infer_variance` 매개 변수에 대한 지원이 추가되었습니다.

**class typing.ParamSpec(*name*, *, *bound=None*, *covariant=False*, *contravariant=False*, *infer_variance=False*, *default=typing.NoDefault*)**
  매개 변수 명세 변수. [형 변수](#typevar)의 특수한 버전.

  [형 매개 변수 목록](../reference/compound_stmts.md#type-params)에서, 매개 변수 명세는 두 개의 애스터리스크(`**`)로 선언할 수 있습니다:

  ```python
  type IntFunc[**P] = Callable[P, int]
  ```

  파이썬 3.11 이하와의 호환성을 위해, `ParamSpec` 객체는 다음과 같이 만들 수도 있습니다:

  ```python
  P = ParamSpec('P')
  ```

  매개 변수 명세 변수는 주로 정적 형 검사기를 위해 존재합니다. 이들은 한 콜러블의 매개 변수 형을 다른 콜러블로 전달하는 데 사용됩니다 – 고차 함수와 데코레이터에서 흔히 볼 수 있는 패턴입니다. 이들은 `Concatenate`에서 사용되거나, `Callable`의 첫 번째 인자로 사용되거나, 사용자 정의 제네릭의 매개 변수로 사용될 때만 유효합니다. 제네릭 형에 대한 자세한 내용은 [`Generic`](#typing.Generic "typing.Generic")을 참조하세요.

  예를 들어, 함수에 기본 로깅을 추가하기 위해, 함수 호출을 로그 하는 데코레이터 `add_logging`을 만들 수 있습니다. 매개 변수 명세 변수는 데코레이터에 전달된 콜러블과 데코레이터가 반환하는 새 콜러블이 상호 의존적인 형 매개 변수를 가짐을 형 검사기에 알립니다:

  ```python
  from collections.abc import Callable
  import logging

  def add_logging[T, **P](f: Callable[P, T]) -> Callable[P, T]:
      '''A type-safe decorator to add logging to a function.'''
      def inner(*args: P.args, **kwargs: P.kwargs) -> T:
          logging.info(f'{f.__name__} was called')
          return f(*args, **kwargs)
      return inner

  @add_logging
  def add_two(x: float, y: float) -> float:
      '''Add two numbers together.'''
      return x + y
  ```

  `ParamSpec`이 없으면, 이전에 이를 어노테이트 하는 가장 간단한 방법은 상한이 `Callable[..., Any]`인 [`TypeVar`](#typing.TypeVar "typing.TypeVar")를 사용하는 것이었습니다. 그러나 이는 두 가지 문제를 일으킵니다:

  1. `*args`와 `**kwargs`의 형을 [`Any`](#typing.Any "typing.Any")로 지정해야 하므로 형 검사기가 `inner` 함수를 형 검사 할 수 없습니다.
  2. `inner` 함수를 반환할 때 `add_logging` 데코레이터의 본문에서 [`cast()`](#typing.cast "typing.cast")가 필요하거나, 정적 형 검사기에 `return inner`를 무시하도록 지시해야 할 수 있습니다.

  **args**

  **kwargs**
    `ParamSpec`은 위치와 키워드 매개 변수를 모두 포착하므로, `P.args`와 `P.kwargs`를 사용하여 `ParamSpec`을 구성 요소로 분할할 수 있습니다. `P.args`는 주어진 호출의 위치 매개 변수의 튜플을 나타내며 `*args`를 어노테이트 하는 데만 사용해야 합니다. `P.kwargs`는 주어진 호출의 키워드 매개 변수에서 값으로의 매핑을 나타내며, `**kwargs`를 어노테이트 하는 데만 사용해야 합니다. 두 어트리뷰트 모두 어노테이트 된 매개 변수가 스코프에 있어야 합니다. 실행 시간에, `P.args`와 `P.kwargs`는 각각 [`ParamSpecArgs`](#typing.ParamSpecArgs "typing.ParamSpecArgs")와 [`ParamSpecKwargs`](#typing.ParamSpecKwargs "typing.ParamSpecKwargs")의 인스턴스입니다.

  **__name__**
    매개 변수 명세의 이름.

  **__covariant__**
    매개 변수 명세가 명시적으로 공변적으로 표시되었는지 여부.

  **__contravariant__**
    매개 변수 명세가 명시적으로 반변적으로 표시되었는지 여부.

  **__infer_variance__**
    매개 변수 명세의 가변성을 형 검사기가 추론해야 하는지 여부.

    버전 3.12에 추가.

  **__default__**
    매개 변수 명세의 기본값, 또는 기본값이 없으면 [`typing.NoDefault`](#typing.NoDefault "typing.NoDefault").

    버전 3.13에 추가.

  **evaluate_default()**
    [`__default__`](#typing.ParamSpec.__default__ "typing.ParamSpec.__default__") 어트리뷰트에 해당하는 [평가 함수](../glossary.md#term-evaluate-function). 직접 호출될 때, 이 메서드는 [`VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하며, 이는 `__default__` 어트리뷰트에 직접 액세스하는 것과 동등하지만, 메서드 객체를 [`annotationlib.call_evaluate_function()`](annotationlib.md#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function")에 전달하여 값을 다른 형식으로 평가할 수 있습니다.

    버전 3.14에 추가.

  **has_default()**
    매개 변수 명세에 기본값이 있는지를 반환합니다. 이것은 [지연 평가되는](../reference/executionmodel.md#lazy-evaluation) 기본값의 평가를 강제하지 않는다는 점을 제외하고, [`__default__`](#typing.ParamSpec.__default__ "typing.ParamSpec.__default__")가 [`typing.NoDefault`](#typing.NoDefault "typing.NoDefault") 싱글톤이 아닌지 확인하는 것과 동등합니다.

    버전 3.13에 추가.

  `covariant=True`나 `contravariant=True`로 만든 매개 변수 명세 변수는 공변적이나 반변적인 제네릭 형을 선언하는 데 사용할 수 있습니다. [`TypeVar`](#typing.TypeVar "typing.TypeVar")와 비슷하게 `bound` 인자도 받아들입니다. 그러나 이러한 키워드의 실제 의미는 아직 결정되지 않았습니다.

  버전 3.10에 추가.

  버전 3.12에서 변경: 이제 [**PEP 695**](https://peps.python.org/pep-0695/)에서 도입된 [형 매개 변수](../reference/compound_stmts.md#type-params) 문법을 사용하여 매개 변수 명세를 선언할 수 있습니다.

  버전 3.13에서 변경: 기본값에 대한 지원이 추가되었습니다.

  참고

  전역 스코프에 정의된 매개 변수 명세 변수만 피클 할 수 있습니다.

  더 보기

  - [**PEP 612**](https://peps.python.org/pep-0612/) – 매개 변수 명세 변수 (`ParamSpec`과 `Concatenate`를 도입한 PEP)
  - [`Concatenate`](#typing.Concatenate "typing.Concatenate")
  - [콜러블 객체 어노테이트 하기](#annotating-callables)

**class typing.ParamSpecArgs**

**class typing.ParamSpecKwargs**
  [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")의 인자와 키워드 인자 어트리뷰트. `ParamSpec`의 `P.args` 어트리뷰트는 `ParamSpecArgs`의 인스턴스이고, `P.kwargs`는 `ParamSpecKwargs`의 인스턴스입니다. 이들은 실행 시간 인트로스펙션을 위한 것이며 정적 형 검사기에는 특별한 의미가 없습니다.

  이 객체 중 하나에 [`get_origin()`](#typing.get_origin "typing.get_origin")을 호출하면 원래 `ParamSpec`이 반환됩니다:

  ```pycon
  >>> from typing import ParamSpec, get_origin
  >>> P = ParamSpec("P")
  >>> get_origin(P.args) is P
  True
  >>> get_origin(P.kwargs) is P
  True
  ```

  버전 3.10에 추가.

**class typing.TypeAliasType(*name*, *value*, *, *type_params=()*, *qualname=None*)**
  [`type`](../reference/simple_stmts.md#type) 문을 통해 만들어진 형 에일리어스의 형.

  예:

  ```pycon
  >>> type Alias = int
  >>> type(Alias)
  <class 'typing.TypeAliasType'>
  ```

  버전 3.12에 추가.

  **__name__**
    형 에일리어스의 이름:

    ```pycon
    >>> type Alias = int
    >>> Alias.__name__
    'Alias'
    ```

  **__qualname__**
    형 에일리어스의 [정규화된 이름](../glossary.md#term-qualified-name):

    ```pycon
    >>> class Class:
    ...     type Alias = int
    ...
    >>> Class.Alias.__qualname__
    'Class.Alias'
    ```

    버전 3.15에 추가.

  **__module__**
    형 에일리어스가 정의된 모듈의 이름:

    ```python
    >>> type Alias = int
    >>> Alias.__module__
    '__main__'
    ```

    이 어트리뷰트는 쓰기 가능합니다.

    버전 3.15에서 변경: 어트리뷰트가 이제 쓰기 가능합니다.

  **__type_params__**
    형 에일리어스의 형 매개 변수, 또는 에일리어스가 제네릭이 아니면 빈 튜플:

    ```pycon
    >>> type ListOrSet[T] = list[T] | set[T]
    >>> ListOrSet.__type_params__
    (T,)
    >>> type NotGeneric = int
    >>> NotGeneric.__type_params__
    ()
    ```

  **__value__**
    형 에일리어스의 값. 이것은 [지연 평가되므로](../reference/executionmodel.md#lazy-evaluation), 에일리어스 정의에 사용된 이름은 `__value__` 어트리뷰트에 액세스할 때까지 결정되지 않습니다:

    ```pycon
    >>> type Mutually = Recursive
    >>> type Recursive = Mutually
    >>> Mutually
    Mutually
    >>> Recursive
    Recursive
    >>> Mutually.__value__
    Recursive
    >>> Recursive.__value__
    Mutually
    ```

  **evaluate_value()**
    [`__value__`](#typing.TypeAliasType.__value__ "typing.TypeAliasType.__value__") 어트리뷰트에 해당하는 [평가 함수](../glossary.md#term-evaluate-function). 직접 호출될 때, 이 메서드는 [`VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE") 형식만 지원하며, 이는 `__value__` 어트리뷰트에 직접 액세스하는 것과 동등하지만, 메서드 객체를 [`annotationlib.call_evaluate_function()`](annotationlib.md#annotationlib.call_evaluate_function "annotationlib.call_evaluate_function")에 전달하여 값을 다른 형식으로 평가할 수 있습니다:

    ```pycon
    >>> type Alias = undefined
    >>> Alias.__value__
    Traceback (most recent call last):
    ...
    NameError: name 'undefined' is not defined
    >>> from annotationlib import Format, call_evaluate_function
    >>> Alias.evaluate_value(Format.VALUE)
    Traceback (most recent call last):
    ...
    NameError: name 'undefined' is not defined
    >>> call_evaluate_function(Alias.evaluate_value, Format.FORWARDREF)
    ForwardRef('undefined')
    ```

    버전 3.14에 추가.

  풀기

  형 에일리어스는 `*Alias` 문법을 사용하는 별표 언패킹을 지원합니다. 이것은 `Unpack[Alias]`를 직접 사용하는 것과 동등합니다:

  ```pycon
  >>> type Alias = tuple[int, str]
  >>> type Unpacked = tuple[bool, *Alias]
  >>> Unpacked.__value__
  tuple[bool, typing.Unpack[Alias]]
  ```

  버전 3.14에 추가.

#### 기타 특수 지시자

이러한 함수와 클래스는 어노테이션으로 직접 사용해서는 안 됩니다. 이들의 의도된 목적은 형을 만들고 선언하기 위한 빌딩 블록이 되는 것입니다.

**class typing.NamedTuple**
  형 지정된(typed) [`collections.namedtuple()`](collections.md#collections.namedtuple "collections.namedtuple") 버전.

  용법:

  ```python
  class Employee(NamedTuple):
      name: str
      id: int
  ```

  이것은 다음과 동등합니다:

  ```python
  Employee = collections.namedtuple('Employee', ['name', 'id'])
  ```

  필드에 기본값을 부여하려면, 클래스 바디에서 그 값을 대입할 수 있습니다:

  ```python
  class Employee(NamedTuple):
      name: str
      id: int = 3

  employee = Employee('Guido')
  assert employee.id == 3
  ```

  기본값이 있는 필드는 기본값이 없는 모든 필드 뒤에 와야 합니다.

  각 필드 이름의 형은 결과 클래스에 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")를 호출하여 가져올 수 있습니다. (필드 이름은 `_fields` 어트리뷰트에 있고 기본값은 `_field_defaults` 어트리뷰트에 있으며, 둘 다 [`namedtuple()`](collections.md#collections.namedtuple "collections.namedtuple") API의 일부입니다.)

  `NamedTuple` 서브 클래스는 독스트링과 메서드도 가질 수 있습니다:

  ```python
  class Employee(NamedTuple):
      """Represents an employee."""
      name: str
      id: int = 3

      def __repr__(self) -> str:
          return f'<Employee {self.name}, id={self.id}>'
  ```

  `NamedTuple` 서브 클래스는 제네릭일 수 있습니다:

  ```python
  class Group[T](NamedTuple):
      key: T
      group: list[T]
  ```

  이전 버전과 호환되는 사용법:

  ```python
  # For creating a generic NamedTuple on Python 3.11
  T = TypeVar("T")

  class Group(NamedTuple, Generic[T]):
      key: T
      group: list[T]

  # A functional syntax is also supported
  Employee = NamedTuple('Employee', [('name', str), ('id', int)])
  ```

  버전 3.6에서 변경: [**PEP 526**](https://peps.python.org/pep-0526/) 변수 어노테이션 문법 지원을 추가했습니다.

  버전 3.6.1에서 변경: 기본값, 메서드 및 독스트링에 대한 지원을 추가했습니다.

  버전 3.8에서 변경: `_field_types`와 `__annotations__` 어트리뷰트는 이제 `OrderedDict` 인스턴스가 아닌 일반 딕셔너리입니다.

  버전 3.9에서 변경: `_field_types` 어트리뷰트를 제거하고, 같은 정보를 가지는 더 표준적인 `__annotations__` 어트리뷰트로 대체했습니다.

  버전 3.9에서 변경: `NamedTuple`은 이제 클래스가 아니라 함수입니다. 위에서 설명한 것처럼, 여전히 클래스 베이스로 사용할 수 있습니다.

  버전 3.11에서 변경: 제네릭 네임드 튜플에 대한 지원이 추가되었습니다.

  버전 3.14에서 변경: `NamedTuple` 서브 클래스의 메서드에서 [`super()`](../builtins/functions.md#super "super")(와 `__class__` [클로저 변수](../glossary.md#term-closure-variable))를 사용하는 것은 지원되지 않으며 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 유발합니다.

**class typing.NewType(*name*, *tp*)**
  오버헤드가 낮은 [별개의 형](#distinct)을 만드는 도우미 클래스.

  `NewType`은 형 검사기에 의해 별개의 형으로 간주합니다. 그러나 실행 시간에, `NewType`을 호출하면 인자를 변경하지 않고 반환합니다.

  용법:

  ```python
  UserId = NewType('UserId', int)  # Declare the NewType "UserId"
  first_user = UserId(1)  # "UserId" returns the argument unchanged at runtime
  ```

  **__module__**
    새로운 형이 정의된 모듈의 이름.

  **__name__**
    새로운 형의 이름.

  **__supertype__**
    새로운 형의 기반이 되는 형.

  버전 3.5.2에 추가.

  버전 3.10에서 변경: `NewType`은 이제 함수가 아니라 클래스입니다.

**class typing.Protocol(*Generic*)**
  프로토콜 클래스의 베이스 클래스.

  프로토콜 클래스는 다음과 같이 정의됩니다:

  ```python
  class Proto(Protocol):
      def meth(self) -> int:
          ...
  ```

  이러한 클래스는 주로 구조적 서브 타이핑(정적 덕 타이핑)을 인식하는 정적 형 검사기와 함께 사용됩니다, 예를 들어:

  ```python
  class C:
      def meth(self) -> int:
          return 0

  def func(x: Proto) -> int:
      return x.meth()

  func(C())  # Passes static type check
  ```

  자세한 내용은 [**PEP 544**](https://peps.python.org/pep-0544/)를 참조하세요. (뒤에서 설명하는) [`@runtime_checkable`](#typing.runtime_checkable "typing.runtime_checkable")로 데코레이트 된 프로토콜 클래스는 형 서명을 무시하고 주어진 어트리뷰트의 존재만 확인하는 단순한 런타임 프로토콜 역할을 합니다. 이 데코레이터가 없는 프로토콜 클래스는 [`isinstance()`](../builtins/functions.md#isinstance "isinstance")나 [`issubclass()`](../builtins/functions.md#issubclass "issubclass")의 두 번째 인자로 사용할 수 없습니다.

  프로토콜 클래스는 제네릭일 수 있습니다, 예를 들어:

  ```python
  class GenProto[T](Protocol):
      def meth(self) -> T:
          ...
  ```

  파이썬 3.11 이하와 호환되어야 하는 코드에서는, 제네릭 프로토콜을 다음과 같이 작성할 수 있습니다:

  ```python
  T = TypeVar("T")

  class GenProto(Protocol[T]):
      def meth(self) -> T:
          ...
  ```

  버전 3.8에 추가.

  Deprecated since version 3.15, will be removed in version 3.20: `runtime_checkable()`로 명시적으로 데코레이트 되지 않았지만 런타임 검사 가능한 프로토콜 클래스를 상속하는 프로토콜 클래스에 대해 [`isinstance()`](../builtins/functions.md#isinstance "isinstance")와 [`issubclass()`](../builtins/functions.md#issubclass "issubclass") 검사를 호출하는 것은 폐지되었습니다. 파이썬 3.20에서는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

**@typing.runtime_checkable**
  프로토콜 클래스를 실행 시간 프로토콜로 표시합니다.

  이러한 프로토콜은 [`isinstance()`](../builtins/functions.md#isinstance "isinstance")와 [`issubclass()`](../builtins/functions.md#issubclass "issubclass")와 함께 사용할 수 있습니다. 이는 [`Iterable`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")과 같은 [`collections.abc`](collections.abc.md#module-collections.abc "collections.abc: Abstract base classes for containers")의 “한 가지 재주만 가진 조랑말(one-trick ponies)”과 매우 비슷한, 단순한 구조적 검사를 허용합니다. 예를 들어:

  ```python
  @runtime_checkable
  class Closable(Protocol):
      def close(self): ...

  assert isinstance(open('/some/file'), Closable)

  @runtime_checkable
  class Named(Protocol):
      name: str

  import threading
  assert isinstance(threading.Thread(name='Bob'), Named)
  ```

  프로토콜의 런타임 검사 가능성은 상속되지 않습니다. 런타임 검사 가능한 프로토콜의 서브 클래스는 클래스 계층과 관계없이 명시적으로 그렇게 표시된 경우에만 런타임 검사 가능합니다:

  ```python
  @runtime_checkable
  class Iterable(Protocol):
      def __iter__(self): ...

  # Without @runtime_checkable, Reversible would no longer be runtime-checkable.
  @runtime_checkable
  class Reversible(Iterable, Protocol):
      def __reversed__(self): ...
  ```

  이 데코레이터는 프로토콜이 아닌 클래스에 적용될 때 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

  참고

  `runtime_checkable`은 형 서명이나 형이 아니라, 필요한 메서드나 어트리뷰트의 존재만 확인합니다. 예를 들어, [`ssl.SSLObject`](ssl.md#ssl.SSLObject "ssl.SSLObject")는 클래스이므로, [Callable](#annotating-callables)에 대한 [`issubclass()`](../builtins/functions.md#issubclass "issubclass") 검사를 통과합니다. 그러나, `ssl.SSLObject.__init__` 메서드는 더 유익한 메시지와 함께 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키기 위해서만 존재하므로, `ssl.SSLObject`를 호출(인스턴스화)하는 것이 불가능합니다.

  참고

  런타임 검사 가능한 프로토콜에 대한 [`isinstance()`](../builtins/functions.md#isinstance "isinstance") 검사는 프로토콜이 아닌 클래스에 대한 `isinstance()` 검사와 비교하여 놀라울 정도로 느릴 수 있습니다. 성능에 민감한 코드에서는 구조적 검사에 [`hasattr()`](../builtins/functions.md#hasattr "hasattr") 호출과 같은 대안적인 관용구를 사용하는 것을 고려하세요.

  버전 3.8에 추가.

  버전 3.12에서 변경: 런타임 검사 가능한 프로토콜에 대한 [`isinstance()`](../builtins/functions.md#isinstance "isinstance") 검사의 내부 구현은 이제 [`inspect.getattr_static()`](inspect.md#inspect.getattr_static "inspect.getattr_static")을 사용하여 어트리뷰트를 조회합니다 (이전에는, [`hasattr()`](../builtins/functions.md#hasattr "hasattr")이 사용되었습니다). 그 결과, 런타임 검사 가능한 프로토콜의 인스턴스로 간주하던 일부 객체가 파이썬 3.12 이상에서는 더는 해당 프로토콜의 인스턴스로 간주하지 않을 수 있으며, 그 반대의 경우도 있습니다. 대부분의 사용자는 이 변경의 영향을 받지 않을 것입니다.

  버전 3.12에서 변경: 런타임 검사 가능한 프로토콜의 멤버는 이제 클래스가 만들어지자마자 실행 시간에 “동결된” 것으로 간주합니다. 런타임 검사 가능한 프로토콜에 어트리뷰트를 몽키 패치하는 것은 여전히 작동하지만, 객체를 프로토콜과 비교하는 [`isinstance()`](../builtins/functions.md#isinstance "isinstance") 검사에는 영향을 미치지 않습니다. 자세한 내용은 [파이썬 3.12의 새로운 기능](https://docs.python.org/3.15/whatsnew/3.12.html#whatsnew-typing-py312)을 참조하세요.

  Deprecated since version 3.15, will be removed in version 3.20: `runtime_checkable()`로 명시적으로 데코레이트 되지 않았지만 런타임 검사 가능한 프로토콜 클래스를 상속하는 프로토콜 클래스에 대해 [`isinstance()`](../builtins/functions.md#isinstance "isinstance")와 [`issubclass()`](../builtins/functions.md#issubclass "issubclass") 검사를 호출하는 것은 폐지되었습니다. 파이썬 3.20에서는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

**class typing.TypedDict(*dict*)**
  딕셔너리에 형 힌트를 추가하는 특수 구조. 실행 시간에 “`TypedDict` 인스턴스”는 단순히 [`dicts`](../builtins/stdtypes.md#dict "dict")입니다.

  `TypedDict`는 모든 인스턴스가 각 키가 일관된 형의 값에 연관되는, 특정한 키 집합을 갖도록 기대되는 딕셔너리 형을 선언합니다. 이 기대는 실행 시간에는 검사되지 않고, 형 검사기에서만 강제됩니다. 사용법:

  ```python
  class Point2D(TypedDict):
      x: int
      y: int
      label: str

  a: Point2D = {'x': 1, 'y': 2, 'label': 'good'}  # OK
  b: Point2D = {'z': 3, 'label': 'bad'}           # Fails type check

  assert Point2D(x=1, y=2, label='first') == dict(x=1, y=2, label='first')
  ```

  `TypedDict`를 만드는 다른 방법은 함수 호출 문법을 사용하는 것입니다. 두 번째 인자는 리터럴 [`dict`](../builtins/stdtypes.md#dict "dict")여야 합니다:

  ```python
  Point2D = TypedDict('Point2D', {'x': int, 'y': int, 'label': str})
  ```

  이 함수형 문법을 사용하면 키워드이거나 하이픈을 포함하는 등의 이유로 유효한 [식별자](../reference/lexical_analysis.md#identifiers)가 아닌 키나, 키 이름이 일반 비공개 이름처럼 [뒤섞이지](../reference/expressions.md#private-name-mangling) 않아야 하는 경우의 키를 정의할 수 있습니다:

  ```python
  # raises SyntaxError
  class Point2D(TypedDict):
      in: int  # 'in' is a keyword
      x-y: int  # name with hyphens

  class Definition(TypedDict):
      __schema: str  # mangled to `_Definition__schema`

  # OK, functional syntax
  Point2D = TypedDict('Point2D', {'in': int, 'x-y': int})
  Definition = TypedDict('Definition', {'__schema': str})  # not mangled
  ```

  기본적으로, 모든 키가 `TypedDict`에 있어야 합니다. [`NotRequired`](#typing.NotRequired "typing.NotRequired")를 사용하여 개별 키를 필수가 아닌 것으로 표시할 수 있습니다:

  ```python
  class Point2D(TypedDict):
      x: int
      y: int
      label: NotRequired[str]

  # Alternative syntax
  Point2D = TypedDict('Point2D', {'x': int, 'y': int, 'label': NotRequired[str]})
  ```

  이는 `Point2D` `TypedDict`에서 `label` 키를 생략할 수 있음을 의미합니다.

  `False`의 전체성(totality)을 지정하여 기본적으로 모든 키를 필수가 아닌 것으로 표시할 수도 있습니다:

  ```python
  class Point2D(TypedDict, total=False):
      x: int
      y: int

  # Alternative syntax
  Point2D = TypedDict('Point2D', {'x': int, 'y': int}, total=False)
  ```

  이는 `Point2D` `TypedDict`에서 임의의 키를 생략할 수 있음을 의미합니다. 형 검사기는 `total` 인자의 값으로 리터럴 `False`나 `True`만 지원할 것으로 기대됩니다. `True`가 기본값이며, 클래스 본문에 정의된 모든 항목을 필수로 만듭니다.

  `total=False` `TypedDict`의 개별 키는 [`Required`](#typing.Required "typing.Required")를 사용하여 필수로 표시할 수 있습니다:

  ```python
  class Point2D(TypedDict, total=False):
      x: Required[int]
      y: Required[int]
      label: str

  # Alternative syntax
  Point2D = TypedDict('Point2D', {
      'x': Required[int],
      'y': Required[int],
      'label': str
  }, total=False)
  ```

  `TypedDict` 형은 클래스 기반 문법을 사용하여 하나 이상의 다른 `TypedDict` 형을 상속할 수 있습니다. 사용법:

  ```python
  class Point3D(Point2D):
      z: int
  ```

  `Point3D`에는 `x`, `y`, `z`의 세 항목이 있습니다. 이것은 다음 정의와 동등합니다:

  ```python
  class Point3D(TypedDict):
      x: int
      y: int
      z: int
  ```

  기본적으로, `TypedDict`는 열려 있으며, 이는 실행 시간에 클래스 본문에 정의된 것 외의 추가 키를 포함할 수 있음을 의미합니다. *closed* 클래스 인자를 사용하여 이를 제어할 수 있습니다; `closed=True`이면, `TypedDict`는 추가 키를 포함할 수 없습니다.

  ```python
  class ClosedPoint(TypedDict, closed=True):
      x: int
      y: int

  class ClosedPoint3D(ClosedPoint):  # type checker error: cannot add keys to a closed TypedDict
      z: int
  ```

  `closed=False`를 설정하면 기본 열린 동작을 명시적으로 요청합니다. 인자가 전달되지 않으면, 이 상태는 부모 클래스에서 상속됩니다.

  열려 있거나 닫혀 있는 것 외에도, `TypedDict`는 추가 항목을 갖도록 구성할 수도 있습니다. *extra_items* 클래스 인자가 형으로 설정되면, `TypedDict`는 임의의 추가 키를 포함할 수 있지만, 해당 키의 값은 지정된 형이어야 합니다.

  ```python
  class ExtraItemsPoint(TypedDict, extra_items=int):
      x: int
      y: int

  point: ExtraItemsPoint = {'x': 1, 'y': 2, 'anything': 3}  # OK
  ```

  *extra_items* 인자도 서브 클래싱을 통해 상속됩니다. 기본적으로 설정되지 않으며, *closed* 인자와 함께 사용할 수 없습니다.

  `TypedDict`는 [`Generic`](#typing.Generic "typing.Generic")을 제외하고, `TypedDict`가 아닌 클래스를 상속할 수 없습니다. 예를 들어:

  ```python
  class X(TypedDict):
      x: int

  class Y(TypedDict):
      y: int

  class Z(object): pass  # A non-TypedDict class

  class XY(X, Y): pass  # OK

  class XZ(X, Z): pass  # raises TypeError
  ```

  `TypedDict`는 제네릭일 수 있습니다:

  ```python
  class Group[T](TypedDict):
      key: T
      group: list[T]
  ```

  파이썬 3.11 이하와 호환되는 제네릭 `TypedDict`를 만들려면, [`Generic`](#typing.Generic "typing.Generic")을 명시적으로 상속하세요:

  ```python
  T = TypeVar("T")

  class Group(TypedDict, Generic[T]):
      key: T
      group: list[T]
  ```

  `TypedDict`는 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")(어노테이션 모범 사례에 대한 자세한 정보는 [어노테이션 모범 사례](../howto/annotations.md#annotations-howto)를 참조하세요)와 다음 어트리뷰트를 통해 인트로스펙트 할 수 있습니다:

  **__total__**
    `Point2D.__total__`은 `total` 인자의 값을 제공합니다. 예:

    ```pycon
    >>> from typing import TypedDict
    >>> class Point2D(TypedDict): pass
    >>> Point2D.__total__
    True
    >>> class Point2D(TypedDict, total=False): pass
    >>> Point2D.__total__
    False
    >>> class Point3D(Point2D): pass
    >>> Point3D.__total__
    True
    ```

    이 어트리뷰트는 클래스가 의미상 전체적인지가 아니라, 현재 `TypedDict` 클래스에 대한 `total` 인자의 값*만* 반영합니다. 예를 들어, `__total__`이 `True`로 설정된 `TypedDict`에 [`NotRequired`](#typing.NotRequired "typing.NotRequired")로 표시된 키가 있거나, `total=False`인 다른 `TypedDict`를 상속할 수 있습니다. 따라서, 일반적으로 인트로스펙션에는 [`__required_keys__`](#typing.TypedDict.__required_keys__ "typing.TypedDict.__required_keys__")와 [`__optional_keys__`](#typing.TypedDict.__optional_keys__ "typing.TypedDict.__optional_keys__")를 사용하는 것이 좋습니다.

  **__required_keys__**
    버전 3.9에 추가.

  **__optional_keys__**
    `Point2D.__required_keys__`와 `Point2D.__optional_keys__`는 각각 필수 키와 필수가 아닌 키를 포함하는 [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset") 객체를 반환합니다.

    [`Required`](#typing.Required "typing.Required")로 표시된 키는 항상 `__required_keys__`에 나타나고 [`NotRequired`](#typing.NotRequired "typing.NotRequired")로 표시된 키는 항상 `__optional_keys__`에 나타납니다.

    파이썬 3.10 이하와의 호환성을 위해, 상속을 사용하여 같은 `TypedDict`에 필수 키와 필수가 아닌 키를 모두 선언할 수도 있습니다. 이는 `total` 인자에 한 값을 가진 `TypedDict`를 선언한 다음 `total`에 다른 값을 가진 다른 `TypedDict`에서 이를 상속하여 수행됩니다:

    ```pycon
    >>> class Point2D(TypedDict, total=False):
    ...     x: int
    ...     y: int
    ...
    >>> class Point3D(Point2D):
    ...     z: int
    ...
    >>> Point3D.__required_keys__ == frozenset({'z'})
    True
    >>> Point3D.__optional_keys__ == frozenset({'x', 'y'})
    True
    ```

    버전 3.9에 추가.

    참고

    `from __future__ import annotations`가 사용되거나 어노테이션이 문자열로 제공되면, `TypedDict`가 정의될 때 어노테이션이 평가되지 않습니다. 따라서, `__required_keys__`와 `__optional_keys__`가 의존하는 실행 시간 인트로스펙션이 제대로 작동하지 않을 수 있으며, 어트리뷰트의 값이 올바르지 않을 수 있습니다.

  **__readonly_keys__**
    모든 읽기 전용 키의 이름을 포함하는 [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset"). [`ReadOnly`](#typing.ReadOnly "typing.ReadOnly") 한정자가 있는 키는 읽기 전용입니다.

    버전 3.13에 추가.

  **__mutable_keys__**
    모든 가변 키의 이름을 포함하는 [`frozenset`](../builtins/stdtypes.md#frozenset "frozenset"). [`ReadOnly`](#typing.ReadOnly "typing.ReadOnly") 한정자가 없는 키는 가변입니다.

    버전 3.13에 추가.

  **__closed__**
    *closed* 클래스 인자의 값. `True`, `False` 또는 [`None`](../builtins/constants.md#None "None")일 수 있습니다.

  **__extra_items__**
    *extra_items* 클래스 인자의 값. 유효한 형이나 [`NoExtraItems`](#typing.NoExtraItems "typing.NoExtraItems")일 수 있습니다.

  더 많은 예제와 자세한 규칙은 형 설명서의 [TypedDict](https://typing.python.org/en/latest/spec/typeddict.html#typeddict) 섹션을 참조하세요.

  버전 3.8에 추가.

  버전 3.9에서 변경: `TypedDict`는 이제 클래스가 아니라 함수입니다. 위에서 설명한 것처럼, 여전히 클래스 베이스로 사용할 수 있습니다.

  버전 3.11에서 변경: 개별 키를 [`Required`](#typing.Required "typing.Required")나 [`NotRequired`](#typing.NotRequired "typing.NotRequired")로 표시하는 것에 대한 지원이 추가되었습니다. [**PEP 655**](https://peps.python.org/pep-0655/)를 참조하세요.

  버전 3.11에서 변경: 제네릭 `TypedDict`에 대한 지원이 추가되었습니다.

  버전 3.13에서 변경: `TypedDict`를 만드는 키워드 인자 방법에 대한 지원이 제거되었습니다.

  버전 3.13에서 변경: [`ReadOnly`](#typing.ReadOnly "typing.ReadOnly") 한정자에 대한 지원이 추가되었습니다. [**PEP 705**](https://peps.python.org/pep-0705/)를 참조하세요.

  버전 3.15에서 변경: *closed*와 *extra_items* 클래스 인자에 대한 지원이 추가되었습니다. [**PEP 728**](https://peps.python.org/pep-0728/)을 참조하세요.

### 프로토콜

다음 프로토콜은 `typing` 모듈에서 제공합니다. 모두 [`@runtime_checkable`](#typing.runtime_checkable "typing.runtime_checkable")로 데코레이트 되어 있습니다.

**class typing.SupportsAbs**
  반환형이 공변적인 하나의 추상 메서드 `__abs__`를 가진 프로토콜.

**class typing.SupportsBytes**
  하나의 추상 메서드 `__bytes__`를 가진 프로토콜.

**class typing.SupportsComplex**
  하나의 추상 메서드 `__complex__`를 가진 프로토콜.

**class typing.SupportsFloat**
  하나의 추상 메서드 `__float__`를 가진 프로토콜.

**class typing.SupportsIndex**
  하나의 추상 메서드 `__index__`를 가진 프로토콜.

  버전 3.8에 추가.

**class typing.SupportsInt**
  하나의 추상 메서드 `__int__`를 가진 프로토콜.

**class typing.SupportsRound**
  반환형이 공변적인 하나의 추상 메서드 `__round__`를 가진 프로토콜.

### I/O 작업을 위한 ABC와 프로토콜

**class typing.IO[*AnyStr*]**

**class typing.TextIO**

**class typing.BinaryIO**
  제네릭 클래스 `IO[AnyStr]`과 그 서브 클래스 `TextIO(IO[str])`과 `BinaryIO(IO[bytes])`는 [`open()`](../builtins/functions.md#open "open")이 반환하는 것과 같은 I/O 스트림의 형을 나타냅니다. 이러한 클래스는 프로토콜이 아니며, 인터페이스가 상당히 넓음에 유의하세요.

프로토콜 [`io.Reader`](io.md#io.Reader "io.Reader")와 [`io.Writer`](io.md#io.Writer "io.Writer")는 각각 `read()`나 `write()` 메서드에만 액세스할 때, 인자 형에 대한 더 간단한 대안을 제공합니다:

```python
def read_and_write(reader: Reader[str], writer: Writer[bytes]):
    data = reader.read()
    writer.write(data.encode())
```

입력 스트림의 줄을 이터레이트 할 때는 [`collections.abc.Iterable`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")을 사용하는 것도 고려하세요:

```python
def read_config(stream: Iterable[str]):
    for line in stream:
        ...
```

### 함수와 데코레이터

**typing.cast(*typ*, *val*)**
  값을 형으로 변환합니다.

  값을 변경하지 않고 반환합니다. 형 검사기에서는 반환 값이 지정된 형임을 나타내지만, 실행 시간에는 의도적으로 아무것도 확인하지 않습니다 (우리는 이것이 가능한 한 빠르기를 원합니다).

**typing.assert_type(*val*, *typ*, */*)**
  정적 형 검사기에 *val*의 추론된 형이 *typ*인지 확인하도록 요청합니다.

  실행 시간에 이것은 아무것도 하지 않습니다: 인자의 실제 형과 관계없이, 검사나 부작용 없이 첫 번째 인자를 변경하지 않고 반환합니다.

  정적 형 검사기가 `assert_type()` 호출을 만나면, 값이 지정된 형이 아니면 에러를 냅니다:

  ```python
  def greet(name: str) -> None:
      assert_type(name, str)  # OK, inferred type of `name` is `str`
      assert_type(name, int)  # type checker error
  ```

  이 함수는 스크립트에 대한 형 검사기의 이해가 개발자의 의도와 일치하는지 확인하는 데 유용합니다:

  ```python
  def complex_function(arg: object):
      # Do some complex type-narrowing logic,
      # after which we hope the inferred type will be `int`
      ...
      # Test whether the type checker correctly understands our function
      assert_type(arg, int)
  ```

  버전 3.11에 추가.

**typing.assert_never(*arg*, */*)**
  정적 형 검사기에 코드 줄에 도달할 수 없는지 확인하도록 요청합니다.

  예:

  ```python
  def int_or_str(arg: int | str) -> None:
      match arg:
          case int():
              print("It's an int")
          case str():
              print("It's a str")
          case _ as unreachable:
              assert_never(unreachable)
  ```

  여기서, `arg`는 [`int`](../builtins/functions.md#int "int")이거나 [`str`](../builtins/stdtypes.md#str "str")이고, 두 옵션 모두 앞의 케이스에서 다루어지므로, 어노테이션을 통해 형 검사기는 마지막 케이스가 절대 실행될 수 없음을 추론할 수 있습니다.

  형 검사기가 `assert_never()` 호출에 도달할 수 있음을 발견하면, 에러를 냅니다. 예를 들어, `arg`의 형 어노테이션이 대신 `int | str | float`였다면, 형 검사기는 `unreachable`이 [`float`](../builtins/functions.md#float "float") 형임을 지적하는 에러를 냈을 것입니다. `assert_never` 호출이 형 검사를 통과하려면, 전달된 인자의 추론된 형이 바닥형 [`Never`](#typing.Never "typing.Never")여야 하며 다른 것이어서는 안 됩니다.

  실행 시간에, 호출되면 예외를 던집니다.

  더 보기

  [Unreachable Code and Exhaustiveness Checking](https://typing.python.org/en/latest/guides/unreachable.html)에 정적 형 지정을 사용한 완전성(exhaustiveness) 검사에 대한 자세한 정보가 있습니다.

  버전 3.11에 추가.

**typing.reveal_type(*obj*, */*)**
  정적 형 검사기에 표현식의 추론된 형을 드러내도록 요청합니다.

  정적 형 검사기가 이 함수에 대한 호출을 만나면, 인자의 추론된 형이 포함된 진단을 냅니다. 예를 들어:

  ```python
  x: int = 1
  reveal_type(x)  # Revealed type is "builtins.int"
  ```

  이것은 형 검사기가 특정 코드를 처리하는 방법을 디버그 하려는 경우에 유용할 수 있습니다.

  실행 시간에, 이 함수는 인자의 런타임 형을 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")로 인쇄하고 인자를 변경하지 않고 반환합니다 (따라서 호출을 표현식 내에서 사용할 수 있습니다):

  ```python
  x = reveal_type(1)  # prints "Runtime type is int"
  print(x)  # prints "1"
  ```

  런타임 형은 형 검사기가 정적으로 추론한 형과 다를 (더 구체적이거나 덜 구체적일) 수 있음에 유의하세요.

  대부분의 형 검사기는 이름을 `typing`에서 임포트 하지 않더라도 어디서나 `reveal_type()`을 지원합니다. 그러나 `typing`에서 이름을 임포트 하면 런타임 에러 없이 코드를 실행할 수 있으며 의도를 더 명확하게 전달합니다.

  버전 3.11에 추가.

**@typing.dataclass_transform(*, *eq_default=True*, *order_default=False*, *kw_only_default=False*, *frozen_default=False*, *field_specifiers=()*, *kwargs*)**
  객체가 [`dataclass`](dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")와 비슷한 동작을 제공함을 표시하는 데코레이터.

  `@dataclass_transform`은 클래스, 메타 클래스 또는 그 자체가 데코레이터인 함수를 데코레이트 하는 데 사용할 수 있습니다. `@dataclass_transform()`이 있으면 데코레이트 된 객체가 [`@dataclasses.dataclass`](dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")와 비슷한 방식으로 클래스를 변환하는 런타임 “마법”을 수행함을 정적 형 검사기에 알립니다.

  데코레이터 함수를 사용한 사용 예:

  ```python
  @dataclass_transform()
  def create_model[T](cls: type[T]) -> type[T]:
      ...
      return cls

  @create_model
  class CustomerModel:
      id: int
      name: str
  ```

  베이스 클래스에서:

  ```python
  @dataclass_transform()
  class ModelBase: ...

  class CustomerModel(ModelBase):
      id: int
      name: str
  ```

  메타 클래스에서:

  ```python
  @dataclass_transform()
  class ModelMeta(type): ...

  class ModelBase(metaclass=ModelMeta): ...

  class CustomerModel(ModelBase):
      id: int
      name: str
  ```

  위에서 정의한 `CustomerModel` 클래스는 형 검사기에 의해 [`@dataclasses.dataclass`](dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")로 만든 클래스와 비슷하게 취급됩니다. 예를 들어, 형 검사기는 이러한 클래스에 `id`와 `name`을 받아들이는 `__init__` 메서드가 있다고 가정합니다.

  데코레이트 된 클래스, 메타 클래스 또는 함수는 다음과 같은 불리언 인자를 받아들일 수 있으며, 형 검사기는 이들이 [`@dataclasses.dataclass`](dataclasses.md#dataclasses.dataclass "dataclasses.dataclass") 데코레이터에서와 같은 효과가 있다고 가정합니다: `init`, `eq`, `order`, `unsafe_hash`, `frozen`, `match_args`, `kw_only`, `slots`. 이러한 인자의 값(`True`나 `False`)은 정적으로 평가할 수 있어야 합니다.

  `@dataclass_transform` 데코레이터에 대한 인자를 사용하여 데코레이트 된 클래스, 메타 클래스 또는 함수의 기본 동작을 사용자 정의할 수 있습니다:

  **매개변수:**
    - **eq_default** ([*bool*](../builtins/functions.md#bool "bool")) – 호출자가 `eq` 매개 변수를 생략하면 `True`로 가정하는지 `False`로 가정하는지를 나타냅니다. 기본값은 `True`입니다.
    - **order_default** ([*bool*](../builtins/functions.md#bool "bool")) – 호출자가 `order` 매개 변수를 생략하면 `True`로 가정하는지 `False`로 가정하는지를 나타냅니다. 기본값은 `False`입니다.
    - **kw_only_default** ([*bool*](../builtins/functions.md#bool "bool")) – 호출자가 `kw_only` 매개 변수를 생략하면 `True`로 가정하는지 `False`로 가정하는지를 나타냅니다. 기본값은 `False`입니다.
    - **frozen_default** ([*bool*](../builtins/functions.md#bool "bool")) – 호출자가 `frozen` 매개 변수를 생략하면 `True`로 가정하는지 `False`로 가정하는지를 나타냅니다. 기본값은 `False`입니다. .. versionadded:: 3.12
    - **field_specifiers** ([*tuple*](../builtins/stdtypes.md#tuple "tuple")*[*[*Callable*](collections.abc.md#collections.abc.Callable "collections.abc.Callable")*[**...**,* [*Any*](#typing.Any "typing.Any")*]**,* *...**]*) – [`dataclasses.field()`](dataclasses.md#dataclasses.field "dataclasses.field")와 비슷하게, 필드를 설명하는 지원되는 클래스나 함수의 정적 목록을 지정합니다. 기본값은 `()`입니다.
    - ****kwargs** ([*Any*](#typing.Any "typing.Any")) – 향후 가능한 확장을 위해 임의의 다른 키워드 인자를 받아들입니다.

  형 검사기는 필드 지정자에서 다음과 같은 선택적 매개 변수를 인식합니다:

  **필드 지정자에 대해 인식되는 매개 변수**

  | 매개 변수 이름 | 설명 |
  | --- | --- |
  | `init` | 합성된 `__init__` 메서드에 필드를 포함해야 하는지를 나타냅니다. 지정하지 않으면, `init`의 기본값은 `True`입니다. |
  | `default` | 필드의 기본값을 제공합니다. |
  | `default_factory` | 필드의 기본값을 반환하는 런타임 콜백을 제공합니다. `default`와 `default_factory`가 모두 지정되지 않으면, 필드에 기본값이 없다고 가정하며 클래스가 인스턴스화될 때 값을 제공해야 합니다. |
  | `factory` | 필드 지정자의 `default_factory` 매개 변수에 대한 에일리어스. |
  | `kw_only` | 필드를 키워드 전용으로 표시해야 하는지를 나타냅니다. `True`이면, 필드는 키워드 전용입니다. `False`이면, 키워드 전용이 아닙니다. 지정하지 않으면, `@dataclass_transform`으로 데코레이트 된 객체의 `kw_only` 매개 변수 값이 사용되거나, 이것도 지정되지 않으면 `@dataclass_transform`의 `kw_only_default` 값이 사용됩니다. |
  | `alias` | 필드의 대체 이름을 제공합니다. 이 대체 이름은 합성된 `__init__` 메서드에서 사용됩니다. |

  실행 시간에, 이 데코레이터는 데코레이트 된 객체의 `__dataclass_transform__` 어트리뷰트에 인자를 기록합니다. 다른 런타임 효과는 없습니다.

  자세한 내용은 [**PEP 681**](https://peps.python.org/pep-0681/)을 참조하세요.

  버전 3.11에 추가.

**@typing.overload**
  오버로드된 함수와 메서드를 만들기 위한 데코레이터.

  `@overload` 데코레이터를 사용하면 여러 가지 다른 인자 형 조합을 지원하는 함수와 메서드를 기술할 수 있습니다. 일련의 `@overload` 데코레이트 된 정의 다음에는 (같은 함수/메서드에 대해) 정확히 하나의 `@overload`로 데코레이트 되지 않은 정의가 와야 합니다.

  `@overload`로 데코레이트 된 정의는 `@overload`로 데코레이트 되지 않은 정의가 덮어쓰므로, 형 검사기만을 위한 것입니다. 한편, `@overload`로 데코레이트 되지 않은 정의는 실행 시간에 사용되지만 형 검사기는 무시해야 합니다. 실행 시간에, `@overload`로 데코레이트 된 함수를 직접 호출하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생합니다.

  유니언이나 형 변수를 사용하여 표현할 수 있는 것보다 더 정밀한 형을 제공하는 오버로드의 예:

  ```python
  @overload
  def process(response: None) -> None:
      ...
  @overload
  def process(response: int) -> tuple[int, str]:
      ...
  @overload
  def process(response: bytes) -> str:
      ...
  def process(response):
      ...  # actual implementation goes here
  ```

  자세한 내용과 다른 형 의미와의 비교는 [**PEP 484**](https://peps.python.org/pep-0484/)를 참조하세요.

  버전 3.11에서 변경: 이제 오버로드된 함수는 실행 시간에 [`get_overloads()`](#typing.get_overloads "typing.get_overloads")를 사용하여 인트로스펙트 할 수 있습니다.

**typing.get_overloads(*func*)**
  *func*에 대한 [`@overload`](#typing.overload "typing.overload")로 데코레이트 된 정의의 시퀀스를 반환합니다.

  *func*는 오버로드된 함수의 구현에 대한 함수 객체입니다. 예를 들어, [`@overload`](#typing.overload "typing.overload") 설명서에 있는 `process` 정의가 주어지면, `get_overloads(process)`는 정의된 세 개의 오버로드에 대한 세 함수 객체의 시퀀스를 반환합니다. 오버로드가 없는 함수에 호출하면, `get_overloads()`는 빈 시퀀스를 반환합니다.

  `get_overloads()`는 실행 시간에 오버로드된 함수를 인트로스펙트 하는 데 사용할 수 있습니다.

  버전 3.11에 추가.

**typing.clear_overloads()**
  내부 레지스트리에 등록된 모든 오버로드를 지웁니다.

  레지스트리가 사용한 메모리를 회수하는 데 사용할 수 있습니다.

  버전 3.11에 추가.

**@typing.final**
  최종 메서드와 최종 클래스를 나타내는 데코레이터.

  메서드를 `@final`로 데코레이트 하면 형 검사기에 서브 클래스에서 메서드를 재정의할 수 없음을 나타냅니다. 클래스를 `@final`로 데코레이트 하면 서브 클래싱할 수 없음을 나타냅니다.

  예를 들면:

  ```python
  class Base:
      @final
      def done(self) -> None:
          ...
  class Sub(Base):
      def done(self) -> None:  # Error reported by type checker
          ...

  @final
  class Leaf:
      ...
  class Other(Leaf):  # Error reported by type checker
      ...
  ```

  이러한 속성에 대한 실행 시간 검사는 없습니다. 자세한 내용은 [**PEP 591**](https://peps.python.org/pep-0591/)을 참조하십시오.

  버전 3.8에 추가.

  버전 3.11에서 변경: 데코레이터는 이제 데코레이트 된 객체에 `__final__` 어트리뷰트를 `True`로 설정하려고 시도합니다. 따라서, 실행 시간에 `if getattr(obj, "__final__", False)`와 같은 검사를 사용하여 객체 `obj`가 최종으로 표시되었는지 판별할 수 있습니다. 데코레이트 된 객체가 어트리뷰트 설정을 지원하지 않으면, 데코레이터는 예외를 발생시키지 않고 객체를 변경하지 않고 반환합니다.

**@typing.no_type_check**
  어노테이션이 형 힌트가 아님을 나타내는 데코레이터.

  이것은 클래스나 함수 [데코레이터](../glossary.md#term-decorator)로 작동합니다. 클래스의 경우, 해당 클래스에 정의된 모든 메서드와 클래스에 재귀적으로 적용됩니다 (그러나 슈퍼 클래스나 서브 클래스에 정의된 메서드에는 적용되지 않습니다). 형 검사기는 이 데코레이터가 있는 함수나 클래스의 모든 어노테이션을 무시합니다.

  `@no_type_check`는 데코레이트 된 객체를 제자리에서 변경합니다.

**@typing.override**
  서브 클래스의 메서드가 슈퍼 클래스의 메서드나 어트리뷰트를 재정의하기 위한 것임을 나타내는 데코레이터.

  `@override`로 데코레이트 된 메서드가 실제로 아무것도 재정의하지 않으면 형 검사기는 에러를 내야 합니다. 이는 자식 클래스를 그에 맞게 변경하지 않고 베이스 클래스를 변경할 때 발생할 수 있는 버그를 방지하는 데 도움이 됩니다.

  예를 들면:

  ```python
  class Base:
      def log_status(self) -> None:
          ...

  class Sub(Base):
      @override
      def log_status(self) -> None:  # Okay: overrides Base.log_status
          ...

      @override
      def done(self) -> None:  # Error reported by type checker
          ...
  ```

  이 속성에 대한 실행 시간 검사는 없습니다.

  데코레이터는 데코레이트 된 객체에 `__override__` 어트리뷰트를 `True`로 설정하려고 시도합니다. 따라서, 실행 시간에 `if getattr(obj, "__override__", False)`와 같은 검사를 사용하여 객체 `obj`가 재정의로 표시되었는지 판별할 수 있습니다. 데코레이트 된 객체가 어트리뷰트 설정을 지원하지 않으면, 데코레이터는 예외를 발생시키지 않고 객체를 변경하지 않고 반환합니다.

  자세한 내용은 [**PEP 698**](https://peps.python.org/pep-0698/)을 참조하세요.

  버전 3.12에 추가.

**@typing.disjoint_base**
  클래스를 분리된 베이스(disjoint base)로 표시하는 데코레이터.

  형 검사기는 분리된 베이스 `C`의 자식 클래스가 `C`의 부모 클래스나 자식 클래스가 아닌 다른 분리된 베이스를 상속하는 것을 허용하지 않습니다.

  예를 들면:

  ```python
  @disjoint_base
  class Disjoint1: pass

  @disjoint_base
  class Disjoint2: pass

  class Disjoint3(Disjoint1, Disjoint2): pass  # Type checker error
  ```

  형 검사기는 분리된 베이스에 대한 지식을 사용하여 도달할 수 없는 코드를 감지하고 두 형이 겹칠 수 있는 경우를 판별할 수 있습니다.

  해당하는 런타임 개념은 고체 베이스(solid base)입니다 ([다중 상속](../reference/compound_stmts.md#multiple-inheritance)를 참조하세요). 실행 시간에 고체 베이스인 클래스는 스텁 파일에서 `@disjoint_base`로 표시할 수 있습니다. 사용자는 다른 분리된 베이스와의 다중 상속을 허용해서는 안 됨을 형 검사기에 나타내기 위해 다른 클래스를 분리된 베이스로 표시할 수도 있습니다.

  고체 베이스의 개념은 CPython 구현 세부 사항이며, 실행 시간에 분리된 베이스인 표준 라이브러리 클래스의 정확한 집합은 향후 버전의 파이썬에서 변경될 수 있음에 유의하세요.

  버전 3.15에 추가.

**@typing.type_check_only**
  실행 시간에 클래스나 함수를 사용할 수 없음을 표시하는 데코레이터.

  이 데코레이터 자체는 실행 시간에 사용할 수 없습니다. 주로, 구현이 비공개 클래스의 인스턴스를 반환할 때, 형 스텁 파일에 정의된 클래스를 표시하기 위한 용도입니다:

  ```python
  @type_check_only
  class Response:  # private or not available at runtime
      code: int
      def get_header(self, name: str) -> str: ...

  def fetch_response() -> Response: ...
  ```

  비공개 클래스의 인스턴스를 반환하는 것은 좋지 않음에 유의하십시오. 일반적으로 그러한 클래스를 공개로 만드는 것이 바람직합니다.

### 인트로스펙션 도우미

**typing.get_type_hints(*obj*, *globalns=None*, *localns=None*, *include_extras=False*, *, *format=Format.VALUE*)**
  함수, 메서드, 모듈, 클래스 객체 또는 다른 콜러블 객체에 대한 형 힌트가 포함된 딕셔너리를 반환합니다.

  이것은 종종 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")와 같지만, 이 함수는 어노테이션 딕셔너리를 다음과 같이 변경합니다:

  - 문자열 리터럴이나 [`ForwardRef`](#typing.ForwardRef "typing.ForwardRef") 객체로 인코딩된 전방 참조는 *globalns*, *localns* 및 (해당하는 경우) *obj*의 [형 매개 변수](../reference/compound_stmts.md#type-params) 이름 공간에서 평가하여 처리됩니다. *globalns*나 *localns*가 제공되지 않으면, *obj*에서 적절한 이름 공간 딕셔너리를 추론합니다.
  - `None`은 [`types.NoneType`](types.md#types.NoneType "types.NoneType")으로 대체됩니다.
  - [`@no_type_check`](#typing.no_type_check "typing.no_type_check")가 *obj*에 적용되었으면, 빈 딕셔너리가 반환됩니다.
  - *obj*가 클래스 `C`이면, 이 함수는 `C`의 베이스 클래스의 어노테이션을 `C`에 직접 있는 어노테이션과 병합하는 딕셔너리를 반환합니다. 이는 [`C.__mro__`](../reference/datamodel.md#type.__mro__ "type.__mro__")를 탐색하고 각 베이스 클래스의 [어노테이션](../glossary.md#term-variable-annotation)을 반복적으로 결합하여 수행됩니다. [메서드 결정 순서](../glossary.md#term-method-resolution-order)에서 먼저 나타나는 클래스의 어노테이션은 항상 메서드 결정 순서에서 나중에 나타나는 클래스의 어노테이션보다 우선합니다.
  - 이 함수는 *include_extras*가 `True`로 설정되지 않는 한, `Annotated[T, ...]`, `Required[T]`, `NotRequired[T]`, `ReadOnly[T]`의 모든 발생을 재귀적으로 `T`로 대체합니다 (자세한 정보는 [`Annotated`](#typing.Annotated "typing.Annotated")를 참조하세요).

  조심

  이 함수는 어노테이션에 포함된 임의의 코드를 실행할 수 있습니다. 자세한 정보는 [어노테이션 인트로스펙션의 보안상 영향](annotationlib.md#annotationlib-security)를 참조하세요.

  참고

  [`Format.VALUE`](annotationlib.md#annotationlib.Format.VALUE "annotationlib.Format.VALUE")가 사용되고 *obj*의 어노테이션에 있는 전방 참조를 결정할 수 없으면, [`NameError`](../builtins/exceptions.md#NameError "NameError") 예외가 발생합니다. 예를 들어, 이는 [`if TYPE_CHECKING`](#typing.TYPE_CHECKING "typing.TYPE_CHECKING") 아래에서 임포트 된 이름에서 발생할 수 있습니다. 더 일반적으로, 어노테이션에 유효하지 않은 파이썬 코드가 포함되어 있으면 모든 종류의 예외가 발생할 수 있습니다.

  참고

  인스턴스에 [`get_type_hints()`](#typing.get_type_hints "typing.get_type_hints")를 호출하는 것은 지원되지 않습니다. 인스턴스의 어노테이션을 가져오려면, 대신 인스턴스의 클래스에 `get_type_hints()`를 호출하세요 (예를 들어, `get_type_hints(type(obj))`).

  버전 3.9에서 변경: [**PEP 593**](https://peps.python.org/pep-0593/)의 일부로 `include_extras` 매개 변수를 추가했습니다. 자세한 정보는 [`Annotated`](#typing.Annotated "typing.Annotated") 설명서를 참조하세요.

  버전 3.11에서 변경: 이전에는, `None`과 같은 기본값이 설정되었으면 함수와 메서드 어노테이션에 `Optional[t]`가 추가되었습니다. 이제 어노테이션이 변경 없이 반환됩니다.

  버전 3.14에서 변경: `format` 매개 변수를 추가했습니다. 자세한 정보는 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations") 설명서를 참조하세요.

  버전 3.14에서 변경: 인스턴스에 [`get_type_hints()`](#typing.get_type_hints "typing.get_type_hints")를 호출하는 것은 더는 지원되지 않습니다. 일부 인스턴스는 이전 버전에서 문서화되지 않은 구현 세부 사항으로 받아들여졌습니다.

**typing.get_origin(*tp*)**
  형의 서브스크립트되지 않은 버전을 얻습니다: `X[Y, Z, ...]` 형식의 typing 객체에 대해 `X`를 반환합니다.

  `X`가 내장이나 [`collections`](collections.md#module-collections "collections: Container datatypes") 클래스에 대한 typing 모듈의 에일리어스이면, 원래 클래스로 정규화됩니다. `X`가 [`ParamSpecArgs`](#typing.ParamSpecArgs "typing.ParamSpecArgs")나 [`ParamSpecKwargs`](#typing.ParamSpecKwargs "typing.ParamSpecKwargs")의 인스턴스이면, 하부 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")을 반환합니다. 지원되지 않는 객체에 대해서는 `None`을 반환합니다.

  예:

  ```python
  assert get_origin(str) is None
  assert get_origin(Dict[str, int]) is dict
  assert get_origin(Union[int, str]) is Union
  assert get_origin(Annotated[str, "metadata"]) is Annotated
  P = ParamSpec('P')
  assert get_origin(P.args) is P
  assert get_origin(P.kwargs) is P
  ```

  버전 3.8에 추가.

**typing.get_args(*tp*)**
  모든 치환이 수행된 형 인자를 얻습니다: `X[Y, Z, ...]` 형식의 typing 객체에 대해 `\ (Y, Z, ...)`를 반환합니다.

  `X`가 다른 제네릭 형에 포함된 유니언이나 [`Literal`](#typing.Literal "typing.Literal")이면, 형 캐싱으로 인해 `(Y, Z, ...)`의 순서가 원래 인자 `[Y, Z, ...]`의 순서와 다를 수 있습니다. 지원되지 않는 객체에 대해서는 `\ ()`를 반환합니다.

  예:

  ```python
  assert get_args(int) == ()
  assert get_args(Dict[int, str]) == (int, str)
  assert get_args(Union[int, str]) == (int, str)
  ```

  버전 3.8에 추가.

**typing.get_protocol_members(*tp*)**
  [`Protocol`](#typing.Protocol "typing.Protocol")에 정의된 멤버의 집합을 반환합니다.

  ```pycon
  >>> from typing import Protocol, get_protocol_members
  >>> class P(Protocol):
  ...     def a(self) -> str: ...
  ...     b: int
  >>> get_protocol_members(P) == frozenset({'a', 'b'})
  True
  ```

  프로토콜이 아닌 인자에 대해서는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다.

  버전 3.13에 추가.

**typing.is_protocol(*tp*)**
  형이 [`Protocol`](#typing.Protocol "typing.Protocol")인지 판별합니다.

  예를 들면:

  ```python
  class P(Protocol):
      def a(self) -> str: ...
      b: int

  assert is_protocol(P)
  assert not is_protocol(int)
  ```

  이 함수는 `Protocol` 클래스에 대해서만 참을 반환하며, 그것의 [제네릭 에일리어스](../builtins/stdtypes.md#types-genericalias)에 대해서는 그렇지 않습니다:

  ```python
  class GenericP[T](Protocol):
      def a(self) -> T: ...
      b: int

  assert not is_protocol(GenericP[int])
  ```

  버전 3.13에 추가.

**typing.is_typeddict(*tp*)**
  형이 [`TypedDict`](#typing.TypedDict "typing.TypedDict")인지 확인합니다.

  예를 들면:

  ```python
  class Film(TypedDict):
      title: str
      year: int

  assert is_typeddict(Film)
  assert not is_typeddict(list | str)

  # TypedDict is a factory for creating typed dicts,
  # not a typed dict itself
  assert not is_typeddict(TypedDict)
  ```

  이 함수는 `TypedDict` 클래스에 대해서만 참을 반환하며, 그것의 [제네릭 에일리어스](../builtins/stdtypes.md#types-genericalias)에 대해서는 그렇지 않습니다:

  ```python
  class GenericFilm[T](TypedDict):
      title: str
      year: T

  assert not is_typeddict(GenericFilm[int])
  ```

  버전 3.10에 추가.

**class typing.ForwardRef**
  문자열 전방 참조의 내부 typing 표현에 사용되는 클래스.

  예를 들어, `List["SomeClass"]`는 묵시적으로 `List[ForwardRef("SomeClass")]`로 변환됩니다. `ForwardRef`는 사용자가 인스턴스화 해서는 안 되지만, 인트로스펙션 도구에서 사용할 수 있습니다.

  참고

  `list["SomeClass"]`와 같은 [**PEP 585**](https://peps.python.org/pep-0585/) 제네릭 형은 묵시적으로 `list[ForwardRef("SomeClass")]`로 변환되지 않으므로 자동으로 `list[SomeClass]`로 결정되지 않습니다.

  버전 3.7.4에 추가.

  버전 3.14에서 변경: 이것은 이제 [`annotationlib.ForwardRef`](annotationlib.md#annotationlib.ForwardRef "annotationlib.ForwardRef")의 에일리어스입니다. 이 클래스의 문서화되지 않은 여러 동작이 변경되었습니다; 예를 들어, `ForwardRef`가 평가된 후, 평가된 값은 더는 캐시 되지 않습니다.

**typing.evaluate_forward_ref(*forward_ref*, *, *owner=None*, *globals=None*, *locals=None*, *type_params=None*, *format=annotationlib.Format.VALUE*)**
  [`annotationlib.ForwardRef`](annotationlib.md#annotationlib.ForwardRef "annotationlib.ForwardRef")를 [형 힌트](../glossary.md#term-type-hint)로 평가합니다.

  이것은 [`annotationlib.ForwardRef.evaluate()`](annotationlib.md#annotationlib.ForwardRef.evaluate "annotationlib.ForwardRef.evaluate")를 호출하는 것과 비슷하지만, 그 메서드와 달리, `evaluate_forward_ref()`는 형 힌트 내에 중첩된 전방 참조도 재귀적으로 평가합니다.

  *owner*, *globals*, *locals*, *type_params*, *format* 매개 변수의 의미는 [`annotationlib.ForwardRef.evaluate()`](annotationlib.md#annotationlib.ForwardRef.evaluate "annotationlib.ForwardRef.evaluate") 설명서를 참조하세요.

  조심

  이 함수는 어노테이션에 포함된 임의의 코드를 실행할 수 있습니다. 자세한 정보는 [어노테이션 인트로스펙션의 보안상 영향](annotationlib.md#annotationlib-security)를 참조하세요.

  버전 3.14에 추가.

**typing.NoDefault**
  형 매개 변수에 기본값이 없음을 나타내는 데 사용되는 센티넬 객체. 예를 들어:

  ```pycon
  >>> T = TypeVar("T")
  >>> T.__default__ is typing.NoDefault
  True
  >>> S = TypeVar("S", default=None)
  >>> S.__default__ is None
  True
  ```

  버전 3.13에 추가.

**typing.NoExtraItems**
  [`TypedDict`](#typing.TypedDict "typing.TypedDict")에 *extra_items* 클래스 인자가 없음을 나타내는 데 사용되는 [`sentinel`](../builtins/functions.md#sentinel "sentinel") 객체.

  ```pycon
  >>> from typing import TypedDict, NoExtraItems
  >>> class Point(TypedDict):
  ...     x: int
  ...     y: int
  ...
  >>> Point.__extra_items__ is NoExtraItems
  True
  ```

### 상수

**typing.TYPE_CHECKING**
  정적 형 검사기가 `True`로 가정하는 특수 상수. 실행 시간에는 `False`입니다.

  임포트 하는 데 비용이 많이 들고, 형 어노테이션에 사용되는 형만 포함하는 모듈은 `if TYPE_CHECKING:` 블록 안에서 안전하게 임포트 할 수 있습니다. 이렇게 하면 실행 시간에 모듈이 실제로 임포트 되는 것을 방지합니다; 어노테이션은 즉시 평가되지 않으므로 ([**PEP 649**](https://peps.python.org/pep-0649/)를 참조하세요) 어노테이션에서 정의되지 않은 기호를 사용하는 것은 해롭지 않습니다–나중에 검사하지 않는 한. 정적 형 분석 도구는 정적 형 분석 중에 `TYPE_CHECKING`을 `True`로 설정하므로, 그러한 분석 중에는 모듈이 임포트 되고 형이 제대로 검사됩니다.

  용법:

  ```python
  if TYPE_CHECKING:
      import expensive_mod

  def fun(arg: expensive_mod.SomeType) -> None:
      local_var: expensive_mod.AnotherType = other_fun()
  ```

  정의되지 않은 기호가 포함될 수 있는 형 어노테이션을 실행 시간에 가끔 검사해야 하면, [`annotationlib.Format.STRING`](annotationlib.md#annotationlib.Format.STRING "annotationlib.Format.STRING")이나 [`annotationlib.Format.FORWARDREF`](annotationlib.md#annotationlib.Format.FORWARDREF "annotationlib.Format.FORWARDREF")의 `format` 매개 변수와 함께 [`annotationlib.get_annotations()`](annotationlib.md#annotationlib.get_annotations "annotationlib.get_annotations")를 사용하여 [`NameError`](../builtins/exceptions.md#NameError "NameError")를 발생시키지 않고 안전하게 어노테이션을 가져오세요.

  버전 3.5.2에 추가.

### 폐지된 에일리어스

이 모듈은 기존 표준 라이브러리 클래스에 대한 여러 폐지된 에일리어스를 정의합니다. 이들은 원래 `[]`를 사용하여 이러한 제네릭 클래스를 매개 변수화하는 것을 지원하기 위해 `typing` 모듈에 포함되었습니다. 그러나, 해당하는 기존 클래스가 `[]`를 지원하도록 개선되면서 ([**PEP 585**](https://peps.python.org/pep-0585/)를 참조하세요) 파이썬 3.9에서 이 에일리어스는 불필요해졌습니다.

불필요한 형은 파이썬 3.9부터 폐지되었습니다. 그러나, 에일리어스가 언젠가 제거될 수는 있지만, 현재 이러한 에일리어스의 제거는 계획되어 있지 않습니다. 따라서, 현재 인터프리터는 이러한 에일리어스에 대해 폐지 경고를 내지 않습니다.

언젠가 이러한 폐지된 에일리어스를 제거하기로 하면, 제거되기 전에 적어도 두 릴리스 동안 인터프리터가 폐지 경고를 냅니다. 에일리어스는 적어도 파이썬 3.14까지 폐지 경고 없이 `typing` 모듈에 남아 있을 것이 보장됩니다.

형 검사기는 검사 중인 프로그램이 파이썬 3.9 이상을 최소 버전으로 대상으로 하면 폐지된 형의 사용을 표시하는 것이 좋습니다.

#### 내장형에 대한 에일리어스

**class typing.Dict(*dict, MutableMapping[KT, VT]*)**
  [`dict`](../builtins/stdtypes.md#dict "dict")의 폐지된 에일리어스.

  인자를 어노테이트 하려면, [`dict`](../builtins/stdtypes.md#dict "dict")나 `typing.Dict`를 사용하는 것보다 [`Mapping`](collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")과 같은 추상 컬렉션형을 사용하는 것이 좋음에 유의하세요.

  버전 3.9부터 폐지됨: [`builtins.dict`](../builtins/stdtypes.md#dict "dict")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.List(*list, MutableSequence[T]*)**
  [`list`](../builtins/stdtypes.md#list "list")의 폐지된 에일리어스.

  인자를 어노테이트 하려면, [`list`](../builtins/stdtypes.md#list "list")나 `typing.List`를 사용하는 것보다 [`Sequence`](collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")나 [`Iterable`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")과 같은 추상 컬렉션형을 사용하는 것이 좋음에 유의하세요.

  버전 3.9부터 폐지됨: [`builtins.list`](../builtins/stdtypes.md#list "list")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Set(*set, MutableSet[T]*)**
  [`builtins.set`](../builtins/stdtypes.md#set "set")의 폐지된 에일리어스.

  인자를 어노테이트 하려면, [`set`](../builtins/stdtypes.md#set "set")이나 [`typing.Set`](#typing.Set "typing.Set")을 사용하는 것보다 [`collections.abc.Set`](collections.abc.md#collections.abc.Set "collections.abc.Set")과 같은 추상 컬렉션형을 사용하는 것이 좋음에 유의하세요.

  버전 3.9부터 폐지됨: [`builtins.set`](../builtins/stdtypes.md#set "set")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.FrozenSet(*frozenset, AbstractSet[T_co]*)**
  [`builtins.frozenset`](../builtins/stdtypes.md#frozenset "frozenset")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`builtins.frozenset`](../builtins/stdtypes.md#frozenset "frozenset")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**typing.Tuple**
  [`tuple`](../builtins/stdtypes.md#tuple "tuple")의 폐지된 에일리어스.

  [`tuple`](../builtins/stdtypes.md#tuple "tuple")과 `Tuple`은 형 시스템에서 특별하게 처리됩니다; 자세한 내용은 [튜플 어노테이트 하기](#annotating-tuples)를 참조하세요.

  버전 3.9부터 폐지됨: [`builtins.tuple`](../builtins/stdtypes.md#tuple "tuple")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Type(*Generic[CT_co]*)**
  [`type`](../builtins/functions.md#type "type")의 폐지된 에일리어스.

  형 어노테이션에서 [`type`](../builtins/functions.md#type "type")이나 `typing.Type`을 사용하는 것에 대한 자세한 내용은 [클래스 객체의 형](#type-of-class-objects)를 참조하세요.

  버전 3.5.2에 추가.

  버전 3.9부터 폐지됨: [`builtins.type`](../builtins/functions.md#type "type")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

#### [`collections`](collections.md#module-collections "collections: Container datatypes")의 형에 대한 에일리어스

**class typing.DefaultDict(*collections.defaultdict, MutableMapping[KT, VT]*)**
  [`collections.defaultdict`](collections.md#collections.defaultdict "collections.defaultdict")의 폐지된 에일리어스.

  버전 3.5.2에 추가.

  버전 3.9부터 폐지됨: [`collections.defaultdict`](collections.md#collections.defaultdict "collections.defaultdict")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.OrderedDict(*collections.OrderedDict, MutableMapping[KT, VT]*)**
  [`collections.OrderedDict`](collections.md#collections.OrderedDict "collections.OrderedDict")의 폐지된 에일리어스.

  버전 3.7.2에 추가.

  버전 3.9부터 폐지됨: [`collections.OrderedDict`](collections.md#collections.OrderedDict "collections.OrderedDict")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.ChainMap(*collections.ChainMap, MutableMapping[KT, VT]*)**
  [`collections.ChainMap`](collections.md#collections.ChainMap "collections.ChainMap")의 폐지된 에일리어스.

  버전 3.6.1에 추가.

  버전 3.9부터 폐지됨: [`collections.ChainMap`](collections.md#collections.ChainMap "collections.ChainMap")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Counter(*collections.Counter, Dict[T, int]*)**
  [`collections.Counter`](collections.md#collections.Counter "collections.Counter")의 폐지된 에일리어스.

  버전 3.6.1에 추가.

  버전 3.9부터 폐지됨: [`collections.Counter`](collections.md#collections.Counter "collections.Counter")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Deque(*deque, MutableSequence[T]*)**
  [`collections.deque`](collections.md#collections.deque "collections.deque")의 폐지된 에일리어스.

  버전 3.6.1에 추가.

  버전 3.9부터 폐지됨: [`collections.deque`](collections.md#collections.deque "collections.deque")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

#### 다른 구상형에 대한 에일리어스

**class typing.Pattern**

**class typing.Match**
  [`re.compile()`](re.md#re.compile "re.compile")과 [`re.search()`](re.md#re.search "re.search")의 반환형에 해당하는 폐지된 에일리어스.

  이러한 형(과 해당 함수)은 [`AnyStr`](#typing.AnyStr "typing.AnyStr")에 대해 제네릭입니다. `Pattern`은 `Pattern[str]`이나 `Pattern[bytes]`로 특수화할 수 있습니다; `Match`는 `Match[str]`이나 `Match[bytes]`로 특수화할 수 있습니다.

  버전 3.9부터 폐지됨: [`re`](re.md#module-re "re: Regular expression operations.")의 클래스 `Pattern`과 `Match`는 이제 `[]`를 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)을 참조하십시오.

**class typing.Text**
  [`str`](../builtins/stdtypes.md#str "str")의 폐지된 에일리어스.

  `Text`는 파이썬 2 코드에 대해 상위 호환 가능한 경로를 제공하기 위해 제공됩니다: 파이썬 2에서, `Text`는 `unicode`의 에일리어스입니다.

  `Text`를 사용하여 값이 파이썬 2와 파이썬 3 모두와 호환되는 방식으로 유니코드 문자열을 포함해야 함을 나타내십시오:

  ```python
  def add_unicode_checkmark(text: Text) -> Text:
      return text + u' \u2713'
  ```

  버전 3.5.2에 추가.

  버전 3.11부터 폐지됨: 파이썬 2는 더는 지원되지 않으며, 대부분의 형 검사기도 더는 파이썬 2 코드의 형 검사를 지원하지 않습니다. 현재 에일리어스의 제거는 계획되어 있지 않지만, 사용자는 `Text` 대신 [`str`](../builtins/stdtypes.md#str "str")을 사용하는 것이 좋습니다.

#### [`collections.abc`](collections.abc.md#module-collections.abc "collections.abc: Abstract base classes for containers")의 컨테이너 ABC에 대한 에일리어스

**class typing.AbstractSet(*Collection[T_co]*)**
  [`collections.abc.Set`](collections.abc.md#collections.abc.Set "collections.abc.Set")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Set`](collections.abc.md#collections.abc.Set "collections.abc.Set")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.ByteString(*Sequence[int]*)**
  [`collections.abc.ByteString`](collections.abc.md#collections.abc.ByteString "collections.abc.ByteString")의 폐지된 에일리어스.

  실행 시간에 특정 `obj`가 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)을 활용하는지 확인하려면 `isinstance(obj, collections.abc.Buffer)`를 사용해주시기를 부탁드립니다. 타입 어노테이션(type annotation)에서 사용하시기를 원하는 경우 [`Buffer`](collections.abc.md#collections.abc.Buffer "collections.abc.Buffer")를 사용하거나, 코드에서 지원하는 타입을 명시적으로 지정한 유니언(예를 들어, bytes | bytearray | memoryview)을 사용해주시기를 부탁드립니다.

  `ByteString`은 원래 [`bytes`](../builtins/stdtypes.md#bytes "bytes")와 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 두 경우 모두에 있어 상위 타입으로 동작하는 추상 클래스로 설계되었습니다. 그러나 ABC에는 관련된 메서드가 전혀 없었기 때문에, 어떤 객체가 `ByteString` 인스턴스라는 사실을 알아도 그 객체에 대해 실제로 유용한 정보를 얻을 수 없었습니다. [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview")와 같은 다른 보다 일반적인 버퍼 타입들도, 런타임에서 혹은 정적 타입 검사기(type checker)에서 `ByteString`의 하위 타입으로 취급된 적이 없습니다.

  자세한 내용은 [**PEP 688**](https://peps.python.org/pep-0688/#current-options)을 참조하세요.

  Deprecated since version 3.9, will be removed in version 3.17.

**class typing.Collection(*Sized, Iterable[T_co], Container[T_co]*)**
  [`collections.abc.Collection`](collections.abc.md#collections.abc.Collection "collections.abc.Collection")의 폐지된 에일리어스.

  버전 3.6에 추가.

  버전 3.9부터 폐지됨: [`collections.abc.Collection`](collections.abc.md#collections.abc.Collection "collections.abc.Collection")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Container(*Generic[T_co]*)**
  [`collections.abc.Container`](collections.abc.md#collections.abc.Container "collections.abc.Container")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Container`](collections.abc.md#collections.abc.Container "collections.abc.Container")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.ItemsView(*MappingView, AbstractSet[tuple[KT_co, VT_co]]*)**
  [`collections.abc.ItemsView`](collections.abc.md#collections.abc.ItemsView "collections.abc.ItemsView")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.ItemsView`](collections.abc.md#collections.abc.ItemsView "collections.abc.ItemsView")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.KeysView(*MappingView, AbstractSet[KT_co]*)**
  [`collections.abc.KeysView`](collections.abc.md#collections.abc.KeysView "collections.abc.KeysView")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.KeysView`](collections.abc.md#collections.abc.KeysView "collections.abc.KeysView")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Mapping(*Collection[KT], Generic[KT, VT_co]*)**
  [`collections.abc.Mapping`](collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Mapping`](collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.MappingView(*Sized*)**
  [`collections.abc.MappingView`](collections.abc.md#collections.abc.MappingView "collections.abc.MappingView")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.MappingView`](collections.abc.md#collections.abc.MappingView "collections.abc.MappingView")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.MutableMapping(*Mapping[KT, VT]*)**
  [`collections.abc.MutableMapping`](collections.abc.md#collections.abc.MutableMapping "collections.abc.MutableMapping")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.MutableMapping`](collections.abc.md#collections.abc.MutableMapping "collections.abc.MutableMapping")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.MutableSequence(*Sequence[T]*)**
  [`collections.abc.MutableSequence`](collections.abc.md#collections.abc.MutableSequence "collections.abc.MutableSequence")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.MutableSequence`](collections.abc.md#collections.abc.MutableSequence "collections.abc.MutableSequence")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.MutableSet(*AbstractSet[T]*)**
  [`collections.abc.MutableSet`](collections.abc.md#collections.abc.MutableSet "collections.abc.MutableSet")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.MutableSet`](collections.abc.md#collections.abc.MutableSet "collections.abc.MutableSet")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Sequence(*Reversible[T_co], Collection[T_co]*)**
  [`collections.abc.Sequence`](collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Sequence`](collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.ValuesView(*MappingView, Collection[_VT_co]*)**
  [`collections.abc.ValuesView`](collections.abc.md#collections.abc.ValuesView "collections.abc.ValuesView")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.ValuesView`](collections.abc.md#collections.abc.ValuesView "collections.abc.ValuesView")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

#### [`collections.abc`](collections.abc.md#module-collections.abc "collections.abc: Abstract base classes for containers")의 비동기 ABC에 대한 에일리어스

**class typing.Coroutine(*Awaitable[ReturnType], Generic[YieldType, SendType, ReturnType]*)**
  [`collections.abc.Coroutine`](collections.abc.md#collections.abc.Coroutine "collections.abc.Coroutine")의 폐지된 에일리어스.

  형 어노테이션에서 [`collections.abc.Coroutine`](collections.abc.md#collections.abc.Coroutine "collections.abc.Coroutine")과 `typing.Coroutine`을 사용하는 것에 대한 자세한 내용은 [제너레이터와 코루틴 어노테이트 하기](#annotating-generators-and-coroutines)를 참조하세요.

  버전 3.5.3에 추가.

  버전 3.9부터 폐지됨: [`collections.abc.Coroutine`](collections.abc.md#collections.abc.Coroutine "collections.abc.Coroutine")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.AsyncGenerator(*AsyncIterator[YieldType], Generic[YieldType, SendType]*)**
  [`collections.abc.AsyncGenerator`](collections.abc.md#collections.abc.AsyncGenerator "collections.abc.AsyncGenerator")의 폐지된 에일리어스.

  형 어노테이션에서 [`collections.abc.AsyncGenerator`](collections.abc.md#collections.abc.AsyncGenerator "collections.abc.AsyncGenerator")와 `typing.AsyncGenerator`를 사용하는 것에 대한 자세한 내용은 [제너레이터와 코루틴 어노테이트 하기](#annotating-generators-and-coroutines)를 참조하세요.

  버전 3.6.1에 추가.

  버전 3.9부터 폐지됨: [`collections.abc.AsyncGenerator`](collections.abc.md#collections.abc.AsyncGenerator "collections.abc.AsyncGenerator")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

  버전 3.13에서 변경: `SendType` 매개 변수에 이제 기본값이 있습니다.

**class typing.AsyncIterable(*Generic[T_co]*)**
  [`collections.abc.AsyncIterable`](collections.abc.md#collections.abc.AsyncIterable "collections.abc.AsyncIterable")의 폐지된 에일리어스.

  버전 3.5.2에 추가.

  버전 3.9부터 폐지됨: [`collections.abc.AsyncIterable`](collections.abc.md#collections.abc.AsyncIterable "collections.abc.AsyncIterable")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.AsyncIterator(*AsyncIterable[T_co]*)**
  [`collections.abc.AsyncIterator`](collections.abc.md#collections.abc.AsyncIterator "collections.abc.AsyncIterator")의 폐지된 에일리어스.

  버전 3.5.2에 추가.

  버전 3.9부터 폐지됨: [`collections.abc.AsyncIterator`](collections.abc.md#collections.abc.AsyncIterator "collections.abc.AsyncIterator")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Awaitable(*Generic[T_co]*)**
  [`collections.abc.Awaitable`](collections.abc.md#collections.abc.Awaitable "collections.abc.Awaitable")의 폐지된 에일리어스.

  버전 3.5.2에 추가.

  버전 3.9부터 폐지됨: [`collections.abc.Awaitable`](collections.abc.md#collections.abc.Awaitable "collections.abc.Awaitable")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

#### [`collections.abc`](collections.abc.md#module-collections.abc "collections.abc: Abstract base classes for containers")의 다른 ABC에 대한 에일리어스

**class typing.Iterable(*Generic[T_co]*)**
  [`collections.abc.Iterable`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Iterable`](collections.abc.md#collections.abc.Iterable "collections.abc.Iterable")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Iterator(*Iterable[T_co]*)**
  [`collections.abc.Iterator`](collections.abc.md#collections.abc.Iterator "collections.abc.Iterator")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Iterator`](collections.abc.md#collections.abc.Iterator "collections.abc.Iterator")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**typing.Callable**
  [`collections.abc.Callable`](collections.abc.md#collections.abc.Callable "collections.abc.Callable")의 폐지된 에일리어스.

  형 어노테이션에서 [`collections.abc.Callable`](collections.abc.md#collections.abc.Callable "collections.abc.Callable")과 `typing.Callable`을 사용하는 방법에 대한 자세한 내용은 [콜러블 객체 어노테이트 하기](#annotating-callables)를 참조하세요.

  버전 3.9부터 폐지됨: [`collections.abc.Callable`](collections.abc.md#collections.abc.Callable "collections.abc.Callable")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

  버전 3.10에서 변경: `Callable`은 이제 [`ParamSpec`](#typing.ParamSpec "typing.ParamSpec")과 [`Concatenate`](#typing.Concatenate "typing.Concatenate")를 지원합니다. 자세한 내용은 [**PEP 612**](https://peps.python.org/pep-0612/)를 참조하세요.

**class typing.Generator(*Iterator[YieldType], Generic[YieldType, SendType, ReturnType]*)**
  [`collections.abc.Generator`](collections.abc.md#collections.abc.Generator "collections.abc.Generator")의 폐지된 에일리어스.

  형 어노테이션에서 [`collections.abc.Generator`](collections.abc.md#collections.abc.Generator "collections.abc.Generator")와 `typing.Generator`를 사용하는 것에 대한 자세한 내용은 [제너레이터와 코루틴 어노테이트 하기](#annotating-generators-and-coroutines)를 참조하세요.

  버전 3.9부터 폐지됨: [`collections.abc.Generator`](collections.abc.md#collections.abc.Generator "collections.abc.Generator")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

  버전 3.13에서 변경: send와 return 형에 대한 기본값이 추가되었습니다.

**class typing.Hashable**
  [`collections.abc.Hashable`](collections.abc.md#collections.abc.Hashable "collections.abc.Hashable")의 폐지된 에일리어스.

  버전 3.12부터 폐지됨: 대신 [`collections.abc.Hashable`](collections.abc.md#collections.abc.Hashable "collections.abc.Hashable")을 직접 사용하세요.

**class typing.Reversible(*Iterable[T_co]*)**
  [`collections.abc.Reversible`](collections.abc.md#collections.abc.Reversible "collections.abc.Reversible")의 폐지된 에일리어스.

  버전 3.9부터 폐지됨: [`collections.abc.Reversible`](collections.abc.md#collections.abc.Reversible "collections.abc.Reversible")은 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

**class typing.Sized**
  [`collections.abc.Sized`](collections.abc.md#collections.abc.Sized "collections.abc.Sized")의 폐지된 에일리어스.

  버전 3.12부터 폐지됨: 대신 [`collections.abc.Sized`](collections.abc.md#collections.abc.Sized "collections.abc.Sized")를 직접 사용하세요.

#### [`contextlib`](contextlib.md#module-contextlib "contextlib: Utilities for with-statement contexts.") ABC에 대한 에일리어스

**class typing.ContextManager(*Generic[T_co, ExitT_co]*)**
  [`contextlib.AbstractContextManager`](contextlib.md#contextlib.AbstractContextManager "contextlib.AbstractContextManager")의 폐지된 에일리어스.

  첫 번째 형 매개 변수 `T_co`는 [`__enter__()`](../reference/datamodel.md#object.__enter__ "object.__enter__") 메서드가 반환하는 형을 나타냅니다. 기본값이 `bool | None`인 선택적 두 번째 형 매개 변수 `ExitT_co`는 [`__exit__()`](../reference/datamodel.md#object.__exit__ "object.__exit__") 메서드가 반환하는 형을 나타냅니다.

  버전 3.5.4에 추가.

  버전 3.9부터 폐지됨: [`contextlib.AbstractContextManager`](contextlib.md#contextlib.AbstractContextManager "contextlib.AbstractContextManager")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

  버전 3.13에서 변경: 선택적 두 번째 형 매개 변수 `ExitT_co`를 추가했습니다.

**class typing.AsyncContextManager(*Generic[T_co, AExitT_co]*)**
  [`contextlib.AbstractAsyncContextManager`](contextlib.md#contextlib.AbstractAsyncContextManager "contextlib.AbstractAsyncContextManager")의 폐지된 에일리어스.

  첫 번째 형 매개 변수 `T_co`는 [`__aenter__()`](../reference/datamodel.md#object.__aenter__ "object.__aenter__") 메서드가 반환하는 형을 나타냅니다. 기본값이 `bool | None`인 선택적 두 번째 형 매개 변수 `AExitT_co`는 [`__aexit__()`](../reference/datamodel.md#object.__aexit__ "object.__aexit__") 메서드가 반환하는 형을 나타냅니다.

  버전 3.6.2에 추가.

  버전 3.9부터 폐지됨: [`contextlib.AbstractAsyncContextManager`](contextlib.md#contextlib.AbstractAsyncContextManager "contextlib.AbstractAsyncContextManager")는 이제 서브스크립팅(`[]`)을 지원합니다. [**PEP 585**](https://peps.python.org/pep-0585/)와 [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)를 참조하세요.

  버전 3.13에서 변경: 선택적 두 번째 형 매개 변수 `AExitT_co`를 추가했습니다.

## 주요 기능의 폐지 일정

`typing`의 특정 기능은 폐지되었으며 향후 버전의 파이썬에서 제거될 수 있습니다. 다음 표는 편의를 위해 주요 폐지 사항을 요약한 것입니다. 이는 변경될 수 있으며, 모든 폐지 사항이 나열된 것은 아닙니다.

| 기능 | 폐지된 버전 | 예상 제거 시점 | PEP/이슈 |
| --- | --- | --- | --- |
| 표준 컬렉션의 `typing` 버전 | 3.9 | 결정되지 않음 (자세한 정보는 [폐지된 에일리어스](#deprecated-aliases)를 참조하세요) | [**PEP 585**](https://peps.python.org/pep-0585/) |
| [`typing.ByteString`](#typing.ByteString "typing.ByteString") | 3.9 | 3.17 | [gh-91896](https://github.com/python/cpython/issues/91896) |
| [`typing.Text`](#typing.Text "typing.Text") | 3.11 | 결정되지 않음 | [gh-92332](https://github.com/python/cpython/issues/92332) |
| [`typing.Hashable`](#typing.Hashable "typing.Hashable")과 [`typing.Sized`](#typing.Sized "typing.Sized") | 3.12 | 결정되지 않음 | [gh-94309](https://github.com/python/cpython/issues/94309) |
| [`typing.TypeAlias`](#typing.TypeAlias "typing.TypeAlias") | 3.12 | 결정되지 않음 | [**PEP 695**](https://peps.python.org/pep-0695/) |
| [`typing.AnyStr`](#typing.AnyStr "typing.AnyStr") | 3.13 | 3.18 | [gh-105578](https://github.com/python/cpython/issues/105578) |
