<!-- 원문: https://mypy.readthedocs.io/en/stable/error_code_list.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 기본적으로 활성화되는 오류 코드

이 절에서는 mypy가 기본 옵션으로 낼 수 있는 여러 오류 코드를 설명합니다. 오류 코드에 대한 일반적인 문서는 [오류 코드](error_codes.md#error-codes)를 참고하세요. [선택적 검사를 위한 오류 코드](error_code_list2.md#error-codes-optional)에서는 추가로 활성화할 수 있는 오류 코드를 설명합니다.

## 어트리뷰트가 존재하는지 검사 [attr-defined]

Mypy는 점 연산자를 사용할 때 대상 클래스나 모듈에 어트리뷰트가 정의되어 있는지 검사합니다. 이는 어트리뷰트를 가져올 때와 설정할 때 모두 적용됩니다. 새 어트리뷰트는 클래스 본문에서의 할당이나 메서드에서 `self.x`에 대한 할당으로 정의됩니다. 이런 할당은 `attr-defined` 오류를 내지 않습니다.

예:

```python
class Resource:
    def __init__(self, name: str) -> None:
        self.name = name

r = Resource('x')
print(r.name)  # OK
print(r.id)  # Error: "Resource" has no attribute "id"  [attr-defined]
r.id = 5  # Error: "Resource" has no attribute "id"  [attr-defined]
```

이 오류 코드는 `from ... import` 문에서 임포트한 이름이 모듈에 정의되어 있지 않을 때도 생성됩니다(대상 모듈을 찾을 수 있는 한).

```python
# Error: Module "os" has no attribute "non_existent"  [attr-defined]
from os import non_existent
```

누락된 어트리뷰트에 대한 참조에는 `Any` 타입이 주어집니다. 위 예제에서 `non_existent`의 타입은 `Any`가 되며, 이는 오류를 잠재울 때 중요할 수 있습니다.

## 각 유니언 항목에 어트리뷰트가 존재하는지 검사 [union-attr]

유니언 타입인 값의 어트리뷰트에 접근하면, mypy는 그 유니언의 *모든* 타입에 어트리뷰트가 정의되어 있는지 검사합니다. 그렇지 않으면 런타임에 연산이 실패할 수 있습니다. 이는 선택적 타입에도 적용됩니다.

예:

```python
class Cat:
    def sleep(self) -> None: ...
    def miaow(self) -> None: ...

class Dog:
    def sleep(self) -> None: ...
    def follow_me(self) -> None: ...

def func(animal: Cat | Dog) -> None:
    # OK: 'sleep' is defined for both Cat and Dog
    animal.sleep()
    # Error: Item "Cat" of "Cat | Dog" has no attribute "follow_me"  [union-attr]
    animal.follow_me()
```

타입이 mypy가 생각하는 것보다 더 구체적이라는 것을 알고 있다고 mypy에 알리기 위해 `assert isinstance(obj, ClassName)`이나 `assert obj is not None`을 사용하여 이런 오류를 우회할 수 있는 경우가 많습니다.

## 이름이 정의되어 있는지 검사 [name-defined]

Mypy는 이름에 대한 모든 참조에 할당, 함수 정의, 임포트처럼 활성 스코프 안의 대응하는 정의가 있을 것으로 기대합니다. 이를 통해 누락된 정의, 누락된 임포트, 오타를 잡아낼 수 있습니다.

다음 예제는 [`sorted()`](../python/builtins/functions.md#sorted "(in Python v3.15)") 대신 실수로 `sort()`를 호출합니다.

```python
x = sort([3, 2, 4])  # Error: Name "sort" is not defined  [name-defined]
```

## 변수를 정의하기 전에 사용하지 않는지 검사 [used-before-def]

Mypy는 이름이 정의되기 전에 사용되면 오류를 냅니다. name-defined 검사는 정의되지 않은 이름의 문제를 잡아내지만, 변수를 사용한 다음 스코프의 뒤쪽에서 정의하는 경우는 표시하지 않습니다. used-before-def 검사가 그런 경우를 잡아냅니다.

예:

```python
print(x)  # Error: Name "x" is used before definition [used-before-def]
x = 123
```

## 호출의 인자 검사 [call-arg]

Mypy는 인자의 개수와 이름이 호출한 함수와 일치할 것으로 기대합니다. 인자 타입 검사에는 별도의 오류 코드 `arg-type`이 있다는 점에 유의하세요.

예:

```python
def greet(name: str) -> None:
     print('hello', name)

greet('jack')  # OK
greet('jill', 'jack')  # Error: Too many arguments for "greet"  [call-arg]
```

## 인자 타입 검사 [arg-type]

Mypy는 호출의 인자 타입이 호출한 함수의 시그니처(존재하는 경우)에 선언된 인자 타입과 일치하는지 검사합니다.

예:

```python
def first(x: list[int]) -> int:
    return x[0] if x else 0

t = (5, 4)
# Error: Argument 1 to "first" has incompatible type "tuple[int, int]";
#        expected "list[int]"  [arg-type]
print(first(t))
```

## 오버로드된 함수 호출 검사 [call-overload]

오버로드된 함수를 호출하면 mypy는 오버로드 항목의 시그니처 중 하나 이상이 호출의 인자 타입과 일치하는지 검사합니다.

예:

```python
from typing import overload

@overload
def inc_maybe(x: None) -> None: ...

@overload
def inc_maybe(x: int) -> int: ...

def inc_maybe(x: int | None) -> int | None:
     if x is None:
         return None
     else:
         return x + 1

inc_maybe(None)  # OK
inc_maybe(5)  # OK

# Error: No overload variant of "inc_maybe" matches argument type "float"  [call-overload]
inc_maybe(1.2)
```

## 타입의 유효성 검사 [valid-type]

Mypy는 각 타입 어노테이션과 타입을 나타내는 모든 표현식이 유효한 타입인지 검사합니다. 유효한 타입의 예로는 클래스, 유니언 타입, 콜러블 타입, 타입 별칭, 리터럴 타입이 있습니다. 유효하지 않은 타입의 예로는 단독 정수 리터럴, 함수, 변수, 모듈이 있습니다.

다음 예제는 함수 `log`를 타입으로 잘못 사용합니다.

```python
def log(x: object) -> None:
    print('log:', repr(x))

# Error: Function "t.log" is not valid as a type  [valid-type]
def log_all(objs: list[object], f: log) -> None:
    for x in objs:
        f(x)
```

콜러블 객체의 타입으로는 [`Callable`](../python/library/collections.abc.md#collections.abc.Callable "(in Python v3.15)")을 사용할 수 있습니다.

```python
from collections.abc import Callable

# OK
def log_all(objs: list[object], f: Callable[[object], None]) -> None:
    for x in objs:
        f(x)
```

## NoneType을 타입(어노테이션)으로 사용하지 않는지 검사 [nonetype-type]

None의 타입을 어노테이션하는 권장 방법은 None입니다. NoneType도 동등하지만 mypy는 기본적으로 허용하지 않습니다.

```python
from types import NoneType
def f(x: None) -> None:
    reveal_type(x) # note: Revealed type is "None"

# error: NoneType should not be used as a type, please use None instead  [nonetype-type]
def g(x: NoneType) -> None:
    reveal_type(x) # note: Revealed type is "None"

# error: NoneType should not be used as a type, please use None instead  [nonetype-type]
x1: NoneType = None
x2: None = None # OK
```

## 클래스의 메타클래스 유효성 검사 [metaclass]

Mypy는 클래스의 메타클래스가 유효한지 검사합니다. 메타클래스는 `type`의 서브클래스여야 합니다. 또한 클래스 계층에서 일관된 메타클래스가 나와야 합니다. 자세한 내용은 [Python 문서](https://docs.python.org/3.13/reference/datamodel.html#determining-the-appropriate-metaclass)를 참고하세요.

mypy의 메타클래스 검사는 제한적이며 거짓 양성을 낼 수 있다는 점에 유의하세요. [메타클래스 지원의 주의점과 제한 사항](metaclasses.md#limitations)도 참고하세요.

오류가 있는 예:

```python
class GoodMeta(type):
    pass

class BadMeta:
    pass

class A1(metaclass=GoodMeta):  # OK
    pass

class A2(metaclass=BadMeta):  # Error:  Metaclasses not inheriting from "type" are not supported  [metaclass]
    pass
```

## 변수 타입이 불분명하면 어노테이션 요구 [var-annotated]

경우에 따라 mypy는 명시적인 어노테이션 없이 변수의 타입을 추론할 수 없습니다. Mypy는 이를 오류로 취급합니다. 보통 변수를 빈 컬렉션이나 `None`으로 초기화할 때 발생합니다. mypy가 컬렉션 항목 타입을 추론할 수 없으면, 타입에서 추론할 수 없었던 부분을 `Any`로 대체하고 오류를 냅니다.

오류가 있는 예:

```python
class Bundle:
    def __init__(self) -> None:
        # Error: Need type annotation for "items"
        #        (hint: "items: list[<type>] = ...")  [var-annotated]
        self.items = []

reveal_type(Bundle().items)  # list[Any]
```

이를 해결하기 위해 명시적인 어노테이션을 추가합니다.

```python
 class Bundle:
     def __init__(self) -> None:
         self.items: list[str] = []  # OK

reveal_type(Bundle().items)  # list[str]
```

## 재정의의 유효성 검사 [override]

Mypy는 재정의한 메서드나 어트리뷰트가 기반 클래스와 호환되는지 검사합니다. 서브클래스의 메서드는 기반 클래스 메서드가 받는 모든 인자를 받아야 하며, 반환 타입은 기반 클래스의 반환 타입을 준수해야 합니다(리스코프 치환 원칙, Liskov substitution principle).

서브클래스에서 인자 타입은 더 일반적일 수 있습니다(즉, 반공변적으로 달라질 수 있습니다). 반환 타입은 서브클래스에서 좁힐 수 있습니다(즉, 공변적으로 달라질 수 있습니다). 모든 추가 인자에 기본값이 있거나 생략할 수 있다면(예: `*args`) 서브클래스 메서드에 추가 인자를 정의해도 됩니다.

예:

```python
class Base:
    def method(self,
               arg: int) -> int | None:
        ...

class Derived(Base):
    def method(self,
               arg: int | str) -> int:  # OK
        ...

class DerivedBad(Base):
    # Error: Argument 1 of "method" is incompatible with "Base"  [override]
    def method(self,
               arg: bool) -> int:
        ...
```

## 함수가 값을 반환하는지 검사 [return]

함수의 반환 타입이 `None`이 아니면 mypy는 함수가 항상 명시적으로 값을 반환하거나 예외를 발생시킬 것으로 기대합니다. 이는 버그인 경우가 많으므로, 함수의 끝까지 실행이 흘러가서는 안 됩니다.

예:

```python
# Error: Missing return statement  [return]
def show(x: int) -> int:
    print(x)

# Error: Missing return statement  [return]
def pred1(x: int) -> int:
    if x > 0:
        return x - 1

# OK
def pred2(x: int) -> int:
    if x > 0:
        return x - 1
    else:
        raise ValueError('not defined for zero')
```

## 스텁 밖의 함수 본문이 비어 있지 않은지 검사 [empty-body]

이 오류 코드는 `[return]` 코드와 비슷하지만, (사소하지 않은 반환 타입으로 어노테이션된 경우) 본문이 비어 있는 함수와 메서드에 대해서만 생성됩니다. 이런 구분이 존재하는 이유는 추상 메서드나 스텁 파일처럼 일부 문맥에서는 빈 본문이 유효할 수 있기 때문입니다. 또한 이전 버전의 mypy는 본문이 빈 함수를 무조건 허용했으므로, 전용 오류 코드가 있으면 버전 간 호환성이 단순해집니다.

*프로토콜*의 메서드에는 빈 본문이 허용되며, 그런 메서드는 암시적으로 추상으로 간주된다는 점에 유의하세요.

```python
from abc import abstractmethod
from typing import Protocol

class RegularABC:
    @abstractmethod
    def foo(self) -> int:
        pass  # OK
    def bar(self) -> int:
        pass  # Error: Missing return statement  [empty-body]

class Proto(Protocol):
    def bar(self) -> int:
        pass  # OK
```

## 반환값이 호환되는지 검사 [return-value]

Mypy는 반환된 값이 함수의 타입 시그니처와 호환되는지 검사합니다.

예:

```python
def func(x: int) -> str:
    # Error: Incompatible return value type (got "int", expected "str")  [return-value]
    return x + 1
```

## 할당문의 타입 검사 [assignment]

Mypy는 할당된 표현식이 할당 대상(들)과 호환되는지 검사합니다.

예:

```python
class Resource:
    def __init__(self, name: str) -> None:
        self.name = name

r = Resource('A')

r.name = 'B'  # OK

# Error: Incompatible types in assignment (expression has type "int",
#        variable has type "str")  [assignment]
r.name = 5
```

## 할당 대상이 메서드가 아닌지 검사 [method-assign]

일반적으로 클래스 객체나 인스턴스의 메서드에 할당하는 것(이른바 몽키 패치)은 타입 측면에서 모호합니다. Python의 정적 타입 시스템은 바인딩된 콜러블 타입과 바인딩되지 않은 콜러블 타입의 차이를 표현할 수 없기 때문입니다. 다음 예를 살펴보세요.

```python
class A:
    def f(self) -> None: pass
    def g(self) -> None: pass

def h(self: A) -> None: pass

A.f = h  # Type of h is Callable[[A], None]
A().f()  # This works
A.f = A().g  # Type of A().g is Callable[[], None]
A().f()  # ...but this also works at runtime
```

모호함을 막기 위해 mypy는 기본적으로 두 할당을 모두 표시합니다. 이 오류 코드를 비활성화하면 mypy는 모든 메서드 할당에서 할당된 값을 바인딩되지 않은 것으로 취급하므로, 두 번째 할당만 여전히 오류를 냅니다.

참고

이 오류 코드는 더 일반적인 `[assignment]` 코드의 하위 코드입니다.

## 타입 변수 값 검사 [type-var]

Mypy는 타입 변수의 값이 값 제약이나 상한 타입과 호환되는지 검사합니다.

예(Python 3.12 구문):

```python
def add[T1: (int, float)](x: T1, y: T1) -> T1:
    return x + y

add(4, 5.5)  # OK

# Error: Value of type variable "T1" of "add" cannot be "str"  [type-var]
add('x', 'y')
```

## 여러 연산자의 사용 검사 [operator]

Mypy는 피연산자가 `+`나 `~` 같은 이항 또는 단항 연산을 지원하는지 검사합니다. 인덱싱 연산은 매우 흔하므로 자체 오류 코드 `index`가 있습니다(아래 참고).

예:

```python
# Error: Unsupported operand types for + ("int" and "str")  [operator]
1 + 'x'
```

## 인덱싱 연산 검사 [index]

Mypy는 `x[y]` 같은 인덱싱 연산에서 인덱싱되는 값이 인덱싱을 지원하는지, 인덱스 표현식이 유효한 타입을 갖는지 검사합니다.

예:

```python
a = {'x': 1, 'y': 2}

a['x']  # OK

# Error: Invalid index type "int" for "dict[str, int]"; expected type "str"  [index]
print(a[1])

# Error: Invalid index type "bytes" for "dict[str, int]"; expected type "str"  [index]
a[b'x'] = 4
```

## 리스트 항목 검사 [list-item]

`[item, ...]`을 사용하여 리스트를 만들 때 mypy는 각 항목이 주변 문맥에서 추론된 리스트 타입과 호환되는지 검사합니다.

예:

```python
# Error: List item 0 has incompatible type "int"; expected "str"  [list-item]
a: list[str] = [0]
```

## 딕셔너리 항목 검사 [dict-item]

`{key: value, ...}`나 `dict(key=value, ...)`를 사용하여 딕셔너리를 만들 때 mypy는 각 키와 값이 주변 문맥에서 추론된 딕셔너리 타입과 호환되는지 검사합니다.

예:

```python
# Error: Dict entry 0 has incompatible type "str": "str"; expected "str": "int"  [dict-item]
d: dict[str, int] = {'key': 'value'}
```

## TypedDict 항목 검사 [typeddict-item]

TypedDict 객체를 만들 때 mypy는 각 키와 값이 주변 문맥에서 추론된 TypedDict 타입과 호환되는지 검사합니다.

TypedDict 항목을 가져올 때 mypy는 키가 존재하는지 검사합니다. TypedDict에 할당할 때는 키와 값이 모두 유효한지 검사합니다.

예:

```python
from typing import TypedDict

class Point(TypedDict):
    x: int
    y: int

# Error: Incompatible types (expression has type "float",
#        TypedDict item "x" has type "int")  [typeddict-item]
p: Point = {'x': 1.2, 'y': 4}
```

## TypedDict 키 검사 [typeddict-unknown-key]

TypedDict 객체를 만들 때 mypy는 유효하지 않은 키와 철자 오류를 잡기 위해 정의에 알 수 없는 키가 있는지 검사합니다. 반면 앞서 만든 추가 키가 있는 TypedDict 값을 함수에 인자로 넘길 때는 오류를 내지 않습니다. TypedDict 값은 구조적 서브타이핑(“정적 덕 타이핑”)을 지원하며, 키는 생성 시점에 검증되었다고 가정하기 때문입니다. 예:

```python
from typing import TypedDict

class Point(TypedDict):
    x: int
    y: int

class Point3D(Point):
    z: int

def add_x_coordinates(a: Point, b: Point) -> int:
    return a["x"] + b["x"]

a: Point = {"x": 1, "y": 4}
b: Point3D = {"x": 2, "y": 5, "z": 6}

add_x_coordinates(a, b)  # OK

# Error: Extra key "z" for TypedDict "Point"  [typeddict-unknown-key]
add_x_coordinates(a, {"x": 1, "y": 4, "z": 5})
```

알 수 없는 키를 사용하여 TypedDict 항목을 설정하는 것도 철자 오류일 수 있으므로 이 오류를 냅니다.

```python
a: Point = {"x": 1, "y": 2}
# Error: Extra key "z" for TypedDict "Point"  [typeddict-unknown-key]
a["z"] = 3
```

알 수 없는 키를 읽으면 더 일반적이고 심각한 `typeddict-item` 오류가 생성되며, 이는 런타임에 예외로 이어질 가능성이 높습니다.

```python
a: Point = {"x": 1, "y": 2}
# Error: TypedDict "Point" has no key "z"  [typeddict-item]
_ = a["z"]
```

참고

이 오류 코드는 더 넓은 `[typeddict-item]` 코드의 하위 코드입니다.

## 대상의 타입을 알고 있는지 검사 [has-type]

Mypy는 참조된 변수의 타입을 아직 추론하지 못했을 때 때때로 오류를 냅니다. 소스 파일의 뒤쪽에서 초기화되는 변수에 대한 참조나, 임포트 순환을 이루는 모듈 사이의 참조에서 발생할 수 있습니다. 이런 경우 참조는 암시적으로 `Any` 타입을 갖게 됩니다.

다음 예제에서 `x`와 `y`의 정의는 순환적입니다.

```python
class Problem:
    def set_x(self) -> None:
        # Error: Cannot determine type of "y"  [has-type]
        self.x = self.y

    def set_y(self) -> None:
        self.y = self.x
```

이 오류를 우회하려면 대상 변수나 어트리뷰트에 명시적인 타입 어노테이션을 추가하면 됩니다. 때로는 소스 파일에서 변수의 정의가 변수에 대한 참조보다 앞에 오도록 코드를 재구성할 수도 있습니다. 순환 임포트를 푸는 것도 도움이 될 수 있습니다.

문제를 우회하기 위해 `y` 어트리뷰트에 명시적인 어노테이션을 추가합니다.

```python
class Problem:
    def set_x(self) -> None:
        self.x = self.y  # OK

    def set_y(self) -> None:
        self.y: int = self.x  # Added annotation here
```

## 임포트 문제 검사 [import]

Mypy는 import 문을 해석할 수 없으면 오류를 냅니다. 이는 import-not-found와 import-untyped의 상위 오류 코드입니다.

이런 오류를 우회하는 방법은 [누락된 임포트](running_mypy.md#ignore-missing-imports)를 참고하세요.

## 임포트 대상을 찾을 수 있는지 검사 [import-not-found]

Mypy는 임포트된 모듈의 소스 코드나 스텁 파일을 찾을 수 없으면 오류를 냅니다.

예:

```python
# Error: Cannot find implementation or library stub for module named "m0dule_with_typo"  [import-not-found]
import m0dule_with_typo
```

이런 오류를 우회하는 방법은 [누락된 임포트](running_mypy.md#ignore-missing-imports)를 참고하세요.

## 임포트 대상을 찾을 수 있는지 검사 [import-untyped]

Mypy는 임포트된 모듈의 소스 코드를 찾을 수 있지만, 그 모듈이 ([PEP 561](installed_packages.md#installed-packages)을 통해) 타입 어노테이션을 제공하지 않으면 오류를 냅니다.

예:

```python
# Error: Library stubs not installed for "bs4"  [import-untyped]
import bs4
# Error: Skipping analyzing "no_py_typed": module is installed, but missing library stubs or py.typed marker  [import-untyped]
import no_py_typed
```

경우에 따라 적절한 스텁 패키지를 설치하여 이런 오류를 고칠 수 있습니다. 자세한 내용은 [누락된 임포트](running_mypy.md#ignore-missing-imports)를 참고하세요.

## 각 이름이 한 번만 정의되는지 검사 [no-redef]

같은 네임스페이스에 한 이름의 정의가 여러 개 있으면 mypy가 오류를 낼 수 있습니다. 두 번째 정의가 첫 번째 정의를 덮어쓸 수 있으므로 이는 오류인 경우가 많기 때문입니다. 또한 mypy는 참조가 첫 번째 정의를 가리키는지 두 번째 정의를 가리키는지 판단할 수 없는 경우가 많으며, 이는 타입 검사의 정확성을 해칩니다.

이 오류를 잠재우면, 정의된 이름에 대한 모든 참조는 *첫 번째* 정의를 가리킵니다.

예:

```python
class A:
    def __init__(self, x: int) -> None: ...

class A:  # Error: Name "A" already defined on line 1  [no-redef]
    def __init__(self, x: str) -> None: ...

# Error: Argument 1 to "A" has incompatible type "str"; expected "int"
#        (the first definition wins!)
A('x')
```

## 호출한 함수가 값을 반환하는지 검사 [func-returns-value]

반환 타입이 `None`인 함수를 호출하고 반환값을 무시하지 않으면 mypy가 오류를 보고합니다. 이는 (항상 그런 것은 아니지만) 보통 프로그래밍 오류이기 때문입니다.

다음 예제에서 `f`가 `None`을 반환하므로 `if f()` 검사는 항상 거짓입니다.

```python
def f() -> None:
    ...

# OK: we don't do anything with the return value
f()

# Error: "f" does not return a value (it only ever returns None)  [func-returns-value]
if f():
     print("not false")
```

## 추상 클래스의 인스턴스화 검사 [abstract]

추상 베이스 클래스(ABC)를 인스턴스화하려고 하면 mypy가 오류를 냅니다. 추상 베이스 클래스는 추상 메서드나 어트리뷰트가 하나 이상 있는 클래스입니다. ([`abc`](../python/library/abc.md#module-abc "(in Python v3.15)") 모듈 문서도 참고하세요)

때로는 구현하지 않은 추상 메서드 때문에 클래스가 의도치 않게 추상이 되기도 합니다. 이런 경우 클래스를 구상 클래스(추상이 아닌 클래스)로 만들려면 그 메서드의 구현을 제공해야 합니다.

예:

```python
from abc import ABCMeta, abstractmethod

class Persistent(metaclass=ABCMeta):
    @abstractmethod
    def save(self) -> None: ...

class Thing(Persistent):
    def __init__(self) -> None:
        ...

    ...  # No "save" method

# Error: Cannot instantiate abstract class "Thing" with abstract attribute "save"  [abstract]
t = Thing()
```

## 추상 타입 객체 타입의 안전한 처리 [type-abstract]

Mypy는 `t`가 추상이 아닌지 알 수 없더라도 `type[t]` 타입의 타입 객체를 인스턴스화(호출)하는 것을 항상 허용합니다. 객체 팩토리(사용자 정의 생성자) 역할을 하는 함수를 만드는 것은 흔한 패턴이기 때문입니다. 따라서 위 절에서 설명한 문제를 막기 위해, `type[t]`가 기대되는 곳에 추상 타입 객체를 넘기면 mypy가 오류를 냅니다. 예(Python 3.12 구문):

```python
from abc import ABCMeta, abstractmethod

class Config(metaclass=ABCMeta):
    @abstractmethod
    def get_value(self, attr: str) -> str: ...

def make_many[T](typ: type[T], n: int) -> list[T]:
    return [typ() for _ in range(n)]  # This will raise if typ is abstract

# Error: Only concrete class can be given where "type[Config]" is expected [type-abstract]
make_many(Config, 5)
```

## super를 통한 추상 메서드 호출이 유효한지 검사 [safe-super]

추상 메서드에는 기본 구현이 없는 경우가 많습니다. 즉, 본문이 그냥 비어 있습니다. 서브클래스에서 `super()`를 통해 그런 메서드를 호출하면 런타임 오류가 발생하므로 mypy는 이를 막습니다.

```python
from abc import abstractmethod
class Base:
    @abstractmethod
    def foo(self) -> int: ...
class Sub(Base):
    def foo(self) -> int:
        return super().foo() + 1  # error: Call to abstract method "foo" of "Base" with
                                  # trivial body via super() is unsafe  [safe-super]
Sub().foo()  # This will crash at runtime.
```

Mypy는 다음을 사소한 본문으로 간주합니다: `pass` 문, 리터럴 줄임표 `...`, 독스트링, `raise NotImplementedError` 문.

## NewType의 대상 검사 [valid-newtype]

[`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)") 정의의 대상은 클래스 타입이어야 합니다. 유니언 타입, `Any`, 그 밖의 여러 특수 타입일 수 없습니다.

mypy가 소스를 찾을 수 없는 모듈에서 대상을 임포트한 경우에도 이 오류가 날 수 있습니다. mypy는 그런 정의를 모두 `Any` 타입의 값으로 취급하기 때문입니다. 예:

```python
from typing import NewType

# The source for "acme" is not available for mypy
from acme import Entity  # type: ignore

# Error: Argument 2 to NewType(...) must be subclassable (got "Any")  [valid-newtype]
UserEntity = NewType('UserEntity', Entity)
```

문제를 우회하려면 mypy가 `acme`의 소스에 접근할 수 있게 하거나 모듈의 스텁 파일을 만들면 됩니다. 자세한 내용은 [누락된 임포트](running_mypy.md#ignore-missing-imports)를 참고하세요.

## __exit__의 반환 타입 검사 [exit-return]

mypy가 [`__exit__`](../python/reference/datamodel.md#object.__exit__ "(in Python v3.15)")가 항상 `False`를 반환한다고 판단할 수 있으면, 반환 타입이 `bool`이 *아닌지* 검사합니다. 반환 타입의 불리언 값은 mypy가 `with` 문 뒤의 어떤 줄에 도달할 수 있다고 생각하는지에 영향을 줍니다. `True`를 반환할 수 있는 [`__exit__`](../python/reference/datamodel.md#object.__exit__ "(in Python v3.15)") 메서드는 예외를 삼킬 수 있기 때문입니다. 부정확한 반환 타입은 `with` 문 근처에서 영문을 알기 어려운 오류가 보고되는 결과로 이어질 수 있습니다.

이를 고치려면 반환 타입으로 `typing.Literal[False]`나 `None`을 사용하세요. 이 문맥에서 `None`을 반환하는 것은 `False`를 반환하는 것과 동등합니다. 둘 다 거짓 값으로 취급되기 때문입니다.

예:

```python
class MyContext:
    ...
    def __exit__(self, exc, value, tb) -> bool:  # Error
        print('exit')
        return False
```

이는 mypy에서 다음 출력을 냅니다.

```text
example.py:3: error: "bool" is invalid as return type for "__exit__" that always returns False
example.py:3: note: Use "typing_extensions.Literal[False]" as the return type or change it to
    "None"
example.py:3: note: If return type of "__exit__" implies that it may return True, the context
    manager may swallow exceptions
```

`Literal[False]`를 사용하여 오류를 고칠 수 있습니다.

```python
from typing import Literal

class MyContext:
    ...
    def __exit__(self, exc, value, tb) -> Literal[False]:  # OK
        print('exit')
        return False
```

`None`을 사용할 수도 있습니다.

```python
class MyContext:
    ...
    def __exit__(self, exc, value, tb) -> None:  # Also OK
        print('exit')
```

## 이름이 일관적인지 검사 [name-match]

호출 기반 구문을 사용할 때 네임드 튜플이나 TypedDict의 정의는 이름이 일관되어야 합니다. 예:

```python
from typing import NamedTuple

# Error: First argument to namedtuple() should be "Point2D", not "Point"
Point2D = NamedTuple("Point", [("x", int), ("y", int)])
```

## 리터럴이 기대되는 곳에 사용되는지 검사 [literal-required]

정적 타입 검사를 위해 (문자열) 리터럴 값만 기대되는 곳이 있습니다. 예를 들어 `TypedDict` 키나 `__match_args__` 항목이 그렇습니다. 그런 문맥에서 값이 `str`인 변수를 제공하면 오류가 발생합니다. 많은 경우 `Final`이나 `Literal` 변수도 사용할 수 있다는 점에 유의하세요. 예:

```python
from typing import Final, Literal, TypedDict

class Point(TypedDict):
    x: int
    y: int

def test(p: Point) -> None:
    X: Final = "x"
    p[X]  # OK

    Y: Literal["y"] = "y"
    p[Y]  # OK

    key = "x"  # Inferred type of key is `str`
    # Error: TypedDict key must be a string literal;
    #   expected one of ("x", "y")  [literal-required]
    p[key]
```

## 오버로드된 함수에 구현이 있는지 검사 [no-overload-impl]

스텁 파일 밖의 오버로드된 함수 뒤에는 오버로드되지 않은 구현이 와야 합니다.

```python
from typing import overload

@overload
def func(value: int) -> int:
    ...

@overload
def func(value: str) -> str:
    ...

# presence of required function below is checked
def func(value):
    pass  # actual implementation
```

## 코루틴 반환값을 사용하는지 검사 [unused-coroutine]

Mypy는 async def 함수의 반환값이 무시되지 않도록 합니다. 호출 지점에서 코루틴이 실행되지 않으므로 이는 보통 프로그래밍 오류이기 때문입니다.

```python
async def f() -> None:
    ...

async def g() -> None:
    f()  # Error: missing await
    await f()  # OK
```

결과를 달리 사용하지 않는 임시 변수에 할당하여 이 오류를 우회할 수 있습니다.

```python
_ = f()  # No error
```

## 최상위 await 표현식에 대해 경고 [top-level-await]

이 오류 코드는 일반적인 `[syntax]` 오류와 별개입니다. 일부 환경(예: IPython)에서는 최상위 `await`가 허용되기 때문입니다. 그런 환경에서는 사용자가 `--disable-error-code=top-level-await`를 사용하고 싶을 수 있으며, 이렇게 하면 `await`의 다른 잘못된 사용에 대해서는 여전히 오류를 받을 수 있습니다. 예를 들면 다음과 같습니다.

```python
async def f() -> None:
    ...

top = await f()  # Error: "await" outside function  [top-level-await]
```

## 코루틴 밖에서 사용된 await 표현식에 대해 경고 [await-not-async]

`await`는 코루틴 안에서 사용해야 합니다.

```python
async def f() -> None:
    ...

def g() -> None:
    await f()  # Error: "await" outside coroutine ("async def")  [await-not-async]
```

## assert_type의 타입 검사 [assert-type]

`assert_type`에 넘긴 표현식의 추론된 타입은 제공된 타입과 일치해야 합니다.

```python
from typing_extensions import assert_type

assert_type([1], list[int])  # OK

assert_type([1], list[str])  # Error
```

## 함수를 불리언 문맥에서 사용하지 않는지 검사 [truthy-function]

함수는 불리언 문맥에서 항상 참으로 평가됩니다.

```python
def f():
    ...

if f:  # Error: Function "Callable[[], Any]" could always be true in boolean context  [truthy-function]
    pass
```

## 문자열 포매팅/보간이 타입 안전한지 검사 [str-format]

Mypy는 f-문자열, `str.format()` 호출, `%` 보간이 유효한지 검사합니다(해당 템플릿이 리터럴 문자열인 경우). 여기에는 치환의 개수와 타입 검사가 포함됩니다. 예를 들면 다음과 같습니다.

```python
# Error: Cannot find replacement for positional format specifier 1 [str-format]
"{} and {}".format("spam")
"{} and {}".format("spam", "eggs")  # OK
# Error: Not all arguments converted during string formatting [str-format]
"{} and {}".format("spam", "eggs", "cheese")

# Error: Incompatible types in string interpolation
# (expression has type "float", placeholder has type "int") [str-format]
"{:d}".format(3.14)
```

## 암시적인 bytes 강제 변환 검사 [str-bytes-safe]

bytes 객체가 예상하지 못한 방식으로 문자열로 변환될 수 있는 경우에 대해 경고합니다.

```python
b = b"abc"

# Error: If x = b'abc' then f"{x}" or "{}".format(x) produces "b'abc'", not "abc".
# If this is desired behavior, use f"{x!r}" or "{!r}".format(x).
# Otherwise, decode the bytes [str-bytes-safe]
print(f"The alphabet starts with {b}")

# Okay
print(f"The alphabet starts with {b!r}")  # The alphabet starts with b'abc'
print(f"The alphabet starts with {b.decode('utf-8')}")  # The alphabet starts with abc
```

## `str`을 언패킹하지 않는지 검사 [str-unpack]

`str`이 이터러블이라는 점은 때때로, 특히 할당에서 언패킹할 때 뜻밖일 수 있습니다.

예:

```python
def print_dict(d: dict[str, str]) -> int:
    # We meant to do d.items(), but instead we're unpacking the str keys of d

    # Error: Unpacking a string is disallowed
    for k, v in d:
        print(k, v)
```

## 오버로드된 함수가 겹치지 않는지 검사 [overload-overlap]

여러 `@overload` 변형이 잠재적으로 안전하지 않은 방식으로 겹치면 경고합니다. 이는 다음과 같은 상황을 막아 줍니다.

```python
from typing import overload

class A: ...
class B(A): ...

@overload
def foo(x: B) -> int: ...  # Error: Overloaded function signatures 1 and 2 overlap with incompatible return types  [overload-overlap]
@overload
def foo(x: A) -> str: ...
def foo(x): ...

def takes_a(a: A) -> str:
    return foo(a)

a: A = B()
value = takes_a(a)
# mypy will think that value is a str, but it could actually be an int
reveal_type(value) # Revealed type is "builtins.str"
```

이 오류를 무시하는 경우에도 mypy는 보통 여전히 기대하는 타입을 추론한다는 점에 유의하세요.

자세한 설명은 [오버로딩](more_types.md#function-overloading)을 참고하세요.

## 일치할 수 없는 오버로드 시그니처 검사 [overload-cannot-match]

앞선 오버로드의 시그니처가 더 넓어서 어떤 `@overload` 변형이 결코 일치할 수 없으면 경고합니다. 예를 들어 두 오버로드가 같은 매개변수를 받고, 첫 번째 오버로드의 각 매개변수가 두 번째 오버로드의 해당 매개변수와 같은 타입이거나 더 넓은 타입일 때 발생할 수 있습니다.

예:

```python
from typing import overload, Union

@overload
def process(response1: object, response2: object) -> object:
    ...
@overload
def process(response1: int, response2: int) -> int: # E: Overloaded function signature 2 will never be matched: signature 1's parameter type(s) are the same or broader  [overload-cannot-match]
    ...

def process(response1: object, response2: object) -> object:
    return response1 + response2
```

## 검사하지 않은 함수의 어노테이션에 대해 알림 [annotation-unchecked]

때로는 사용자가 실수로 함수의 어노테이션을 빠뜨릴 수 있으며, 그러면 mypy는 이 함수의 본문을 검사하지 않습니다([`--check-untyped-defs`](command_line.md#cmdoption-mypy-check-untyped-defs)나 [`--disallow-untyped-defs`](command_line.md#cmdoption-mypy-disallow-untyped-defs)를 사용하지 않는 한). 이런 상황을 알아차리지 못하고 지나가지 않도록, 검사하지 않은 함수에 타입 어노테이션이 있으면 mypy가 참고를 표시합니다.

```python
def test_assignment():  # "-> None" return annotation is missing
    # Note: By default the bodies of untyped functions are not checked,
    # consider using --check-untyped-defs [annotation-unchecked]
    x: int = "no way"
```

이런 동작은 [**PEP 484**](https://peps.python.org/pep-0484/)에 명세되어 있으므로 mypy는 여전히 반환 코드 `0`으로 종료한다는 점에 유의하세요.

## property 앞의 데코레이터는 지원되지 않음 [prop-decorator]

Mypy는 아직 property 데코레이터 앞에 오는 데코레이터의 분석을 지원하지 않습니다. 데코레이터가 프로퍼티의 선언된 타입을 보존하지 않으면 mypy는 선언의 올바른 타입을 추론하지 못합니다. 데코레이터를 `@property` 데코레이터 뒤로 옮길 수 없다면 type ignore 주석을 사용해야 합니다.

```python
class MyClass:
    @special  # type: ignore[prop-decorator]
    @property
    def magic(self) -> str:
        return "xyzzy"
```

참고

하위 호환성을 위해 이 오류 코드는 일반적인 `[misc]` 코드의 하위 코드입니다.

## 구문 오류 보고 [syntax]

검사하는 코드가 구문적으로 유효하지 않으면 mypy가 구문 오류를 냅니다. 전부는 아니지만 대부분의 구문 오류는 *차단 오류(blocking error)*이며, `# type: ignore` 주석으로 무시할 수 없습니다.

## TypedDict의 ReadOnly 키가 변경됨 [typeddict-readonly-mutated]

다음 예를 살펴보세요.

```python
from datetime import datetime
from typing import TypedDict
from typing_extensions import ReadOnly

class User(TypedDict):
    username: ReadOnly[str]
    last_active: datetime

user: User = {'username': 'foobar', 'last_active': datetime.now()}
user['last_active'] = datetime.now()  # ok
user['username'] = 'other'  # error: ReadOnly TypedDict key "key" TypedDict is mutated  [typeddict-readonly-mutated]
```

[PEP 705](https://peps.python.org/pep-0705)는 `TypedDict` 객체에서 `ReadOnly` 특수 형식이 작동하는 방식을 명세합니다.

## `TypeIs`가 타입을 좁히는지 검사 [narrowed-type-not-subtype]

[**PEP 742**](https://peps.python.org/pep-0742/)는 `TypeIs`를 사용할 때 좁혀진 타입이 원래 타입의 서브타입이어야 한다고 요구합니다.

```python
from typing_extensions import TypeIs

def f(x: int) -> TypeIs[str]:  # Error, str is not a subtype of int
    ...

def g(x: object) -> TypeIs[str]:  # OK
    ...
```

## TypeForm이 기대되는 문맥에 문자열이 나타남 [maybe-unrecognized-str-typeform]

TypeForm 리터럴에는 문자열 어노테이션이 들어갈 수 있습니다.

```python
typx1: TypeForm = str | None
typx2: TypeForm = 'str | None'  # OK
typx3: TypeForm = 'str' | None  # OK
```

그러나 문자열 어노테이션이 들어 있는 TypeForm 리터럴은 다음 위치에서만 mypy가 인식할 수 있습니다.

```python
typx_var: TypeForm = 'str | None'  # assignment r-value

def func(typx_param: TypeForm) -> TypeForm:
    return 'str | None'  # returned expression

func('str | None')  # callable's argument
```

TypeForm이 기대되는 다른 위치에서 문자열 어노테이션을 사용하려고 하면, `TypeForm`이 더 적절하더라도 문자열 값은 항상 `str`로 취급되고 이 오류 코드가 생성됩니다.

```python
# Error: TypeForm containing a string annotation cannot be recognized here. Surround with TypeForm(...) to recognize.  [maybe-unrecognized-str-typeform]
# Error: List item 0 has incompatible type "str"; expected "TypeForm[Any]"  [list-item]
list_of_typx: list[TypeForm] = ['str | None', float]
```

전체 타입을 `TypeForm(...)`으로 감싸서 오류를 고치세요.

```python
list_of_typx: list[TypeForm] = [TypeForm('str | None'), float]  # OK
```

마찬가지로 TypeForm이 기대되는 위치에서 문자열 리터럴을 사용하려고 하면 이 오류 코드가 생성됩니다.

```python
dict_of_typx = {'str_or_none': TypeForm(str | None)}
# Error: TypeForm containing a string annotation cannot be recognized here. Surround with TypeForm(...) to recognize.  [maybe-unrecognized-str-typeform]
list_of_typx: list[TypeForm] = [dict_of_typx['str_or_none']]
```

문자열 리터럴이 있는 줄에 `# type: ignore[maybe-unrecognized-str-typeform]`을 추가하여 오류를 고치세요.

```python
dict_of_typx = {'str_or_none': TypeForm(str | None)}
list_of_typx: list[TypeForm] = [dict_of_typx['str_or_none']]  # type: ignore[maybe-unrecognized-str-typeform]
```

## 성능상의 이유로 건너뛴 검사 [performance-limit]

Mypy는 과도한 타입 검사 시간을 피하기 위해 검사를 제한하거나 건너뛸 때 이 오류를 보고합니다. 그 결과 일부 오류가 탐지되지 않을 수 있습니다.

예를 들어 함수에 `@overload` 변형이 50개 이상 있으면 mypy는 겹침을 비교하는 변형의 수를 제한합니다.

## 기타 검사 [misc]

Mypy는 특정 오류 코드가 없는, 덜 흔하게 실패하는 다른 검사를 많이 수행합니다. 이런 검사는 `misc` 오류 코드를 사용합니다. 서로 관련 없는 여러 오류에 사용된다는 점을 제외하면 `misc` 오류 코드는 특별하지 않습니다. 예를 들어 `# type: ignore[misc]` 주석을 사용하여 이 범주의 모든 오류를 무시할 수 있습니다. 이런 오류는 흔하지 않을 것으로 예상되므로, 한 줄에서 `misc` 코드의 *서로 다른* 오류 두 개를 볼 가능성은 낮습니다. 물론 가끔은 일어날 수 있습니다.

참고

앞으로의 mypy 버전에서는 현재 `misc` 오류 코드를 사용하는 일부 오류에 새로운 오류 코드를 추가할 가능성이 높습니다.
