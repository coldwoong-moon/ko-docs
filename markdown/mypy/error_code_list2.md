<!-- 원문: https://mypy.readthedocs.io/en/stable/error_code_list2.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 선택적 검사를 위한 오류 코드

이 절에서는 특정 옵션을 활성화한 경우에만 mypy가 내는 여러 오류 코드를 설명합니다. 오류 코드와 그 설정에 대한 일반적인 문서는 [오류 코드](error_codes.md#error-codes)를 참고하세요. [기본적으로 활성화되는 오류 코드](error_code_list.md#error-code-list)에서는 기본적으로 활성화되는 오류 코드를 설명합니다.

참고

이 절의 예제는 [인라인 설정](inline_config.md#inline-config)을 사용하여 mypy 옵션을 지정합니다. [설정 파일](config_file.md#config-file)이나 [명령줄 옵션](command_line.md#command-line)을 사용하여 같은 옵션을 설정할 수도 있습니다.

## 타입 인자가 존재하는지 검사 [type-arg]

[`--disallow-any-generics`](command_line.md#cmdoption-mypy-disallow-any-generics)를 사용하면, mypy는 각 제네릭 타입에 모든 타입 인자의 값이 있을 것을 요구합니다. 예를 들어 `list`나 `dict` 타입은 거부됩니다. 대신 `list[int]`나 `dict[str, int]` 같은 타입을 사용해야 합니다. 생략한 제네릭 타입 인자는 모두 암시적으로 `Any` 값을 갖습니다. `list` 타입은 `list[Any]`와 동등하며, 다른 것도 마찬가지입니다.

예:

```python
# mypy: disallow-any-generics

# Error: Missing type arguments for generic type "list"  [type-arg]
def remove_dups(items: list) -> list:
    ...
```

## 모든 함수에 어노테이션이 있는지 검사 [no-untyped-def]

[`--disallow-untyped-defs`](command_line.md#cmdoption-mypy-disallow-untyped-defs)를 사용하면, mypy는 모든 함수에 어노테이션(Python 3 어노테이션 또는 타입 주석)이 있을 것을 요구합니다.

예:

```python
# mypy: disallow-untyped-defs

def inc(x):  # Error: Function is missing a type annotation  [no-untyped-def]
    return x + 1

def inc_ok(x: int) -> int:  # OK
    return x + 1

class Counter:
     # Error: Function is missing a type annotation  [no-untyped-def]
     def __init__(self):
         self.value = 0

class CounterOk:
     # OK: An explicit "-> None" is needed if "__init__" takes no arguments
     def __init__(self) -> None:
         self.value = 0
```

## 캐스트가 중복되지 않는지 검사 [redundant-cast]

[`--warn-redundant-casts`](command_line.md#cmdoption-mypy-warn-redundant-casts)를 사용하면, 캐스트의 원본 타입이 대상 타입과 같을 때 mypy가 오류를 냅니다.

예:

```python
# mypy: warn-redundant-casts

from typing import cast

Count = int

def example(x: Count) -> int:
    # Error: Redundant cast to "int"  [redundant-cast]
    return cast(int, x)
```

## 메서드에 중복된 Self 어노테이션이 없는지 검사 [redundant-self]

메서드가 반환 타입이나 self가 아닌 인자의 타입에 `Self` 타입을 사용하면, `self` 인자에 명시적으로 어노테이션할 필요가 없습니다. 이런 어노테이션은 [**PEP 673**](https://peps.python.org/pep-0673/)에서 허용하지만 중복입니다. 이 오류 코드를 활성화하면 중복된 `Self` 타입이 있을 때 mypy가 오류를 냅니다.

예:

```python
# mypy: enable-error-code="redundant-self"

from typing import Self

class C:
    # Error: Redundant "Self" annotation for the first method argument
    def copy(self: Self) -> Self:
        return type(self)()
```

## 비교가 겹치는지 검사 [comparison-overlap]

[`--strict-equality`](command_line.md#cmdoption-mypy-strict-equality)를 사용하면, 비교 연산이 항상 참이거나 거짓이라고 판단될 때 mypy가 오류를 냅니다. 이는 버그인 경우가 많습니다. 때로는 mypy가 지나치게 까다로워서 비교가 실제로 유용할 수 있습니다. 모든 곳에서 엄격한 동등성 검사를 비활성화하는 대신, `# type: ignore[comparison-overlap]`을 사용하여 특정 줄에서만 문제를 무시할 수 있습니다.

예:

```python
# mypy: strict-equality

def is_magic(x: bytes) -> bool:
    # Error: Non-overlapping equality check (left operand type: "bytes",
    #        right operand type: "str")  [comparison-overlap]
    return x == 'magic'
```

문자열 리터럴을 바이트열 리터럴로 바꾸어 오류를 고칠 수 있습니다.

```python
# mypy: strict-equality

def is_magic(x: bytes) -> bool:
    return x == b'magic'  # OK
```

[`--strict-equality`](command_line.md#cmdoption-mypy-strict-equality)는 `None`과의 비교를 포함하지 않습니다.

```python
# mypy: strict-equality

def is_none(x: str) -> bool:
    return x is None  # OK
```

그런 검사를 원한다면 [`--strict-equality-for-none`](command_line.md#cmdoption-mypy-strict-equality-for-none)도 활성화해야 합니다(나중에 이 두 옵션을 합칠 수도 있습니다).

```python
# mypy: strict-equality strict-equality-for-none

def is_none(x: str) -> bool:
    # Error: Non-overlapping identity check
    #        (left operand type: "str", right operand type: "None")
    return x is None
```

## 타입이 없는 함수를 호출하지 않는지 검사 [no-untyped-call]

[`--disallow-untyped-calls`](command_line.md#cmdoption-mypy-disallow-untyped-calls)를 사용하면, 어노테이션이 있는 함수에서 어노테이션이 없는 함수를 호출할 때 mypy가 오류를 냅니다.

예:

```python
# mypy: disallow-untyped-calls

def do_it() -> None:
    # Error: Call to untyped function "bad" in typed context  [no-untyped-call]
    bad()

def bad():
    ...
```

## 함수가 Any 값을 반환하지 않는지 검사 [no-any-return]

[`--warn-return-any`](command_line.md#cmdoption-mypy-warn-return-any)를 사용하면, `Any`가 아닌 값을 반환하도록 어노테이션된 함수에서 단순 `Any` 타입의 값을 반환할 때 mypy가 오류를 냅니다. 이를 사용하여 안전하지 않은/동적인 코드 주위에 더 나은 경계를 강제할 수 있습니다.

예:

```python
# mypy: warn-return-any

def fields(s):
     return s.split(',')

def reversed_fields_bad(x: str) -> list[str]:
    # Error: Returning Any from function declared to return "list[str]"  [no-any-return]
    return fields(x)[::-1]

def reversed_fields_ok(x: str) -> list[str]:
    x_fields = fields(x)
    assert isinstance(x_fields, list)
    # OK, we can at least guarantee return is list[Any]
    return x_fields[::-1]
```

## 누락된 임포트로 인해 타입에 Any 구성 요소가 없는지 검사 [no-any-unimported]

[`--disallow-any-unimported`](command_line.md#cmdoption-mypy-disallow-any-unimported)를 사용하면, mypy가 임포트를 해석할 수 없어서 타입의 구성 요소가 `Any`가 될 때 오류를 냅니다. 이런 “은밀한” `Any` 타입은 뜻밖일 수 있으며 의도치 않게 부정확한 타입 검사를 일으킬 수 있습니다.

다음 예제에서는 mypy가 모듈 `animals`를 찾을 수 없다고 가정합니다. 이는 타입 어노테이션에서 `Cat`이 `Any`로 대체된다는 의미입니다.

```python
# mypy: disallow-any-unimported

from animals import Cat  # type: ignore

# Error: Argument 1 to "feed" becomes "Any" due to an unfollowed import  [no-any-unimported]
def feed(cat: Cat) -> None:
    ...
```

## 문이나 표현식에 도달할 수 없는지 검사 [unreachable]

[`--warn-unreachable`](command_line.md#cmdoption-mypy-warn-unreachable)을 사용하면, 문이나 표현식이 결코 실행되지 않는다고 판단될 때 mypy가 오류를 냅니다. 대부분의 경우 이는 잘못된 제어 흐름이나 의도치 않게 항상 참이거나 거짓인 조건 검사 때문입니다.

```python
# mypy: warn-unreachable

def example(x: int) -> None:
    # Error: Right operand of "or" is never evaluated  [unreachable]
    assert isinstance(x, int) or x == 'unused'

    return
    # Error: Statement is unreachable  [unreachable]
    print('unreachable')
```

## 임포트하거나 사용한 기능이 사용 중단되었는지 검사 [deprecated]

[`--enable-error-code deprecated`](command_line.md#cmdoption-mypy-enable-error-code)를 사용하면, 코드가 `from mod import depr` 문으로 사용 중단된 기능을 명시적으로 임포트하거나, 다른 방식으로 임포트했거나 지역적으로 정의한 사용 중단된 기능을 사용할 때 mypy가 오류를 냅니다. [PEP 702](https://peps.python.org/pep-0702)에 명세된 대로 `warnings.deprecated`로 데코레이트된 기능은 사용 중단된 것으로 간주합니다. 이런 오류를 모두 참고로 바꾸려면 [`--report-deprecated-as-note`](command_line.md#cmdoption-mypy-report-deprecated-as-note) 옵션을 사용하세요. 특정 함수, 클래스, 패키지에 대한 경고를 숨기려면 [`--deprecated-calls-exclude`](command_line.md#cmdoption-mypy-deprecated-calls-exclude)를 사용하세요.

참고

`warnings` 모듈은 Python 3.13부터 `@deprecated` 데코레이터를 제공합니다. 이전 Python 버전에서 사용하려면 대신 `typing_extensions`에서 임포트하세요.

예:

```python
# mypy: report-deprecated-as-error

# Error: abc.abstractproperty is deprecated: Deprecated, use 'property' with 'abstractmethod' instead
from abc import abstractproperty

from typing_extensions import deprecated

@deprecated("use new_function")
def old_function() -> None:
    print("I am old")

# Error: __main__.old_function is deprecated: use new_function
old_function()
old_function()  # type: ignore[deprecated]
```

## 표현식이 중복되는지 검사 [redundant-expr]

[`--enable-error-code redundant-expr`](command_line.md#cmdoption-mypy-enable-error-code)을 사용하면, 표현식이 중복된다고 판단될 때 mypy가 오류를 냅니다.

```python
# mypy: enable-error-code="redundant-expr"

def example(x: int) -> None:
    # Error: Left operand of "and" is always true  [redundant-expr]
    if isinstance(x, int) and x > 0:
        pass

    # Error: If condition is always true  [redundant-expr]
    1 if isinstance(x, int) else 0

    # Error: If condition in comprehension is always true  [redundant-expr]
    [i for i in range(x) if isinstance(i, int)]
```

## 일부 실행 경로에서만 정의되는 변수에 대해 경고 [possibly-undefined]

[`--enable-error-code possibly-undefined`](command_line.md#cmdoption-mypy-enable-error-code)를 사용하면, 변수가 모든 실행 경로에서 정의되는지 확인할 수 없을 때 mypy가 오류를 냅니다. 여기에는 변수 정의가 루프, 조건 분기, except 처리기 등에 나타나는 상황이 포함됩니다. 예를 들면 다음과 같습니다.

```python
# mypy: enable-error-code="possibly-undefined"

from collections.abc import Iterable

def test(values: Iterable[int], flag: bool) -> None:
    if flag:
        a = 1
    z = a + 1  # Error: Name "a" may be undefined [possibly-undefined]

    for v in values:
        b = v
    z = b + 1  # Error: Name "b" may be undefined [possibly-undefined]
```

## 표현식이 불리언 문맥에서 암시적으로 참이 아닌지 검사 [truthy-bool]

불리언 문맥에 있는 표현식의 타입이 `__bool__`이나 `__len__`을 구현하지 않으면 경고합니다. 서브타입이 이 중 하나를 구현하지 않는 한 표현식은 항상 참으로 간주되며, 조건에 버그가 있을 수 있습니다.

예외적으로 `object` 타입은 불리언 문맥에서 허용됩니다. 불리언 문맥에서 이터러블 값을 사용하는 것에는 별도의 오류 코드가 있습니다(아래 참고).

```python
# mypy: enable-error-code="truthy-bool"

class Foo:
    pass
foo = Foo()
# Error: "foo" has type "Foo" which does not implement __bool__ or __len__ so it could always be true in boolean context
if foo:
     ...
```

## 이터러블이 불리언 문맥에서 암시적으로 참이 아닌지 검사 [truthy-iterable]

`Iterable`은 `__len__`이나 `__bool__`을 구현하지 않으므로, `Iterable` 타입의 값을 불리언 조건으로 사용하면 오류를 냅니다.

예:

```python
from collections.abc import Iterable

def transform(items: Iterable[int]) -> list[int]:
    # Error: "items" has type "Iterable[int]" which can always be true in boolean context. Consider using "Collection[int]" instead.  [truthy-iterable]
    if not items:
        return [42]
    return [x + 1 for x in items]
```

`transform`을 `int(x) for x in []` 같은 `Generator` 인자로 호출하면, 의도한 것과 달리 이 함수는 `[42]`를 반환하지 않습니다. 물론 `transform`이 `list`나 다른 컨테이너 객체로만 호출되어 `if not items` 검사가 실제로 타당할 수도 있습니다. 그런 경우라면 `items`를 `Iterable[int]` 대신 `Collection[int]`로 어노테이션하는 것을 권장합니다.

## `# type: ignore`에 오류 코드가 포함되어 있는지 검사 [ignore-without-code]

`# type: ignore` 주석에 오류 코드가 지정되어 있지 않으면 경고합니다. 이는 무시하는 의도를 명확히 하고, 예상한 오류만 잠재우도록 보장합니다.

예:

```python
# mypy: enable-error-code="ignore-without-code"

class Foo:
    def __init__(self, name: str) -> None:
        self.name = name

f = Foo('foo')

# This line has a typo that mypy can't help with as both:
# - the expected error 'assignment', and
# - the unexpected error 'attr-defined'
# are silenced.
# Error: "type: ignore" comment without error code (consider "type: ignore[attr-defined]" instead)
f.nme = 42  # type: ignore

# This line warns correctly about the typo in the attribute name
# Error: "Foo" has no attribute "nme"; maybe "name"?
f.nme = 42  # type: ignore[assignment]
```

## 어웨이터블 반환값을 사용하는지 검사 [unused-awaitable]

[`--enable-error-code unused-awaitable`](command_line.md#cmdoption-mypy-enable-error-code)을 사용하면, `__await__`를 정의하는 반환값을 사용하지 않을 때 mypy가 오류를 냅니다.

예:

```python
# mypy: enable-error-code="unused-awaitable"

import asyncio

async def f() -> int: ...

async def g() -> None:
    # Error: Value of type "Task[int]" must be used
    #        Are you missing an await?
    asyncio.create_task(f())
```

값을 달리 사용하지 않는 임시 변수에 할당하여 오류를 잠재울 수 있습니다.

```python
async def g() -> None:
    _ = asyncio.create_task(f())  # No error
```

## `# type: ignore` 주석이 사용되는지 검사 [unused-ignore]

[`--enable-error-code unused-ignore`](command_line.md#cmdoption-mypy-enable-error-code)나 [`--warn-unused-ignores`](command_line.md#cmdoption-mypy-warn-unused-ignores)를 사용하면, `# type: ignore` 주석이 쓰이지 않을 때, 즉 주석이 있지만 어차피 그 줄에서 mypy가 오류를 내지 않을 때 mypy가 오류를 냅니다.

예:

```python
# Use "mypy --warn-unused-ignores ..."

def add(a: int, b: int) -> int:
    # Error: unused "type: ignore" comment
    return a + b  # type: ignore
```

이 주석의 특수한 성격 때문에, 이를 선택적으로 잠재우는 유일한 방법은 오류 코드를 명시적으로 포함하는 것이라는 점에 유의하세요. 또한 (예를 들어 플랫폼이나 버전 검사 때문에) 코드에 정적으로 도달할 수 없어서 `# type: ignore`가 사용되지 않는 경우에는 이 오류가 표시되지 않습니다.

예:

```python
# Use "mypy --warn-unused-ignores ..."

import sys

try:
    # The "[unused-ignore]" is needed to get a clean mypy run
    # on both Python 3.8, and 3.9 where this module was added
    import graphlib  # type: ignore[import,unused-ignore]
except ImportError:
    pass

if sys.version_info >= (3, 9):
    # The following will not generate an error on either
    # Python 3.8, or Python 3.9
    42 + "testing..."  # type: ignore
```

## 기반 클래스 메서드를 재정의할 때 `@override`를 사용하는지 검사 [explicit-override]

[`--enable-error-code explicit-override`](command_line.md#cmdoption-mypy-enable-error-code)를 사용하면, `@override` 데코레이터를 사용하지 않고 기반 클래스 메서드를 재정의할 때 mypy가 오류를 냅니다. `__init__`이나 `__new__`의 재정의에는 오류를 내지 않습니다. [PEP 698](https://peps.python.org/pep-0698/#strict-enforcement-per-project)을 참고하세요.

참고

Python 3.12부터 `@override` 데코레이터를 `typing`에서 임포트할 수 있습니다. 이전 Python 버전에서 사용하려면 대신 `typing_extensions`에서 임포트하세요.

예:

```python
# mypy: enable-error-code="explicit-override"

from typing import override

class Parent:
    def f(self, x: int) -> None:
        pass

    def g(self, y: int) -> None:
        pass

class Child(Parent):
    def f(self, x: int) -> None:  # Error: Missing @override decorator
        pass

    @override
    def g(self, y: int) -> None:
        pass
```

## 가변 어트리뷰트의 재정의가 안전한지 검사 [mutable-override]

`mutable-override`는 가변 어트리뷰트의 안전하지 않은 재정의에 대한 검사를 활성화합니다. 역사적인 이유와 Python에서 비교적 흔한 패턴이라는 점 때문에 이 검사는 기본적으로 활성화되지 않습니다. 아래 예제는 안전하지 않으며, 이 오류 코드를 활성화하면 표시됩니다.

```python
from typing import Any

class C:
    x: float
    y: float
    z: float

class D(C):
    x: int  # Error: Covariant override of a mutable attribute
            # (base class "C" defined the type as "float",
            # expression has type "int")  [mutable-override]
    y: float  # OK
    z: Any  # OK

def f(c: C) -> None:
    c.x = 1.1
d = D()
f(d)
d.x >> 1  # This will crash at runtime, because d.x is now float, not an int
```

## `reveal_type`을 typing이나 typing_extensions에서 임포트하는지 검사 [unimported-reveal]

Mypy에는 타입 검사 중에만 존재하는 특수한 내장 함수로 `reveal_type`이 있었습니다. 런타임에는 예상대로 `NameError`로 실패하며, 이는 mypy에 드러나지 않은 채 프로덕션에서 실제 문제를 일으킬 수 있습니다.

그러나 Python3.11에서 [`typing.reveal_type()`](../python/library/typing.md#typing.reveal_type "(in Python v3.15)")이 추가되었습니다. `typing_extensions`는 이 도우미를 지원되는 모든 Python 버전으로 포팅했습니다.

이제 사용자는 `reveal_type`을 실제로 임포트하여 런타임 코드를 안전하게 만들 수 있습니다.

참고

Python 3.11부터 `reveal_type` 함수를 `typing`에서 임포트할 수 있습니다. 이전 Python 버전에서 사용하려면 대신 `typing_extensions`에서 임포트하세요.

```python
# mypy: enable-error-code="unimported-reveal"

x = 1
reveal_type(x)  # Note: Revealed type is "builtins.int" \
                # Error: Name "reveal_type" is not defined
```

올바른 사용법:

```python
# mypy: enable-error-code="unimported-reveal"
from typing import reveal_type   # or `typing_extensions`

x = 1
# This won't raise an error:
reveal_type(x)  # Note: Revealed type is "builtins.int"
```

이 코드를 활성화하면 `reveal_locals`를 사용하는 것은 항상 오류입니다. 임포트할 방법이 없기 때문입니다.

## 명시적인 Any 타입 어노테이션을 허용하지 않는지 검사 [explicit-any]

[`--disallow-any-explicit`](command_line.md#cmdoption-mypy-disallow-any-explicit)을 사용하면, 명시적인 `Any` 타입 어노테이션을 사용할 때 mypy가 오류를 냅니다.

예:

```python
# mypy: disallow-any-explicit
from typing import Any
x: Any = 1  # Error: Explicit "Any" type annotation  [explicit-any]
```

## match 문이 완전하게 매칭하는지 검사 [exhaustive-match]

[`--enable-error-code exhaustive-match`](command_line.md#cmdoption-mypy-enable-error-code)로 활성화하면, match 문이 가능한 모든 경우/타입과 매칭되지 않을 때 mypy가 오류를 냅니다.

예:

```python
import enum

class Color(enum.Enum):
    RED = 1
    BLUE = 2

val: Color = Color.RED

# OK without --enable-error-code exhaustive-match
match val:
    case Color.RED:
        print("red")

# With --enable-error-code exhaustive-match
# Error: Match statement has unhandled case for values of type "Literal[Color.BLUE]"
match val:
    case Color.RED:
        print("red")

# OK with or without --enable-error-code exhaustive-match, since all cases are handled
match val:
    case Color.RED:
        print("red")
    case _:
        print("other")
```

## 타입이 없는 데코레이터가 타입이 있는 함수를 사실상 타입 없는 것으로 만들면 오류 [untyped-decorator]

[`--disallow-untyped-decorators`](command_line.md#cmdoption-mypy-disallow-untyped-decorators)로 활성화하면, 타입이 있는 함수를 타입이 없는 데코레이터로 감쌀 때 mypy가 오류를 냅니다(함수에 타입을 지정한 이점이 사실상 사라지기 때문입니다).

예:

```python
def printing_decorator(func):
    def wrapper(*args, **kwds):
        print("Calling", func)
        return func(*args, **kwds)
    return wrapper
# A decorated function.
@printing_decorator  # E: Untyped decorator makes function "add_forty_two" untyped  [untyped-decorator]
def add_forty_two(value: int) -> int:
    return value + 42
```
