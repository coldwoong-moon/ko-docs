<!-- 원문: https://mypy.readthedocs.io/en/stable/dynamic_typing.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 동적 타입 코드

[동적 타이핑과 정적 타이핑](getting_started.md#getting-started-dynamic-vs-static)에서 명시적인 타입 어노테이션이 없는 함수의 본문은 “동적 타입”이며 mypy가 검사하지 않는다고 설명했습니다. 이 절에서는 그것이 무슨 뜻인지, 그리고 동적 타이핑을 더 세밀하게 활성화하는 방법은 무엇인지 조금 더 이야기합니다.

코드가 너무 마법 같아서 mypy가 이해할 수 없는 경우, 변수나 매개변수에 명시적으로 `Any` 타입을 주어 동적 타입으로 만들 수 있습니다. Mypy는 `Any` 타입의 값으로 기본적으로 무엇이든 하도록 허용합니다. `Any` 타입의 값을 어떤 타입의 변수에든 할당하는 것(또는 그 반대)도 포함됩니다.

```python
from typing import Any

num = 1         # Statically typed (inferred to be int)
num = 'x'       # error: Incompatible types in assignment (expression has type "str", variable has type "int")

dyn: Any = 1    # Dynamically typed (type Any)
dyn = 'x'       # OK

num = dyn       # No error, mypy will let you assign a value of type Any to any variable
num += 1        # Oops, mypy still thinks num is an int
```

`Any`는 타입 검사를 국소적으로 비활성화하는 방법이라고 생각할 수 있습니다. 타입 검사기를 조용히 시키는 다른 방법은 [타입 오류 잠재우기](type_inference_and_annotations.md#silencing-type-errors)를 참고하세요.

## Any 값에 대한 연산

`Any` 타입의 값으로는 무엇이든 할 수 있으며, 타입 검사기는 불평하지 않습니다.

```python
def f(x: Any) -> int:
    # All of these are valid!
    x.foobar(1, y=2)
    print(x[3] + 'f')
    if x:
        x.z = x(2)
    open(x).read()
    return x
```

mypy는 더 정밀한 결과 타입을 추론할 수 없으므로, `Any` 값에서 파생된 값도 보통 암시적으로 `Any` 타입을 가집니다. 예를 들어 `Any` 값의 어트리뷰트를 가져오거나 `Any` 값을 호출하면 결과는 `Any`입니다.

```python
def f(x: Any) -> None:
    y = x.foo()
    reveal_type(y)  # Revealed type is "Any"
    z = y.bar("mypy will let you do anything to y")
    reveal_type(z)  # Revealed type is "Any"
```

주의하지 않으면 `Any` 타입이 프로그램 전체로 전파되어 타입 검사의 효과를 떨어뜨릴 수 있습니다.

어노테이션이 없는 함수 매개변수도 암시적으로 `Any`입니다.

```python
def f(x) -> None:
    reveal_type(x)  # Revealed type is "Any"
    x.can.do["anything", x]("wants", 2)
```

[`--disallow-untyped-defs`](command_line.md#cmdoption-mypy-disallow-untyped-defs) 플래그를 사용하면 타입이 없는 함수 매개변수에 대해 mypy가 경고하게 할 수 있습니다.

타입 매개변수가 없는 제네릭 타입은 그 매개변수를 암시적으로 `Any`로 취급합니다.

```python
def f(x: list) -> None:
    reveal_type(x)        # Revealed type is "builtins.list[Any]"
    reveal_type(x[0])     # Revealed type is "Any"
    x[0].anything_goes()  # OK
```

[`--disallow-any-generics`](command_line.md#cmdoption-mypy-disallow-any-generics) 플래그를 사용하면 누락된 제네릭 매개변수에 대해 mypy가 경고하게 할 수 있습니다.

마지막으로, 프로그램에 `Any` 타입이 새어 들어오는 또 다른 주요 원인은 mypy가 알지 못하는 서드 파티 라이브러리입니다. [`--ignore-missing-imports`](command_line.md#cmdoption-mypy-ignore-missing-imports) 플래그를 사용할 때 특히 그렇습니다. 자세한 내용은 [누락된 임포트](running_mypy.md#fix-missing-imports)를 참고하세요.

## Any와 object 비교

[`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입도 임의 타입의 인스턴스를 값으로 가질 수 있는 타입입니다. `Any`와 달리 [`object`](../python/builtins/functions.md#object "(in Python v3.15)")는 일반적인 정적 타입이며(Java의 `Object`와 비슷합니다), [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 값에는 *모든* 타입에 유효한 연산만 허용됩니다. 다음은 모두 유효합니다.

```python
def f(o: object) -> None:
    if o:
        print(o)
    print(isinstance(o, int))
    o = 2
    o = 'foo'
```

그러나 다음은 모든 객체가 지원하는 연산이 아니므로 오류로 표시됩니다.

```python
def f(o: object) -> None:
    o.foo()       # Error!
    o + 2         # Error!
    open(o)       # Error!
    n: int = 1
    n = o         # Error!
```

[`object`](../python/builtins/functions.md#object "(in Python v3.15)")와 `Any` 중 무엇을 사용해야 할지 모르겠다면 [`object`](../python/builtins/functions.md#object "(in Python v3.15)")를 사용하고, 타입 검사기가 불평할 때만 `Any`로 바꾸세요.

여러 가지 [타입 좁히기](type_narrowing.md#type-narrowing) 기법을 사용하여 [`object`](../python/builtins/functions.md#object "(in Python v3.15)")를 `int` 같은 더 구체적인 타입(서브타입)으로 좁힐 수 있습니다. 동적 타입 값(`Any` 타입의 값)에는 타입 좁히기가 필요하지 않습니다.
