<!-- 원문: https://mypy.readthedocs.io/en/stable/literal_types.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 리터럴 타입과 열거형

## 리터럴 타입

리터럴 타입을 사용하면 표현식이 특정 기본 값과 같다는 것을 나타낼 수 있습니다. 예를 들어 변수에 `Literal["foo"]` 타입을 어노테이션하면, mypy는 그 변수가 `str` 타입일 뿐 아니라 구체적으로 문자열 `"foo"`와 같다는 것을 이해합니다.

이 기능은 주로 호출자가 제공하는 정확한 값에 따라 다르게 동작하는 함수에 어노테이션을 추가할 때 유용합니다. 예를 들어 첫 번째 인자가 `True`이면 `bytes`를, `False`이면 `str`을 반환하는 `fetch_data(...)` 함수가 있다고 합시다. `Literal[...]`과 오버로드를 사용하여 이 함수의 정밀한 타입 시그니처를 만들 수 있습니다.

```python
from typing import overload, Union, Literal

# The first two overloads use Literal[...] so we can
# have precise return types:

@overload
def fetch_data(raw: Literal[True]) -> bytes: ...
@overload
def fetch_data(raw: Literal[False]) -> str: ...

# The last overload is a fallback in case the caller
# provides a regular bool:

@overload
def fetch_data(raw: bool) -> Union[bytes, str]: ...

def fetch_data(raw: bool) -> Union[bytes, str]:
    # Implementation is omitted
    ...

reveal_type(fetch_data(True))        # Revealed type is "bytes"
reveal_type(fetch_data(False))       # Revealed type is "str"

# Variables declared without annotations will continue to have an
# inferred type of 'bool'.

variable = True
reveal_type(fetch_data(variable))    # Revealed type is "Union[bytes, str]"
```

참고

이 페이지의 예제는 `typing` 모듈에서 `Literal`과 `Final`, `TypedDict`를 임포트합니다. 이 타입들은 Python 3.8에서 `typing`에 추가되었지만, `typing_extensions` 패키지를 통해 Python 3.4 - 3.7에서도 사용할 수 있습니다.

### Literal 매개변수화하기

리터럴 타입에는 하나 이상의 리터럴 bool, int, str, bytes, 열거형 값을 넣을 수 있습니다. 그러나 임의의 표현식은 넣을 수 **없습니다**. `Literal[my_string.trim()]`, `Literal[x > 3]`, `Literal[3j + 4]` 같은 타입은 모두 허용되지 않습니다.

둘 이상의 값을 담은 리터럴은 그 값들의 유니언과 동등합니다. 따라서 `Literal[-3, b"foo", MyEnum.A]`는 `Union[Literal[-3], Literal[b"foo"], Literal[MyEnum.A]]`와 동등합니다. 덕분에 리터럴이 들어가는 더 복잡한 타입을 조금 더 편리하게 작성할 수 있습니다.

리터럴 타입에는 `None`도 넣을 수 있습니다. Mypy는 `Literal[None]`을 그냥 `None`과 동등하게 취급합니다. 따라서 `Literal[4, None]`, `Literal[4] | None`, `Optional[Literal[4]]`는 모두 동등합니다.

리터럴에는 다른 리터럴 타입의 별칭도 넣을 수 있습니다. 예를 들어 다음 프로그램은 허용됩니다.

```python
PrimaryColors = Literal["red", "blue", "yellow"]
SecondaryColors = Literal["purple", "green", "orange"]
AllowedColors = Literal[PrimaryColors, SecondaryColors]

def paint(color: AllowedColors) -> None: ...

paint("red")        # Type checks!
paint("turquoise")  # Does not type check
```

리터럴에는 그 밖의 어떤 종류의 타입이나 표현식도 넣을 수 없습니다. 즉, `Literal[my_instance]`, `Literal[Any]`, `Literal[3.14]`, `Literal[{"foo": 2, "bar": 5}]`는 모두 허용되지 않습니다.

### 리터럴 변수 선언하기

변수가 리터럴 타입이라고 선언하려면 명시적으로 어노테이션을 추가해야 합니다.

```python
a: Literal[19] = 19
reveal_type(a)          # Revealed type is "Literal[19]"
```

이전 버전과의 호환성을 유지하기 위해, 이 어노테이션이 없는 변수는 리터럴로 간주하지 **않습니다**.

```python
b = 19
reveal_type(b)          # Revealed type is "int"
```

