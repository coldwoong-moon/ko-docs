<!-- 원문: https://mypy.readthedocs.io/en/stable/kinds_of_types.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 타입의 종류

지금까지는 주로 내장 타입으로만 한정했습니다. 이 절에서는 몇 가지 추가적인 종류의 타입을 소개합니다. 간단하지 않은 프로그램을 타입 검사하려면 이 중 적어도 일부가 필요할 것입니다.

## 클래스 타입

모든 클래스는 유효한 타입이기도 합니다. 서브클래스의 인스턴스는 모든 슈퍼클래스와도 호환됩니다. 따라서 모든 값은 [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입과 호환됩니다(그리고 아래에서 설명하는 `Any` 타입과도 호환됩니다). Mypy는 클래스의 본문을 분석하여 인스턴스에서 어떤 메서드와 어트리뷰트를 사용할 수 있는지 결정합니다. 다음 예제는 서브클래싱을 사용합니다.

```python
class A:
    def f(self) -> int:  # Type of self inferred (A)
        return 2

class B(A):
    def f(self) -> int:
         return 3
    def g(self) -> int:
        return 4

def foo(a: A) -> None:
    print(a.f())  # 3
    a.g()         # Error: "A" has no attribute "g"

foo(B())  # OK (B is a subclass of A)
```

## Any 타입

`Any` 타입의 값은 동적 타입입니다. Mypy는 그런 값이 런타임에 가질 수 있는 타입에 대해 아무것도 모릅니다. 값에 대한 모든 연산이 허용되며, 연산은 런타임에만 검사됩니다. 어떤 이유로 더 정밀한 타입을 사용할 수 없을 때 `Any`를 “탈출구”로 사용할 수 있습니다.

이를 모든 값의 집합을 나타내는 [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입과 혼동해서는 안 됩니다. `object`와 달리 `Any`는 타입 안전성을 해칩니다. 자세한 내용은 [Any와 object 비교](dynamic_typing.md#any-vs-object)를 참고하세요.

`Any`는 다른 모든 타입과 호환되며, 그 반대도 마찬가지입니다. `Any` 타입의 값을 더 정밀한 타입의 변수에 자유롭게 할당할 수 있습니다.

```python
a: Any = None
s: str = ''
a = 2     # OK (assign "int" to "Any")
s = a     # OK (assign "Any" to "str")
```

선언된(그리고 추론된) 타입은 런타임에 무시됩니다(즉, *지워집니다*). 기본적으로 주석처럼 취급되므로, `s`의 선언된 타입이 실제로는 `str`인데도 프로그램을 실행할 때 `s`가 `int` 값을 받는 위 코드는 런타임 오류를 일으키지 않습니다! `Any` 타입은 mypy에 거짓말을 할 수 있게 하고 이 때문에 버그가 쉽게 숨을 수 있으므로 주의해야 합니다.

함수의 반환 값이나 인자 타입을 정의하지 않으면 기본적으로 `Any`가 됩니다.

```python
def show_heading(s) -> None:
    print('=== ' + s + ' ===')  # No static type checking, as s has type Any

show_heading(1)  # OK (runtime error only; mypy won't generate an error)
```

정적 타입 함수가 값을 반환하지 않더라도 명시적으로 `None` 반환 타입을 지정하는 것이 좋습니다. 그래야 mypy가 타입 오류를 더 잡아낼 수 있습니다.

```python
def wait(t: float):  # Implicit Any return value
    print('Waiting...')
    time.sleep(t)

if wait(2) > 1:   # Mypy doesn't catch this error!
    ...
```

명시적인 `None` 반환 타입을 사용했다면 mypy가 오류를 잡아냈을 것입니다.

```python
def wait(t: float) -> None:
    print('Waiting...')
    time.sleep(t)

if wait(2) > 1:   # Error: can't compare None and int
    ...
```

`Any` 타입은 [동적 타입 코드](dynamic_typing.md#dynamic-typing) 절에서 더 자세히 설명합니다.

참고

시그니처에 타입이 전혀 없는 함수는 동적 타입입니다. 동적 타입 함수의 본문은 정적으로 검사되지 않으며, 지역 변수는 암시적으로 `Any` 타입을 가집니다. mypy는 동적 타입 함수에 대해 불평하지 않으므로, 레거시 Python 코드를 mypy로 옮기기가 더 쉬워집니다.

## 튜플 타입

`tuple[T1, ..., Tn]` 타입은 항목 타입이 `T1`, …, `Tn`인 튜플을 나타냅니다.

```python
# Use `typing.Tuple` in Python 3.8 and earlier
def f(t: tuple[int, str]) -> None:
    t = 1, 'foo'    # OK
    t = 'foo', 1    # Type check error
```

이런 종류의 튜플 타입에는 항목이 정확히 정해진 개수만큼 있습니다(위 예제에서는 2개). 튜플은 길이가 가변적인 불변 시퀀스로도 사용할 수 있습니다. 이 목적에는 `tuple[T, ...]` 타입을 사용할 수 있습니다(`...`는 리터럴이며 구문의 일부입니다). 예는 다음과 같습니다.

```python
def print_squared(t: tuple[int, ...]) -> None:
    for n in t:
        print(n, n ** 2)

print_squared(())           # OK
print_squared((1, 3, 5))    # OK
print_squared([1, 2])       # Error: only a tuple is valid
```

참고

보통은 `tuple[T, ...]` 대신 `Sequence[T]`를 사용하는 편이 더 좋습니다. [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(in Python v3.15)")는 리스트나 튜플이 아닌 다른 시퀀스와도 호환되기 때문입니다.

참고

`tuple[...]`은 Python 3.6 이상에서, 그리고 스텁 파일에서는 항상 기반 클래스로 유효합니다. 이전 Python 버전에서는 네임드 튜플을 기반 클래스로 사용하여 이 제한을 우회할 수 있는 경우가 있습니다([네임드 튜플](#named-tuples) 절 참고).

## 콜러블 타입(과 람다)

정적 타입 코드에서 함수 객체와 바인딩된 메서드를 주고받을 수 있습니다. 인자 `A1`, …, `An`을 받고 `Rt`를 반환하는 함수의 타입은 `Callable[[A1, ..., An], Rt]`입니다. 예는 다음과 같습니다.

```python
from collections.abc import Callable

def twice(i: int, next: Callable[[int], int]) -> int:
    return next(next(i))

def add(i: int) -> int:
    return i + 1

print(twice(3, add))   # 5
```

참고

Python 3.8 이하를 사용한다면 [`Callable[...]`](../python/library/typing.md#typing.Callable "(in Python v3.15)")을 `collections.abc` 대신 `typing`에서 임포트하세요.

콜러블 타입에는 위치 인자만, 그것도 기본값이 없는 것만 사용할 수 있습니다. 콜러블 타입을 사용하는 대다수의 경우에는 이것으로 충분하지만, 때로는 그렇지 않습니다. Mypy는 덜 일반적인 경우에 사용할 수 있는 특별한 형식 `Callable[..., T]`(리터럴 `...` 사용)를 인식합니다. 이 형식은 인자의 개수, 타입, 종류와 관계없이 `T`와 호환되는 타입을 반환하는 임의의 콜러블 객체와 호환됩니다. Mypy는 이런 콜러블 값을 아무 검사 없이 임의의 인자로 호출할 수 있게 합니다. 이런 점에서 `(*args: Any, **kwargs: Any)` 함수 시그니처와 비슷하게 취급됩니다. 예는 다음과 같습니다.

```python
from collections.abc import Callable

def arbitrary_call(f: Callable[..., int]) -> int:
    return f('x') + f(y=2)  # OK

arbitrary_call(ord)   # No static error, but fails at runtime
arbitrary_call(open)  # Error: does not return an int
arbitrary_call(1)     # Error: 'int' is not callable
```

더 정밀하거나 복잡한 콜백 타입이 필요한 상황에서는 유연한 [콜백 프로토콜](protocols.md#callback-protocols)을 사용할 수 있습니다. 람다도 지원합니다. 람다의 인자 타입과 반환 값 타입은 명시적으로 지정할 수 없으며, 항상 양방향 타입 추론을 사용하여 문맥에서 추론합니다.

```python
l = map(lambda x: x + 1, [1, 2, 3])   # Infer x as int and l as list[int]
```

인자 타입이나 반환 값 타입을 명시적으로 지정하려면 일반 함수 정의(필요하면 중첩된 함수 정의)를 사용하세요.

콜러블은 타입 객체에도 사용할 수 있으며, 타입 객체의 `__init__` 또는 `__new__` 시그니처와 일치하는지 비교합니다.

```python
from collections.abc import Callable

class C:
    def __init__(self, app: str) -> None:
        pass

CallableType = Callable[[str], C]

def class_or_callable(arg: CallableType) -> None:
    inst = arg("my_app")
    reveal_type(inst)  # Revealed type is "C"
```

`arg`가 `C`의 인스턴스를 반환하는 `Callable`이거나 `C` 타입 자체이기를 원할 때 유용합니다. 이는 [콜백 프로토콜](protocols.md#callback-protocols)에서도 작동합니다.

## 유니언 타입

Python 함수는 둘 이상의 서로 다른 타입의 값을 받는 경우가 많습니다. 이를 나타내기 위해 [오버로딩](more_types.md#function-overloading)을 사용할 수 있지만, 유니언 타입이 더 편리한 경우가 많습니다.

유니언 타입을 만들려면 `T1 | ... | Tn`을 사용합니다. 예를 들어 인자의 타입이 `int | str`이면 정수와 문자열이 모두 유효한 인자 값입니다.

[`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)") 검사를 사용하여 유니언 타입을 더 구체적인 타입으로 좁힐 수 있습니다.

```python
def f(x: int | str) -> None:
    x + 1     # Error: str + int is not valid
    if isinstance(x, int):
        # Here type of x is int.
        x + 1      # OK
    else:
        # Here type of x is str.
        x + 'a'    # OK

f(1)    # OK
f('x')  # OK
f(1.1)  # Error
```

참고

유니언 타입에 대한 연산은 유니언의 *모든* 항목에 유효할 때만 유효합니다. 그래서 먼저 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)") 검사로 유니언 타입을 유니언이 아닌 타입으로 좁혀야 하는 경우가 많습니다. 이는 또한 함수 반환 타입으로 유니언 타입을 피하는 것이 권장된다는 뜻이기도 합니다. 호출자가 값으로 의미 있는 일을 하기 전에 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")를 사용해야 할 수 있기 때문입니다.

Python 3.9 이하는 이 구문을 부분적으로만 지원합니다. 대신 레거시 `Union[T1, ..., Tn]` 타입 생성자를 사용할 수 있습니다. 예는 다음과 같습니다.

```python
from typing import Union

def f(x: Union[int, str]) -> None:
    ...
```

`from __future__ import annotations`를 사용하면 런타임이 새 구문을 지원하지 않는 Python 버전에서도 몇 가지 제한과 함께 새 구문을 사용할 수 있습니다([런타임의 어노테이션 문제](runtime_troubles.md#runtime-troubles) 참고).

```python
from __future__ import annotations

def f(x: int | str) -> None:   # OK on Python 3.7 and later
    ...
```

## 선택적 타입과 None 타입

`T | None`을 사용하면 `int | None`처럼 `None` 값을 허용하는 타입 변형을 정의할 수 있습니다. 이를 *선택적 타입(optional type)*이라고 합니다.

```python
def strlen(s: str) -> int | None:
    if not s:
        return None  # OK
    return len(s)

def strlen_invalid(s: str) -> int:
    if not s:
        return None  # Error: None not compatible with int
    return len(s)
```

`Optional[int]`처럼 [`Optional`](../python/library/typing.md#typing.Optional "(in Python v3.15)") 타입 수정자를 사용할 수도 있습니다(`Optional[X]`는 `Union[X, None]`의 줄임 표현입니다).

```python
from typing import Optional

def strlen(s: str) -> Optional[int]:
    ...
```

대부분의 연산은 보호되지 않은 `None` 값이나 *선택적* 값(선택적 타입의 값)에 허용되지 않습니다.

```python
def my_inc(x: int | None) -> int:
    return x + 1  # Error: Cannot add None and int
```

대신 명시적인 `None` 검사가 필요합니다. Mypy는 강력한 타입 추론을 갖추고 있어 일반적인 Python 관용구로 `None` 값을 막을 수 있습니다. 예를 들어 mypy는 `is None` 검사를 인식합니다.

```python
def my_inc(x: int | None) -> int:
    if x is None:
        return 0
    else:
        # The inferred type of x is just int here.
        return x + 1
```

if 조건에서 `None`인지 검사하므로, mypy는 else 블록에서 `x`의 타입을 `int`로 추론합니다.

`None` 값을 막는 검사로는 `if x is not None`, `if x`, `if not x`도 지원합니다. 또한 mypy는 논리 표현식 안의 `None` 검사도 이해합니다.

```python
def concat(x: str | None, y: str | None) -> str | None:
    if x is not None and y is not None:
        # Both x and y are not None here
        return x + y
    else:
        return None
```

때로는 어떤 값이 결코 `None`이 아니라는 것을 mypy가 알아채지 못합니다. 특히 클래스 인스턴스가 부분적으로만 정의된 상태로 존재할 수 있을 때 이런 일이 생깁니다. 객체를 생성하는 동안에는 어떤 어트리뷰트가 `None`으로 초기화되지만, 메서드는 그 어트리뷰트가 더 이상 `None`이 아니라고 가정하는 경우입니다. Mypy는 `None` 값일 가능성에 대해 불평합니다. 메서드에서 `assert x is not None`을 사용하여 이를 우회할 수 있습니다.

```python
class Resource:
    path: str | None = None

    def initialize(self, path: str) -> None:
        self.path = path

    def read(self) -> str:
        # We require that the object has been initialized.
        assert self.path is not None
        with open(self.path) as f:  # OK
           return f.read()

r = Resource()
r.initialize('/foo/bar')
r.read()
```

변수를 `None`으로 초기화할 때 `None`은 보통 비어 있는 자리 표시자 값이고 실제 값의 타입은 다릅니다. 그래서 위의 `Resource` 클래스와 같은 경우에는 어트리뷰트에 어노테이션을 달아야 합니다.

```python
class Resource:
    path: str | None = None
    ...
```

메서드 안에서 정의한 어트리뷰트에도 적용됩니다.

```python
class Counter:
    def __init__(self) -> None:
        self.count: int | None = None
```

어트리뷰트에 초깃값을 아예 사용하지 않는 편이 더 쉬운 경우가 많습니다. 그러면 선택적 타입을 사용할 필요가 없고 `assert ... is not None` 검사도 피할 수 있습니다. 클래스 본문에서 어트리뷰트에 어노테이션을 달면 초깃값이 필요하지 않습니다.

```python
class Container:
    items: list[str]  # No initial value
```

Mypy는 일반적으로 변수에 대한 첫 번째 할당을 사용하여 변수의 타입을 추론합니다. 그러나 같은 스코프에서 `None` 값과 `None`이 아닌 값을 모두 할당하면, mypy는 보통 어노테이션 없이도 올바르게 처리할 수 있습니다.

```python
def f(i: int) -> None:
    n = None  # Inferred type 'int | None' because of the assignment below
    if i > 0:
         n = i
    ...
```

때로는 “Cannot determine type of <something>” 오류가 나올 수 있습니다. 이 경우에는 명시적인 `... | None` 어노테이션을 추가해야 합니다.

참고

`None`은 `None`이라는 값 하나만 가진 타입입니다. `None`은 값을 반환하지 않는 함수, 즉 암시적으로 `None`을 반환하는 함수의 반환 타입으로도 사용됩니다.

참고

Python 인터프리터는 내부적으로 `None`의 타입에 `NoneType`이라는 이름을 사용하지만, 타입 어노테이션에서는 항상 `None`을 사용합니다. 후자가 더 짧고 읽기 좋습니다. (`NoneType`은 Python 3.10 이상에서 [`types.NoneType`](../python/library/types.md#types.NoneType "(in Python v3.15)")으로 사용할 수 있지만, 이전 Python 버전에서는 전혀 노출되지 않습니다.)

참고

`Optional[T]` 타입은 기본값이 있는 함수 매개변수를 의미하지 *않습니다*. 단지 `None`이 유효한 인자 값이라는 뜻입니다. `None`은 매개변수의 흔한 기본값이고, 기본값이 있는 매개변수를 *선택적(optional)* 매개변수(또는 인자)라고 부르기도 하므로 이를 자주 혼동합니다.

## 타입 별칭

어떤 상황에서는 타입 이름이 길어져 입력하기 번거로울 수 있습니다. 자주 사용한다면 특히 그렇습니다.

```python
def f() -> list[dict[tuple[int, str], set[int]]] | tuple[str, list[str]]:
    ...
```

이런 경우에는 타입을 변수에 할당하기만 하면 타입 별칭을 정의할 수 있습니다(이것은 *암시적 타입 별칭*입니다).

```python
AliasType = list[dict[tuple[int, str], set[int]]] | tuple[str, list[str]]

# Now we can use AliasType in place of the full name:

def f() -> AliasType:
    ...
```

참고

타입 별칭은 새로운 타입을 만들지 않습니다. 다른 타입의 줄임 표기일 뿐이며, [제네릭 별칭](generics.md#generic-type-aliases)을 제외하면 대상 타입과 동등합니다.

Python 3.12에서는 *명시적 타입 별칭*을 정의하는 `type` 문이 도입되었습니다. 명시적 타입 별칭은 모호하지 않으며, 의도를 분명히 하여 가독성을 높일 수도 있습니다.

```python
type AliasType = list[dict[tuple[int, str], set[int]]] | tuple[str, list[str]]

# Now we can use AliasType in place of the full name:

def f() -> AliasType:
    ...
```

할당이 정확히 언제 암시적 타입 별칭을 정의하는지는 혼란스러울 수 있습니다. 예를 들어 별칭에 전방 참조나 유효하지 않은 타입이 들어 있거나, 타입 별칭 선언에 대한 다른 제한을 위반하는 경우입니다. 어노테이션이 없는 변수와 타입 별칭의 구별은 암시적이므로, 모호하거나 잘못된 타입 별칭 선언은 기본적으로 타입 별칭이 아니라 일반 변수를 정의합니다.

`type` 문으로 정의한 별칭에는 암시적 타입 별칭과 구별되는 다음과 같은 속성이 있습니다.

- 정의는 지연 평가되므로, 문자열 리터럴로 이스케이프하지 않고도 전방 참조를 포함할 수 있습니다.
- 별칭은 타입 어노테이션, 타입 인자, 캐스트에 사용할 수 있지만 클래스 객체가 필요한 문맥에서는 사용할 수 없습니다. 예를 들어 기반 클래스로는 유효하지 않으며 인스턴스를 생성하는 데 사용할 수 없습니다.

명시적 타입 별칭을 정의하는 더 오래된 구문도 있습니다([**PEP 613**](https://peps.python.org/pep-0613/)).

```python
from typing import TypeAlias

AliasType: TypeAlias = list[dict[tuple[int, str], set[int]]] | tuple[str, list[str]]
```

## 네임드 튜플

Mypy는 네임드 튜플을 인식하며, 네임드 튜플을 정의하거나 사용하는 코드를 타입 검사할 수 있습니다. 다음 예제에서는 없는 어트리뷰트에 접근하려는 코드를 탐지할 수 있습니다.

```python
Point = namedtuple('Point', ['x', 'y'])
p = Point(x=1, y=2)
print(p.z)  # Error: Point has no attribute 'z'
```

[`namedtuple`](../python/library/collections.md#collections.namedtuple "(in Python v3.15)")을 사용하여 네임드 튜플을 정의하면 모든 항목이 `Any` 타입이라고 가정합니다. 즉, mypy는 항목 타입에 대해 아무것도 모릅니다. [`NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)")을 사용하면 항목 타입도 정의할 수 있습니다.

```python
from typing import NamedTuple

Point = NamedTuple('Point', [('x', int),
                             ('y', int)])
p = Point(x=1, y='x')  # Argument has incompatible type "str"; expected "int"
```

Python 3.6에서는 타입이 있는 네임드 튜플을 위한 클래스 기반의 대체 구문이 도입되었습니다.

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

p = Point(x=1, y='x')  # Argument has incompatible type "str"; expected "int"
```

참고

어떤 `NamedTuple` 객체든 유효하다면, 타입 어노테이션에 `NamedTuple` “의사 클래스”를 그대로 사용할 수 있습니다.

예를 들어 역직렬화에 유용할 수 있습니다.

```python
def deserialize_named_tuple(arg: NamedTuple) -> Dict[str, Any]:
    return arg._asdict()

Point = namedtuple('Point', ['x', 'y'])
Person = NamedTuple('Person', [('name', str), ('age', int)])

deserialize_named_tuple(Point(x=1, y=2))  # ok
deserialize_named_tuple(Person(name='Nikita', age=18))  # ok

# Error: Argument 1 to "deserialize_named_tuple" has incompatible type
# "Tuple[int, int]"; expected "NamedTuple"
deserialize_named_tuple((1, 2))
```

이 동작은 매우 실험적이고 비표준이며, 다른 타입 검사기나 IDE에서 지원하지 않을 수 있다는 점에 유의하세요.

## 클래스 객체의 타입

([**PEP 484: The type of class objects**](https://peps.python.org/pep-0484/#the-type-of-class-objects)의 내용을 자유롭게 옮겼습니다.)

때로는 주어진 클래스를 상속하는 클래스 객체를 가리키고 싶을 때가 있습니다. 이는 `type[C]`(Python 3.8 이하에서는 [`typing.Type[C]`](../python/library/typing.md#typing.Type "(in Python v3.15)"))로 쓸 수 있으며, 여기서 `C`는 클래스입니다. 다시 말해 `C`가 클래스 이름일 때 인자에 `C`로 어노테이션을 달면 인자가 `C`(또는 `C`의 서브클래스)의 인스턴스라고 선언하는 것이고, `type[C]`를 인자 어노테이션으로 사용하면 인자가 `C`에서 파생된 클래스 객체(또는 `C` 자체)라고 선언하는 것입니다.

예를 들어 다음 클래스가 있다고 합시다.

```python
class User:
    # Defines fields like name, email

class BasicUser(User):
    def upgrade(self):
        """Upgrade to Pro"""

class ProUser(User):
    def pay(self):
        """Pay bill"""
```

`ProUser`는 `BasicUser`를 상속하지 않는다는 점에 유의하세요.

다음은 올바른 클래스 객체를 넘기면 이 클래스 중 하나의 인스턴스를 만드는 함수입니다.

```python
def new_user(user_class):
    user = user_class()
    # (Here we could write the user object to a database)
    return user
```

이 함수에는 어떻게 어노테이션을 달아야 할까요? `type`을 매개변수화할 수 없다면 다음이 최선일 것입니다.

```python
def new_user(user_class: type) -> User:
    # Same  implementation as before
```

이는 합리적으로 보이지만, 다음 예제에서 mypy는 `buyer` 변수가 `ProUser` 타입이라는 것을 알지 못합니다.

```python
buyer = new_user(ProUser)
buyer.pay()  # Rejected, not a method on User
```

그러나 `type[C]` 구문과 상한이 있는 타입 변수([상한이 있는 타입 변수](generics.md#type-variable-upper-bound) 참고)를 사용하면 더 잘할 수 있습니다(Python 3.12 구문).

```python
def new_user[U: User](user_class: type[U]) -> U:
    # Same implementation as before
```

다음은 레거시 구문(Python 3.11 이하)을 사용한 예입니다.

```python
U = TypeVar('U', bound=User)

def new_user(user_class: type[U]) -> U:
    # Same implementation as before
```

이제 `User`의 특정 서브클래스로 `new_user()`를 호출하면 mypy가 결과의 올바른 타입을 추론합니다.

```python
beginner = new_user(BasicUser)  # Inferred type is BasicUser
beginner.upgrade()  # OK
```

참고

`type[C]`에 대응하는 값은 `C`의 서브타입인 실제 클래스 객체여야 합니다. 그 생성자는 `C`의 생성자와 호환되어야 합니다. `C`가 타입 변수라면 상한이 클래스 객체여야 합니다.

`type[]`과 [`typing.Type[]`](../python/library/typing.md#typing.Type "(in Python v3.15)")에 대한 자세한 내용은 [**PEP 484: The type of class objects**](https://peps.python.org/pep-0484/#the-type-of-class-objects)를 참고하세요.

## 제너레이터

값을 산출하기만 하는 기본적인 제너레이터는 반환 타입을 [`Iterator[YieldType]`](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")나 [`Iterable[YieldType]`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")로 간결하게 어노테이션할 수 있습니다. 예를 들면 다음과 같습니다.

```python
def squares(n: int) -> Iterator[int]:
    for i in range(n):
        yield i * i
```

경험칙으로, 함수에는 가능한 한 가장 구체적인 반환 타입을 어노테이션하는 것이 좋습니다. 그러나 구현 세부 사항이 함수의 공개 API로 새어 나가지 않도록 주의해야 합니다. 이 두 원칙에 따라, 제너레이터 함수의 반환 타입 어노테이션으로는 [`Iterable[YieldType]`](../python/library/collections.abc.md#collections.abc.Iterable "(in Python v3.15)")보다 [`Iterator[YieldType]`](../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")를 선호하세요. 그러면 함수가 반환한 객체에 사용자가 [`next()`](../python/builtins/functions.md#next "(in Python v3.15)")를 호출할 수 있다는 것을 mypy가 알게 됩니다. 다만 함수가 반환한 객체에 `next()`를 호출할 수 있다는 사실을 구현 세부 사항으로 여긴다면, `Iterable`이 더 나은 선택일 때도 있다는 점을 기억하세요.

한편 제너레이터가 [`send()`](../python/builtins/stdtypes.md#generator.send "(in Python v3.15)") 메서드로 값을 받거나 값을 반환하게 하려면, `Iterator`나 `Iterable` 대신 [`Generator[YieldType, SendType, ReturnType]`](../python/library/collections.abc.md#collections.abc.Generator "(in Python v3.15)") 제네릭 타입을 사용해야 합니다. 예를 들면 다음과 같습니다.

```python
def echo_round() -> Generator[int, float, str]:
    sent = yield 0
    while sent >= 0:
        sent = yield round(sent)
    return 'Done'
```

typing 모듈의 다른 많은 제네릭과 달리 [`Generator`](../python/library/typing.md#typing.Generator "(in Python v3.15)")의 `SendType`은 공변적이거나 불변적이지 않고 반공변적으로 동작한다는 점에 유의하세요.

값을 받거나 반환할 계획이 없다면 `SendType`이나 `ReturnType`을 적절히 `None`으로 설정하세요. 예를 들어 첫 번째 예제를 다음과 같이 어노테이션할 수도 있습니다.

```python
def squares(n: int) -> Generator[int, None, None]:
    for i in range(n):
        yield i * i
```

이는 `Iterator[int]`나 `Iterable[int]`를 사용하는 것과 조금 다릅니다. 제너레이터에는 일반적인 이터레이터와 이터러블에 없는 [`close()`](../python/builtins/stdtypes.md#generator.close "(in Python v3.15)"), [`send()`](../python/builtins/stdtypes.md#generator.send "(in Python v3.15)"), [`throw()`](../python/builtins/stdtypes.md#generator.throw "(in Python v3.15)") 메서드가 있기 때문입니다. 반환된 제너레이터에서 이 메서드를 호출할 계획이라면 [`Iterator`](../python/library/typing.md#typing.Iterator "(in Python v3.15)")나 [`Iterable`](../python/library/typing.md#typing.Iterable "(in Python v3.15)") 대신 [`Generator`](../python/library/typing.md#typing.Generator "(in Python v3.15)") 타입을 사용하세요.
