<!-- 원문: https://mypy.readthedocs.io/en/stable/type_narrowing.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 타입 좁히기

이 절에서는 mypy가 지원하는 여러 타입 좁히기(type narrowing) 기법을 다룹니다.

타입 좁히기란 넓은 타입이 실제로는 더 구체적이라고 타입 검사기를 납득시키는 것입니다. 예를 들어 `Shape` 타입의 객체가 실제로는 더 좁은 타입인 `Square`라고 납득시키는 것입니다.

다음과 같은 타입 좁히기 기법을 사용할 수 있습니다.

- [타입 좁히기 표현식](#type-narrowing-expressions)
- [캐스트](#casts)
- [사용자 정의 타입 가드](#type-guards)
- [TypeIs](#typeis)

## 타입 좁히기 표현식

타입을 좁히는 가장 간단한 방법은 지원되는 다음 표현식 중 하나를 사용하는 것입니다.

- `isinstance(obj, float)`와 같은 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")는 `obj`를 `float` 타입으로 좁힙니다
- `issubclass(cls, MyClass)`와 같은 [`issubclass()`](../python/builtins/functions.md#issubclass "(in Python v3.15)")는 `cls`를 `Type[MyClass]`로 좁힙니다
- `type(obj) is int`와 같은 [`type`](../python/builtins/functions.md#type "(in Python v3.15)")은 `obj`를 `int` 타입으로 좁힙니다
- `callable(obj)`와 같은 [`callable()`](../python/builtins/functions.md#callable "(in Python v3.15)")은 객체를 콜러블 타입으로 좁힙니다
- `obj is not None`은 객체를 [선택적이 아닌 형태](kinds_of_types.md#strict-optional)로 좁힙니다

타입 좁히기는 문맥에 따라 이루어집니다. 예를 들어 mypy는 조건을 바탕으로 `if` 분기 안에서만 표현식을 좁힙니다.

```python
def function(arg: object):
    if isinstance(arg, int):
        # Type is narrowed within the ``if`` branch only
        reveal_type(arg)  # Revealed type: "builtins.int"
    elif isinstance(arg, str) or isinstance(arg, bool):
        # Type is narrowed differently within this ``elif`` branch:
        reveal_type(arg)  # Revealed type: "builtins.str | builtins.bool"

        # Subsequent narrowing operations will narrow the type further
        if isinstance(arg, bool):
            reveal_type(arg)  # Revealed type: "builtins.bool"

    # Back outside of the ``if`` statement, the type isn't narrowed:
    reveal_type(arg)  # Revealed type: "builtins.object"
```

Mypy는 `return`이나 예외 발생이 객체가 가질 수 있는 타입에 어떤 의미를 갖는지 이해합니다.

```python
def function(arg: int | str):
    if isinstance(arg, int):
        return

    # `arg` can't be `int` at this point:
    reveal_type(arg)  # Revealed type: "builtins.str"
```

같은 문맥에서 `assert`로 타입을 좁힐 수도 있습니다.

```python
def function(arg: Any):
    assert isinstance(arg, int)
    reveal_type(arg)  # Revealed type: "builtins.int"
```

참고

[`--warn-unreachable`](command_line.md#cmdoption-mypy-warn-unreachable)을 사용하면 타입이 불가능한 상태로 좁혀지는 것을 오류로 취급합니다.

```python
def function(arg: int):
    # error: Subclass of "int" and "str" cannot exist:
    # would have incompatible method signatures
    assert isinstance(arg, str)

    # error: Statement is unreachable
    print("so mypy concludes the assert will always trigger")
```

`--warn-unreachable`이 없으면 mypy는 도달할 수 없다고 판단한 코드를 그냥 검사하지 않습니다. 자세한 내용은 [도달할 수 없는 코드](common_issues.md#unreachable)을 참고하세요.

```python
x: int = 1
assert isinstance(x, str)
reveal_type(x)  # Revealed type is "builtins.int"
print(x + '!')  # Typechecks with `mypy`, but fails in runtime.
```

### issubclass

Mypy는 타입과 메타클래스를 다룰 때 더 나은 타입 추론을 위해 [`issubclass()`](../python/builtins/functions.md#issubclass "(in Python v3.15)")도 사용할 수 있습니다.

```python
class MyCalcMeta(type):
    @classmethod
    def calc(cls) -> int:
        ...

def f(o: object) -> None:
    t = type(o)  # We must use a variable here
    reveal_type(t)  # Revealed type is "builtins.type"

    if issubclass(t, MyCalcMeta):  # `issubclass(type(o), MyCalcMeta)` won't work
        reveal_type(t)  # Revealed type is "Type[MyCalcMeta]"
        t.calc()  # Okay
```

### callable

Mypy는 타입 검사 중에 어떤 타입이 콜러블이고 어떤 타입이 아닌지 압니다. 따라서 `callable()`이 무엇을 반환할지 알 수 있습니다. 예를 들면 다음과 같습니다.

```python
from collections.abc import Callable

x: Callable[[], int]

if callable(x):
    reveal_type(x)  # N: Revealed type is "def () -> builtins.int"
else:
    ...  # Will never be executed and will raise error with `--warn-unreachable`
```

`callable` 함수는 유니언 타입을 콜러블인 부분과 콜러블이 아닌 부분으로 나눌 수도 있습니다.

```python
from collections.abc import Callable

x: int | Callable[[], int]

if callable(x):
    reveal_type(x)  # N: Revealed type is "def () -> builtins.int"
else:
    reveal_type(x)  # N: Revealed type is "builtins.int"
```

## 캐스트

Mypy는 보통 정적 타입 값을 서브타입으로 강제 변환하는 데 사용하는 타입 캐스트를 지원합니다. 그러나 Java나 C# 같은 언어와 달리 mypy의 캐스트는 타입 검사기를 위한 힌트로만 사용되며 런타임 타입 검사를 수행하지 않습니다. 캐스트를 수행하려면 [`cast()`](../python/library/typing.md#typing.cast "(in Python v3.15)") 함수를 사용하세요.

```python
from typing import cast

o: object = [1]
x = cast(list[int], o)  # OK
y = cast(list[str], o)  # OK (cast performs no actual runtime check)
```

위와 같은 캐스트를 런타임에 검사하려면 모든 리스트 항목의 타입을 검사해야 하는데, 이는 큰 리스트에서 매우 비효율적입니다. 캐스트는 타입 검사기의 잘못된 경고를 잠재우고, 타입 검사기가 상황을 제대로 이해하지 못할 때 약간의 도움을 주기 위해 사용합니다.

참고

실제 런타임 검사를 수행하고 싶다면 어서션을 사용할 수 있습니다.

```python
def foo(o: object) -> None:
    print(o + 5)  # Error: can't add 'object' and 'int'
    assert isinstance(o, int)
    print(o + 5)  # OK: type of 'o' is 'int' here
```

앞서 설명했듯이 `Any` 타입의 표현식이나 `Any` 타입의 변수에 할당할 때는 캐스트가 필요하지 않습니다. 캐스트의 대상 타입으로 `Any`를 사용할 수도 있습니다. 그러면 결과에 어떤 연산이든 수행할 수 있습니다. 예를 들면 다음과 같습니다.

```python
from typing import cast, Any

x = 1
x.whatever()  # Type check error
y = cast(Any, x)
y.whatever()  # Type check OK (runtime error)
```

## 사용자 정의 타입 가드

Mypy는 사용자 정의 타입 가드([**PEP 647**](https://peps.python.org/pep-0647/))를 지원합니다.

타입 가드는 타입 검사기가 런타임 검사를 바탕으로 수행하는 조건부 타입 좁히기에 프로그램이 영향을 줄 수 있는 방법입니다.

기본적으로 `TypeGuard`는 `bool` 타입의 “똑똑한” 별칭입니다. 일반적인 `bool` 예제를 살펴보겠습니다.

```python
def is_str_list(val: list[object]) -> bool:
  """Determines whether all objects in the list are strings"""
  return all(isinstance(x, str) for x in val)

def func1(val: list[object]) -> None:
    if is_str_list(val):
        reveal_type(val)  # Reveals list[object]
        print(" ".join(val)) # Error: incompatible type
```

같은 예제를 `TypeGuard`로 작성하면 다음과 같습니다.

```python
from typing import TypeGuard

def is_str_list(val: list[object]) -> TypeGuard[list[str]]:
    """Determines whether all objects in the list are strings"""
    return all(isinstance(x, str) for x in val)

def func1(val: list[object]) -> None:
    if is_str_list(val):
        reveal_type(val)  # list[str]
        print(" ".join(val)) # ok
```

어떻게 작동할까요? `TypeGuard`는 함수의 첫 번째 인자(`val`)를 첫 번째 타입 매개변수로 지정한 타입(`list[str]`)으로 좁힙니다.

참고

타입 좁히기는 [엄격하지 않습니다](https://www.python.org/dev/peps/pep-0647/#enforcing-strict-narrowing). 예를 들어 `str`을 `int`로 좁힐 수 있습니다.

```python
def f(value: str) -> TypeGuard[int]:
    return True
```

참고: 엄격한 좁히기가 강제되지 않으므로 타입 안전성을 깨뜨리기 쉽습니다.

그러나 작정한 개발자나 잘 모르는 개발자가 타입 안전성을 무너뜨릴 수 있는 방법은 많습니다. 가장 흔한 것은 cast나 Any를 사용하는 것입니다. Python 개발자가 시간을 들여 사용자 정의 타입 가드를 배우고 코드에 구현한다면, 타입 안전성에 관심이 있으며 타입 안전성을 해치거나 무의미한 결과를 내는 방식으로 타입 가드 함수를 작성하지는 않으리라고 가정해도 무방합니다.

### 제네릭 TypeGuard

`TypeGuard`는 제네릭 타입에서도 작동합니다(Python 3.12 구문).

```python
from typing import TypeGuard  # use `typing_extensions` for `python<3.10`

def is_two_element_tuple[T](val: tuple[T, ...]) -> TypeGuard[tuple[T, T]]:
    return len(val) == 2

def func(names: tuple[str, ...]):
    if is_two_element_tuple(names):
        reveal_type(names)  # tuple[str, str]
    else:
        reveal_type(names)  # tuple[str, ...]
```

### 매개변수가 있는 TypeGuard

타입 가드 함수는 추가 인자를 받을 수 있습니다(Python 3.12 구문).

```python
from typing import TypeGuard  # use `typing_extensions` for `python<3.10`

def is_set_of[T](val: set[Any], type: type[T]) -> TypeGuard[set[T]]:
    return all(isinstance(x, type) for x in val)

items: set[Any]
if is_set_of(items, str):
    reveal_type(items)  # set[str]
```

### 메서드로 사용하는 TypeGuard

메서드도 `TypeGuard` 역할을 할 수 있습니다.

```python
class StrValidator:
    def is_valid(self, instance: object) -> TypeGuard[str]:
        return isinstance(instance, str)

def func(to_validate: object) -> None:
    if StrValidator().is_valid(to_validate):
        reveal_type(to_validate)  # Revealed type is "builtins.str"
```

참고

`TypeGuard`는 암시적 인자인 `self`나 `cls`의 타입을 [좁히지 않는다](https://www.python.org/dev/peps/pep-0647/#narrowing-of-implicit-self-and-cls-parameters)는 점에 유의하세요.

`self`나 `cls`를 좁혀야 한다면 값을 타입 가드 함수에 명시적 인자로 넘길 수 있습니다.

```python
class Parent:
    def method(self) -> None:
        reveal_type(self)  # Revealed type is "Parent"
        if is_child(self):
            reveal_type(self)  # Revealed type is "Child"

class Child(Parent):
    ...

def is_child(instance: Parent) -> TypeGuard[Child]:
    return isinstance(instance, Child)
```

### TypeGuard와 대입 표현식

때로는 새 변수를 만들면서 동시에 특정 타입으로 좁혀야 할 수 있습니다. `TypeGuard`를 [:= 연산자](https://docs.python.org/3/whatsnew/3.8.html#assignment-expressions)와 함께 사용하면 됩니다.

```python
from typing import TypeGuard  # use `typing_extensions` for `python<3.10`

def is_float(a: object) -> TypeGuard[float]:
    return isinstance(a, float)

def main(a: object) -> None:
    if is_float(x := a):
        reveal_type(x)  # N: Revealed type is 'builtins.float'
        reveal_type(a)  # N: Revealed type is 'builtins.object'
    reveal_type(x)  # N: Revealed type is 'builtins.object'
    reveal_type(a)  # N: Revealed type is 'builtins.object'
```

여기서 무슨 일이 일어날까요?

1. 새 변수 `x`를 만들고 `a`의 값을 할당합니다
2. `x`에 `is_float()` 타입 가드를 실행합니다
3. `if` 문맥에서 `x`를 `float`로 좁히고 `a`는 건드리지 않습니다

참고

`isinstance(x := a, float)`도 마찬가지로 작동합니다.

## TypeIs

Mypy는 TypeIs([**PEP 742**](https://peps.python.org/pep-0742/))를 지원합니다.

[TypeIs 좁히기 함수](https://typing.readthedocs.io/en/latest/spec/narrowing.html#typeis)를 사용하면 내장 isinstance() 함수의 작동 방식과 비슷하게, 조건문의 [if 분기와 else 분기 모두](https://docs.python.org/3.13/library/typing.html#typing.TypeIs)에서 변수의 타입을 좁힐 수 있는 사용자 정의 타입 검사를 정의할 수 있습니다.

TypeIs는 Python 3.13에서 새로 도입되었습니다. 이전 Python 버전에서 사용하려면 [typing_extensions](https://typing-extensions.readthedocs.io/en/latest/)의 백포트를 사용하세요

TypeIs를 사용하는 다음 예제를 살펴보세요.

```python
from typing import TypeIs

def is_str(x: object) -> TypeIs[str]:
    return isinstance(x, str)

def process(x: int | str) -> None:
    if is_str(x):
        reveal_type(x)  # Revealed type is 'str'
        print(x.upper())  # Valid: x is str
    else:
        reveal_type(x)  # Revealed type is 'int'
        print(x + 1)  # Valid: x is int
```

이 예제에서 is_str 함수는 TypeIs[str]을 반환하는 타입 좁히기 함수입니다. if 문에서 사용하면 x는 if 분기에서 str로, else 분기에서 int로 좁혀집니다.

요점은 다음과 같습니다.

- 함수는 위치 인자를 하나 이상 받아야 합니다.
- 반환 타입은 `TypeIs[T]`로 어노테이션하며, `T`는 좁히려는 대상 타입입니다.
- 함수는 `bool` 값을 반환해야 합니다.
- `if` 분기(함수가 `True`를 반환할 때)에서는 인자의 타입이 원래 타입과 `T`의 교집합으로 좁혀집니다.
- `else` 분기(함수가 `False`를 반환할 때)에서는 인자의 타입이 원래 타입과 `T`의 여집합의 교집합으로 좁혀집니다.

### TypeIs와 TypeGuard 비교

TypeIs와 TypeGuard 모두 사용자 정의 타입 좁히기 함수를 정의할 수 있게 해 주지만, 중요한 차이가 있습니다.

- **타입 좁히기 동작**: TypeIs는 if 분기와 else 분기 모두에서 타입을 좁히지만, TypeGuard는 if 분기에서만 좁힙니다.
- **호환성 요구 사항**: TypeIs에서는 좁혀진 타입 T가 함수의 입력 타입과 호환되어야 합니다. TypeGuard에는 이 제한이 없습니다.
- **타입 추론**: TypeIs를 사용하면 타입 검사기가 기존 타입 정보를 T와 결합하여 더 정밀한 타입을 추론할 수 있습니다.

다음은 TypeGuard의 동작을 보여 주는 예제입니다.

```python
from typing import TypeGuard, reveal_type

def is_str(x: object) -> TypeGuard[str]:
    return isinstance(x, str)

def process(x: int | str) -> None:
    if is_str(x):
        reveal_type(x)  # Revealed type is "builtins.str"
        print(x.upper())  # ok: x is str
    else:
        reveal_type(x)  # Revealed type is "Union[builtins.int, builtins.str]"
        print(x + 1)  # ERROR: Unsupported operand types for + ("str" and "int")  [operator]
```

### 제네릭 TypeIs

`TypeIs` 함수는 제네릭 타입에서도 작동합니다.

```python
from typing import TypeVar, TypeIs

T = TypeVar('T')

def is_two_element_tuple(val: tuple[T, ...]) -> TypeIs[tuple[T, T]]:
    return len(val) == 2

def process(names: tuple[str, ...]) -> None:
    if is_two_element_tuple(names):
        reveal_type(names)  # Revealed type is 'tuple[str, str]'
    else:
        reveal_type(names)  # Revealed type is 'tuple[str, ...]'
```

### 추가 매개변수가 있는 TypeIs

TypeIs 함수는 첫 번째 매개변수 외에 추가 매개변수를 받을 수 있습니다. 타입 좁히기는 첫 번째 인자에만 적용됩니다.

```python
from typing import Any, TypeVar, reveal_type, TypeIs

T = TypeVar('T')

def is_instance_of(val: Any, typ: type[T]) -> TypeIs[T]:
    return isinstance(val, typ)

def process(x: Any) -> None:
    if is_instance_of(x, int):
        reveal_type(x)  # Revealed type is 'int'
        print(x + 1)  # ok
    else:
        reveal_type(x)  # Revealed type is 'Any'
```

### 메서드의 TypeIs

메서드도 `TypeIs` 함수 역할을 할 수 있습니다. 인스턴스 메서드나 클래스 메서드에서는 타입 좁히기가 두 번째 매개변수(`self`나 `cls` 다음)에 적용된다는 점에 유의하세요.

```python
class Validator:
    def is_valid(self, instance: object) -> TypeIs[str]:
        return isinstance(instance, str)

    def process(self, to_validate: object) -> None:
        if Validator().is_valid(to_validate):
            reveal_type(to_validate)  # Revealed type is 'str'
            print(to_validate.upper())  # ok: to_validate is str
```

### TypeIs와 대입 표현식

대입 표현식 연산자 `:=`를 `TypeIs`와 함께 사용하면 새 변수를 만들면서 동시에 타입을 좁힐 수 있습니다.

```python
from typing import TypeIs, reveal_type

def is_float(x: object) -> TypeIs[float]:
    return isinstance(x, float)

def main(a: object) -> None:
    if is_float(x := a):
        reveal_type(x)  # Revealed type is 'float'
        # x is narrowed to float in this block
        print(x + 1.0)
```

## 제한 사항

Mypy의 분석은 개별 심벌로 제한되며 심벌 사이의 관계는 추적하지 않습니다. 예를 들어 다음 코드에서 `a`가 None이면 `b`는 None이 아니어야 하므로 `a or b`는 항상 `C`의 인스턴스라고 쉽게 추론할 수 있지만, Mypy는 이를 알 수 없습니다.

```python
class C:
    pass

def f(a: C | None, b: C | None) -> C:
    if a is not None or b is not None:
        return a or b  # Incompatible return value type (got "C | None", expected "C")
    return C()
```

타입 검사기에서 이런 변수 간 조건을 추적하려면 복잡성과 성능 부담이 크게 늘어납니다.

`assert`를 사용하여 타입 검사기를 납득시키거나, [캐스트](#casts)로 재정의하거나, 함수를 조금 더 장황하게 다시 작성할 수 있습니다.

```python
def f(a: C | None, b: C | None) -> C:
    if a is not None:
        return a
    elif b is not None:
        return b
    return C()
```