타입 힌트에 변수의 값을 반복해서 쓰는 것이 번거롭다면, 대신 변수를 `Final`로 바꿀 수 있습니다([final 이름, 메서드, 클래스](final_attrs.md#final-attrs) 참고).

```python
from typing import Final, Literal

def expects_literal(x: Literal[19]) -> None: pass

c: Final = 19

reveal_type(c)          # Revealed type is "Literal[19]?"
expects_literal(c)      # ...and this type checks!
```

`Final`에 명시적인 타입을 제공하지 않으면 `c`의 타입은 *문맥에 민감*해집니다. mypy는 기본적으로 `c`가 사용될 때마다 타입 검사를 수행하기 전에 원래 할당된 값을 “대입”해 봅니다. 그래서 `c`의 드러난 타입이 `Literal[19]?`입니다. 끝의 물음표는 이런 문맥 민감성을 나타냅니다.

예를 들어 mypy는 위 프로그램을 거의 다음과 같이 작성된 것처럼 타입 검사합니다.

```python
from typing import Final, Literal

def expects_literal(x: Literal[19]) -> None: pass

reveal_type(19)
expects_literal(19)
```

즉, 변수를 `Final`로 바꾸는 것은 명시적인 `Literal[...]` 어노테이션을 추가하는 것과 완전히 같지는 않지만, 실제로는 같은 효과를 내는 경우가 많습니다.

문맥에 민감한 타입과 진짜 리터럴 타입의 동작이 다른 주된 경우는, `Literal[...]`을 명시적으로 기대하지 않는 곳에서 이 타입들을 사용할 때입니다. 예를 들어 이 타입들을 리스트에 추가하려고 할 때 어떤 일이 생기는지 비교해 보세요.

```python
from typing import Final, Literal

a: Final = 19
b: Literal[19] = 19

# Mypy will choose to infer list[int] here.
list_of_ints = []
list_of_ints.append(a)
reveal_type(list_of_ints)  # Revealed type is "list[int]"

# But if the variable you're appending is an explicit Literal, mypy
# will infer list[Literal[19]].
list_of_lits = []
list_of_lits.append(b)
reveal_type(list_of_lits)  # Revealed type is "list[Literal[19]]"
```

### 지능형 인덱싱

리터럴 타입을 사용하면 튜플, NamedTuple, TypedDict 같은 구조화된 이종 타입을 더 정밀하게 인덱싱할 수 있습니다. 이 기능을 *지능형 인덱싱(intelligent indexing)*이라고 합니다.

예를 들어 어떤 int로 튜플을 인덱싱하면 추론되는 타입은 보통 튜플 항목 타입의 유니언입니다. 그러나 특정 인덱스에 해당하는 타입만 원한다면 다음과 같이 리터럴 타입을 사용할 수 있습니다.

```python
from typing import TypedDict

tup = ("foo", 3.4)

# Indexing with an int literal gives us the exact type for that index
reveal_type(tup[0])  # Revealed type is "str"

# But what if we want the index to be a variable? Normally mypy won't
# know exactly what the index is and so will return a less precise type:
int_index = 0
reveal_type(tup[int_index])  # Revealed type is "Union[str, float]"

# But if we use either Literal types or a Final int, we can gain back
# the precision we originally had:
lit_index: Literal[0] = 0
fin_index: Final = 0
reveal_type(tup[lit_index])  # Revealed type is "str"
reveal_type(tup[fin_index])  # Revealed type is "str"

# We can do the same thing with with TypedDict and str keys:
class MyDict(TypedDict):
    name: str
    main_id: int
    backup_id: int

d: MyDict = {"name": "Saanvi", "main_id": 111, "backup_id": 222}
name_key: Final = "name"
reveal_type(d[name_key])  # Revealed type is "str"

# You can also index using unions of literals
id_key: Literal["main_id", "backup_id"]
reveal_type(d[id_key])    # Revealed type is "int"
```

### 태그된 유니언

타입의 유니언이 있을 때는 보통 `isinstance` 검사로 유니언의 각 타입을 구별할 수 있습니다. 예를 들어 `Union[int, str]` 타입의 변수 `x`가 있다면, `if isinstance(x, int): ...`를 사용하여 `x`가 int일 때만 실행되는 코드를 작성할 수 있습니다.

그러나 이렇게 하는 것이 항상 가능하거나 편리한 것은 아닙니다. 예를 들어 런타임에 변수는 단순한 dict일 뿐이므로, `isinstance`로 서로 다른 두 TypedDict를 구별할 수는 없습니다.

대신 TypedDict마다 서로 다른 리터럴 타입으로 *레이블*이나 *태그*를 붙일 수 있습니다. 그러면 레이블을 검사하여 각 TypedDict의 종류를 구별할 수 있습니다.

```python
from typing import Literal, TypedDict, Union

class NewJobEvent(TypedDict):
    tag: Literal["new-job"]
    job_name: str
    config_file_path: str

class CancelJobEvent(TypedDict):
    tag: Literal["cancel-job"]
    job_id: int

Event = Union[NewJobEvent, CancelJobEvent]

def process_event(event: Event) -> None:
    # Since we made sure both TypedDicts have a key named 'tag', it's
    # safe to do 'event["tag"]'. This expression normally has the type
    # Literal["new-job", "cancel-job"], but the check below will narrow
    # the type to either Literal["new-job"] or Literal["cancel-job"].
    #
    # This in turns narrows the type of 'event' to either NewJobEvent
    # or CancelJobEvent.
    if event["tag"] == "new-job":
        print(event["job_name"])
    else:
        print(event["job_id"])
```

이 기능은 주로 TypedDict를 다룰 때 유용하지만, 일반 객체나 튜플, 네임드 튜플에도 같은 기법을 사용할 수 있습니다.

마찬가지로 태그가 꼭 str 리터럴일 필요는 없습니다. 보통 `if` 문 등에서 좁힐 수 있는 타입이면 무엇이든 됩니다. 예를 들어 int나 Enum 리터럴, 심지어 `isinstance()`로 좁히는 일반 클래스도 태그로 사용할 수 있습니다(Python 3.12 구문).

```python
class Wrapper[T]:
    def __init__(self, inner: T) -> None:
        self.inner = inner

def process(w: Wrapper[int] | Wrapper[str]) -> None:
    # Doing `if isinstance(w, Wrapper[int])` does not work: isinstance requires
    # that the second argument always be an *erased* type, with no generics.
    # This is because generics are a typing-only concept and do not exist at
    # runtime in a way `isinstance` can always check.
    #
    # However, we can side-step this by checking the type of `w.inner` to
    # narrow `w` itself:
    if isinstance(w.inner, int):
        reveal_type(w)  # Revealed type is "Wrapper[int]"
    else:
        reveal_type(w)  # Revealed type is "Wrapper[str]"
```

이 기능은 다른 프로그래밍 언어에서 “합 타입(sum type)”이나 “판별 유니언 타입(discriminated union type)”이라고 부르기도 합니다.

### 완전성 검사

어떤 코드가 가능한 모든 `Literal`이나 `Enum`의 경우를 다루는지 검사하고 싶을 수 있습니다. 예는 다음과 같습니다.

```python
from typing import Literal

PossibleValues = Literal['one', 'two']

def validate(x: PossibleValues) -> bool:
    if x == 'one':
        return True
    elif x == 'two':
        return False
    raise ValueError(f'Invalid value: {x}')

assert validate('one') is True
assert validate('two') is False
```

위 코드에서는 실수하기 쉽습니다. `PossibleValues`에 새 리터럴 값을 추가하고 `validate` 함수에서 처리하는 것을 잊을 수 있습니다.

```python
PossibleValues = Literal['one', 'two', 'three']
```

Mypy는 `'three'`가 다루어지지 않았다는 것을 잡아내지 못합니다. mypy가 완전성 검사(exhaustiveness check)를 수행하게 하려면 `assert_never()` 검사를 사용하도록 코드를 수정해야 합니다.

```python
from typing import Literal, NoReturn
from typing_extensions import assert_never

PossibleValues = Literal['one', 'two']

def validate(x: PossibleValues) -> bool:
    if x == 'one':
        return True
    elif x == 'two':
        return False
    assert_never(x)
```

이제 `PossibleValues`에 새 값을 추가하고 `validate`를 수정하지 않으면 mypy가 오류를 찾아냅니다.

```python
PossibleValues = Literal['one', 'two', 'three']

def validate(x: PossibleValues) -> bool:
    if x == 'one':
        return True
    elif x == 'two':
        return False
    # Error: Argument 1 to "assert_never" has incompatible type "Literal['three']";
    # expected "NoReturn"
    assert_never(x)
```

예상하지 못한 값에 대한 런타임 검사가 필요하지 않다면 위 예제에서 `assert_never` 호출을 빼도 됩니다. 그래도 mypy는 `validate` 함수가 값을 반환하지 않고 끝난다는 오류를 냅니다.

```python
PossibleValues = Literal['one', 'two', 'three']

# Error: Missing return statement
def validate(x: PossibleValues) -> bool:
    if x == 'one':
        return True
    elif x == 'two':
        return False
```

match 문에서도 완전성 검사를 지원합니다(Python 3.10 이상).

```python
def validate(x: PossibleValues) -> bool:
    match x:
        case 'one':
            return True
        case 'two':
            return False
    assert_never(x)
```

### 제한 사항

Mypy는 `Literal[..]` 타입의 변수를 사용하는 표현식을 깊은 수준까지 이해하지는 않습니다. 예를 들어 `Literal[3]` 타입의 변수 `a`와 `Literal[5]` 타입의 변수 `b`가 있다면, mypy는 `a + b`의 타입을 `Literal[8]`이 **아니라** `int`로 추론합니다.

기본 규칙은 리터럴 타입을 매개변수가 가진 타입의 일반적인 서브타입으로 취급한다는 것입니다. 예를 들어 `Literal[3]`은 `int`의 서브타입으로 취급되므로 `int`의 모든 메서드를 그대로 상속합니다. 즉, `Literal[3].__add__`는 `int.__add__`와 같은 인자를 받고 반환 타입도 같습니다.

## 열거형

Mypy는 [`enum.Enum`](../python/library/enum.md#enum.Enum "(in Python v3.15)")과 그 서브클래스인 [`enum.IntEnum`](../python/library/enum.md#enum.IntEnum "(in Python v3.15)"), [`enum.Flag`](../python/library/enum.md#enum.Flag "(in Python v3.15)"), [`enum.IntFlag`](../python/library/enum.md#enum.IntFlag "(in Python v3.15)"), [`enum.StrEnum`](../python/library/enum.md#enum.StrEnum "(in Python v3.15)")을 특별히 지원합니다.

```python
from enum import Enum

class Direction(Enum):
    up = 'up'
    down = 'down'

reveal_type(Direction.up)  # Revealed type is "Literal[Direction.up]?"
reveal_type(Direction.down)  # Revealed type is "Literal[Direction.down]?"
```

예상할 수 있듯이 열거형으로 타입을 어노테이션할 수 있습니다.

```python
class Movement:
    def __init__(self, direction: Direction, speed: float) -> None:
        self.direction = direction
        self.speed = speed

Movement(Direction.up, 5.0)  # ok
Movement('up', 5.0)  # E: Argument 1 to "Movement" has incompatible type "str"; expected "Direction"
```

### 완전성 검사

`Literal` 타입과 마찬가지로 `Enum`은 완전성 검사를 지원합니다. 정의부터 시작하겠습니다.

```python
from enum import Enum
from typing import NoReturn
from typing_extensions import assert_never

class Direction(Enum):
    up = 'up'
    down = 'down'
```

이제 완전성 검사를 사용해 보겠습니다.

```python
def choose_direction(direction: Direction) -> None:
    if direction is Direction.up:
        reveal_type(direction)  # N: Revealed type is "Literal[Direction.up]"
        print('Going up!')
        return
    elif direction is Direction.down:
        print('Down')
        return
    # This line is never reached
    assert_never(direction)
```

경우 중 하나를 처리하는 것을 잊으면 mypy가 오류를 냅니다.

```python
def choose_direction(direction: Direction) -> None:
    if direction == Direction.up:
        print('Going up!')
        return
    assert_never(direction)  # E: Argument 1 to "assert_never" has incompatible type "Direction"; expected "NoReturn"
```

match 문에서도 완전성 검사를 지원합니다(Python 3.10 이상). 특히 match 문의 경우 [`--enable-error-code exhaustive-match`](command_line.md#cmdoption-mypy-enable-error-code)를 사용하면 `assert_never`를 사용하지 않고도 완전하지 않은 매치를 잡아낼 수 있습니다.

### 추가 Enum 검사

Mypy는 또한 Python 런타임과 같은 방식으로 `Enum`의 특별한 기능을 지원하려고 합니다.

- 값이 있는 모든 `Enum` 클래스는 암시적으로 [final](final_attrs.md#final-attrs)입니다. CPython에서는 다음과 같은 일이 일어납니다.

  ```python
  >>> class AllDirection(Direction):
  ...     left = 'left'
  ...     right = 'right'
  Traceback (most recent call last):
    ...
  TypeError: AllDirection: cannot extend enumeration 'Direction'
  ```

  Mypy도 이 오류를 잡아냅니다.

  ```python
  class AllDirection(Direction):  # E: Cannot inherit from final class "Direction"
      left = 'left'
      right = 'right'
  ```
- 모든 `Enum` 필드도 암시적으로 `final`입니다.

  ```python
  Direction.up = '^'  # E: Cannot assign to final attribute "up"
  ```
- 모든 필드 이름이 고유한지 검사합니다.

  ```python
  class Some(Enum):
     x = 1
     x = 2  # E: Attempted to reuse member name "x" in Enum definition "Some"
  ```
- 기반 클래스에 충돌이 없고 믹스인 타입이 올바릅니다.

  ```python
  class WrongEnum(str, int, enum.Enum):
      # E: Only a single data type mixin is allowed for Enum subtypes, found extra "int"
      ...

  class MixinAfterEnum(enum.Enum, Mixin): # E: No base classes are allowed after "enum.Enum"
      ...
  ```
