<!-- 원문: https://mypy.readthedocs.io/en/stable/common_issues.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 흔한 문제와 해결책

이 절에서는 정적 타이핑을 사용하기 위해 코드를 수정해야 하는 경우의 예와, mypy가 예상대로 작동하지 않을 때 문제를 우회하는 방법을 소개합니다. 정적 타입 코드는 (타입 어노테이션을 제외하면) 일반 Python 코드와 똑같은 경우가 많지만, 때로는 조금 다르게 작성해야 합니다.

## 명백히 잘못된 코드에 오류가 보고되지 않음

명백히 잘못된 코드가 오류로 표시되지 않는 데는 흔한 이유가 몇 가지 있습니다.

**오류가 있는 함수에 어노테이션이 없습니다.**

(인자에도 반환 타입에도) 어노테이션이 전혀 없는 함수는 타입 검사되지 않으며, 아주 노골적인 타입 오류(예: `2 + 'a'`)도 조용히 통과합니다. 해결책은 어노테이션을 추가하는 것입니다. 그럴 수 없다면 [`--check-untyped-defs`](command_line.md#cmdoption-mypy-check-untyped-defs)를 사용하여 어노테이션 없는 함수를 검사할 수 있습니다.

예:

```python
def foo(a):
    return '(' + a.split() + ')'  # No error!
```

`a.split()`은 “명백히” 리스트인데도(작성자는 아마 `a.strip()`을 의도했을 것입니다) 오류가 나오지 않습니다. 어노테이션을 추가하면 오류가 보고됩니다.

```python
def foo(a: str) -> str:
    return '(' + a.split() + ')'
# error: Unsupported operand types for + ("str" and "list[str]")
```

어떤 타입을 추가해야 할지 모르면 `Any`를 사용할 수 있지만 다음에 주의하세요.

**관련된 값 중 하나의 타입이 ‘Any’입니다.**

위 예제를 확장하여 `a`의 어노테이션을 빼면 오류가 나오지 않습니다.

```python
def foo(a) -> str:
    return '(' + a.split() + ')'  # No error!
```

`a`의 타입을 알 수 없으면 `a.split()`의 타입도 알 수 없으므로 `Any` 타입으로 추론되고, `Any`에 문자열을 더하는 것은 오류가 아니기 때문입니다.

이런 상황을 디버깅하기 어렵다면 [reveal_type()](#reveal-type)이 유용할 수 있습니다.

때로는 타입 정보가 부정확한 라이브러리 스텁이 `Any` 값의 원인이 될 수 있습니다.

[`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)") **메서드에 어노테이션된 인자도 없고 반환 타입 어노테이션도 없습니다.**

이는 기본적으로 위 두 경우가 합쳐진 것입니다. 어노테이션이 없는 `__init__` 때문에 `Any` 타입이 인스턴스 변수로 새어 나갈 수 있습니다.

```python
class Bad:
    def __init__(self):
        self.value = "asdf"
        1 + "asdf"  # No error!

bad = Bad()
bad.value + 1           # No error!
reveal_type(bad)        # Revealed type is "__main__.Bad"
reveal_type(bad.value)  # Revealed type is "Any"

class Good:
    def __init__(self) -> None:  # Explicitly return None
        self.value = value
```

**일부 임포트가 조용히 무시될 수 있습니다**.

예상하지 못한 `Any` 값의 흔한 원인은 [`--ignore-missing-imports`](command_line.md#cmdoption-mypy-ignore-missing-imports) 플래그입니다.

[`--ignore-missing-imports`](command_line.md#cmdoption-mypy-ignore-missing-imports)를 사용하면, 임포트했지만 찾을 수 없는 모듈은 모두 조용히 `Any`로 대체됩니다.

이를 디버깅하려면 [`--ignore-missing-imports`](command_line.md#cmdoption-mypy-ignore-missing-imports)를 빼기만 하면 됩니다. [누락된 임포트](running_mypy.md#fix-missing-imports)에서 언급했듯이 모듈별로 `ignore_missing_imports=True`를 설정하면 뜻밖의 문제가 생길 가능성이 줄어들므로 적극 권장합니다.

[`--follow-imports=skip`](command_line.md#cmdoption-mypy-follow-imports) 플래그를 사용해도 문제가 생길 수 있습니다. 이 플래그의 사용은 강력히 권장하지 않으며, 비교적 특수한 상황에서만 필요합니다. 자세한 내용은 [임포트 따라가기](running_mypy.md#follow-imports)를 참고하세요.

**mypy가 코드 일부에 도달할 수 없다고 간주합니다**.

자세한 내용은 [도달할 수 없는 코드](#unreachable)을 참고하세요.

**선택적이 아닌 타입을 반환한다고 어노테이션된 함수가 ‘None’을 반환하는데도 mypy가 불평하지 않습니다**.

```python
def foo() -> str:
    return None  # No error!
```

엄격한 선택적 타입 검사를 비활성화했을 수 있습니다(자세한 내용은 [–no-strict-optional](command_line.md#no-strict-optional) 참고).

## 잘못된 오류와 검사기를 국소적으로 잠재우기

`# type: ignore` 주석을 사용하여 특정 줄에서 타입 검사기를 잠재울 수 있습니다. 예를 들어 코드가 C 확장 모듈 `frobnicate`를 사용하는데 사용할 수 있는 스텁이 없다고 합시다. Mypy는 이 모듈에 대한 정보가 없으므로 다음과 같이 불평합니다.

```python
import frobnicate  # Error: No module "frobnicate"
frobnicate.start()
```

`# type: ignore` 주석을 추가하여 이 오류를 무시하라고 mypy에 알릴 수 있습니다.

```python
import frobnicate  # type: ignore
frobnicate.start()  # Okay!
```

ignore 주석 때문에 `frobnicate` 이름이 암시적인 `Any` 타입을 갖게 되므로 이제 두 번째 줄은 문제없습니다.

type: ignore 주석은 줄에 있는 주석의 맨 앞에 와야 합니다. 다음 type: ignore는 효과가 없습니다.

```python
import frobnicate  #example other comment # type: ignore
frobnicate.start()
```

참고

`# type: ignore[<code>]` 형태를 사용하면 그 줄에서 특정 오류만 무시할 수 있습니다. 이렇게 하면 무시하기에 안전하지 않은 예상치 못한 오류를 잠재울 가능성이 줄어들고, 주석의 목적도 문서화됩니다. 자세한 내용은 [오류 코드](error_codes.md#error-codes)를 참고하세요.

참고

`# type: ignore` 주석은 mypy가 해당 모듈에 대한 정보를 찾을 수 없을 때만 암시적인 `Any` 타입을 할당합니다. 따라서 `frobnicate`의 스텁이 있었다면 mypy는 `# type: ignore` 주석을 무시하고 평소처럼 스텁을 타입 검사할 것입니다.

또 다른 방법은 값에 명시적으로 `Any` 타입을 어노테이션하는 것입니다. mypy는 `Any` 값에 임의의 연산을 수행하도록 허용합니다. 때로는 특정 값에 사용할 수 있는 더 정밀한 타입이 없습니다. [`__getattr__`](../python/reference/datamodel.md#object.__getattr__ "(in Python v3.15)") 같은 동적인 Python 기능을 사용할 때 특히 그렇습니다.

```python
class Wrapper:
    ...
    def __getattr__(self, a: str) -> Any:
        return getattr(self._wrapped, a)
```

마지막으로, 잘못된 오류를 내는 파일에 대해 스텁 파일(`.pyi`)을 만들 수 있습니다. 스텁 파일은 `.py` 파일보다 우선하므로 mypy는 스텁 파일만 보고 구현은 무시합니다.

## 파일 전체 무시하기

- 오류만 무시하려면 대신 최상위에 `# mypy: ignore-errors` 주석을 사용하세요.
- 특정 오류 코드의 오류만 무시하려면 최상위에 `# mypy: disable-error-code="..."` 주석을 사용하세요. 예: `# mypy: disable-error-code="truthy-bool, ignore-without-code"`
- 모듈의 내용을 `Any`로 대체하려면 모듈별 `follow_imports = skip`을 사용하세요. 자세한 내용은 [임포트 따라가기](running_mypy.md#follow-imports)를 참고하세요.

모듈의 맨 위(임포트나 독스트링을 포함한 어떤 문보다도 앞)에 `# type: ignore` 주석이 있으면 모듈의 내용 전체를 무시하는 효과가 있다는 점에 유의하세요. 이 동작은 뜻밖일 수 있으며, “Module … has no attribute … [attr-defined]” 오류를 일으킬 수 있습니다.

## 런타임의 코드 문제

타입 어노테이션의 관용적인 사용이 때로는 특정 버전의 Python에서 올바른 코드로 간주하는 것과 충돌할 수 있습니다. 그 결과 코드를 실행하려고 할 때 다음과 같은 오류가 발생할 수 있습니다.

- 순환 임포트로 인한 `ImportError`
- 전방 참조로 인한 `NameError: name "X" is not defined`
- 런타임에 제네릭이 아닌 타입으로 인한 `TypeError: 'type' object is not subscriptable`
- 런타임에 사용할 수 없는 스텁 정의를 사용하여 생기는 `ImportError` 또는 `ModuleNotFoundError`
- 새 구문 사용으로 인한 `TypeError: unsupported operand type(s) for |: 'type' and 'type'`

이를 처리하는 방법은 [런타임의 어노테이션 문제](runtime_troubles.md#runtime-troubles)를 참고하세요.

## mypy 실행이 느림

mypy 실행이 느리게 느껴진다면 [mypy 데몬](mypy_daemon.md#mypy-daemon)을 사용하는 것이 좋습니다. 증분 mypy 실행 시간을 10배 이상 단축할 수 있습니다. [원격 캐싱](additional_features.md#remote-cache)은 캐시가 없는 mypy 실행을 몇 배 더 빠르게 만들 수 있습니다.

또한 [mypy 1.13](https://mypy-lang.blogspot.com/2024/10/mypy-113-released.html) 부터는 성능 향상을 위해 표준 라이브러리 json 대신 더 빠른 JSON 라이브러리로 캐시를 처리할 수 있습니다. 현재는 orjson에 보안 수정을 더한 포크인 meteorjson을 사용합니다. `faster-cache` 엑스트라를 사용하면 meteorjson이 설치되도록 보장할 수 있습니다.

> python3 -m pip install -U mypy[faster-cache]

## 빈 컬렉션의 타입

앞서 언급했듯이 새 변수에 빈 리스트나 딕셔너리를 할당할 때는 타입을 지정해야 하는 경우가 많습니다.

```python
a: list[int] = []
```

어노테이션이 없으면 mypy가 `a`의 정밀한 타입을 항상 알아낼 수 있는 것은 아닙니다.

동적 타입 함수에서는(`a`의 타입이 암시적으로 `Any`가 되어 추론할 필요가 없으므로), 또는 변수의 타입이 미리 선언되었거나 추론되었다면, 또는 같은 스코프에서 간단한 수정 연산(리스트의 `append` 등)을 수행한다면 단순한 빈 리스트 리터럴을 사용할 수 있습니다.

```python
a = []  # Okay because followed by append, inferred type list[int]
for i in range(n):
    a.append(i * i)
```

그러나 더 복잡한 경우에는 명시적인 타입 어노테이션이 필요할 수 있습니다(mypy가 알려 줍니다). 어노테이션은 코드를 더 이해하기 쉽게 만드는 경우가 많으므로, mypy뿐 아니라 코드를 읽는 모든 사람에게 도움이 됩니다!

## 호환되지 않는 타입으로 다시 정의하기

함수 안의 각 이름은 하나의 ‘선언된’ 타입만 가집니다. for 루프 인덱스 등은 재사용할 수 있지만, 단일 함수 안에서 한 변수를 여러 타입으로 사용하려면 대신 여러 변수를 사용해야 할 수 있습니다(또는 변수를 `Any` 타입으로 선언할 수도 있습니다).

```python
def f() -> None:
    n = 1
    ...
    n = 'x'  # error: Incompatible types in assignment (expression has type "str", variable has type "int")
```

참고

[`--allow-redefinition`](command_line.md#cmdoption-mypy-allow-redefinition) 플래그를 사용하면 여러 경우에 이 오류를 억제할 수 있습니다.

변수를 더 *정밀하거나* 더 구체적인 타입으로 다시 정의할 수는 있다는 점에 유의하세요. 예를 들어 (`sort()`를 지원하지 않는) 시퀀스를 리스트로 다시 정의하여 제자리에서 정렬할 수 있습니다.

```python
def f(x: Sequence[int]) -> None:
    # Type of x is Sequence[int] here; we don't know the concrete type.
    x = list(x)
    # Type of x is list[int] here.
    x.sort()  # Okay!
```

자세한 내용은 [타입 좁히기](type_narrowing.md#type-narrowing)을 참고하세요.

## 불변성과 공변성

대부분의 가변 제네릭 컬렉션은 불변적입니다. 레거시 `TypeVar` 구문을 사용할 때 mypy는 기본적으로 모든 사용자 정의 제네릭 클래스를 불변적으로 간주합니다(이유는 [제네릭 타입의 변성](generics.md#variance-of-generics) 참고). [**PEP 695**](https://peps.python.org/pep-0695/) 구문(`class MyClass[T]: ...`)을 사용하면 변성이 기본적으로 불변적이 되는 대신 사용 방식에서 추론됩니다.

가변 시퀀스가 보통 불변적이라는 사실은 타입 추론과 결합될 때 예상하지 못한 오류로 이어질 수 있습니다. 예를 들면 다음과 같습니다.

```python
class A: ...
class B(A): ...

lst = [A(), A()]  # Inferred type is list[A]
new_lst = [B(), B()]  # inferred type is list[B]
lst = new_lst  # mypy will complain about this, because List is invariant
```

이런 상황에서 사용할 수 있는 전략은 다음과 같습니다.

- 명시적인 타입 어노테이션 사용:

  ```python
  new_lst: list[A] = [B(), B()]
  lst = new_lst  # OK
  ```
- 오른쪽 값의 복사본 만들기:

  ```python
  lst = list(new_lst) # Also OK
  ```
- 가능하면 어노테이션에 불변 컬렉션 사용:

  ```python
  def f_bad(x: list[A]) -> A:
      return x[0]
  f_bad(new_lst) # Fails

  def f_good(x: Sequence[A]) -> A:
      return x[0]
  f_good(new_lst) # OK
  ```

## 변수 타입을 슈퍼타입으로 선언하기

때로는 추론된 타입이 원하는 타입의 서브타입(서브클래스)입니다. 타입 추론은 첫 번째 할당을 사용하여 이름의 타입을 추론합니다.

```python
class Shape: ...
class Circle(Shape): ...
class Triangle(Shape): ...

shape = Circle()    # mypy infers the type of shape to be Circle
shape = Triangle()  # error: Incompatible types in assignment (expression has type "Triangle", variable has type "Circle")
```

위 예제와 같은 경우에는 변수에 명시적인 타입을 주면 됩니다.

```python
shape: Shape = Circle()  # The variable s can be any Shape, not just Circle
shape = Triangle()       # OK
```

## 복잡한 타입 검사

Mypy는 [`isinstance`](../python/builtins/functions.md#isinstance "(in Python v3.15)"), [`issubclass`](../python/builtins/functions.md#issubclass "(in Python v3.15)"), `type(obj) is some_class` 타입 검사를 사용할 때, 그리고 [사용자 정의 타입 가드](type_narrowing.md#type-guards)를 사용할 때도 보통 타입을 올바르게 추론할 수 있지만, 다른 종류의 검사에는 명시적인 타입 캐스트를 추가해야 할 수 있습니다.

```python
from collections.abc import Sequence
from typing import cast

def find_first_str(a: Sequence[object]) -> str:
    index = next((i for i, s in enumerate(a) if isinstance(s, str)), -1)
    if index < 0:
        raise ValueError('No str found')

    found = a[index]  # Has type "object", despite the fact that we know it is "str"
    return cast(str, found)  # We need an explicit cast to make mypy happy
```

또는 `assert` 문을 지원되는 타입 추론 기법과 함께 사용할 수 있습니다.

```python
def find_first_str(a: Sequence[object]) -> str:
    index = next((i for i, s in enumerate(a) if isinstance(s, str)), -1)
    if index < 0:
        raise ValueError('No str found')

    found = a[index]  # Has type "object", despite the fact that we know it is "str"
    assert isinstance(found, str)  # Now, "found" will be narrowed to "str"
    return found  # No need for the explicit "cast()" anymore
```

참고

위 예제에서 사용한 [`object`](../python/builtins/functions.md#object "(in Python v3.15)") 타입은 Java의 `Object`와 비슷합니다. 동등성 비교와 [`isinstance()`](../python/builtins/functions.md#isinstance "(in Python v3.15)")처럼 *모든* 객체에 정의된 연산만 지원합니다. 반면 `Any` 타입은 런타임에 실패할 수 있는 연산까지 모든 연산을 지원합니다. `o`의 타입이 `Any`였다면 위의 캐스트는 필요하지 않았을 것입니다.

참고

타입 좁히기 기법에 대한 자세한 내용은 [여기](type_narrowing.md#type-narrowing)에서 읽을 수 있습니다.

Mypy의 타입 추론은 흔한 경우에 잘 작동하고, 예측 가능하며, 타입 검사기가 유용한 오류 메시지를 낼 수 있도록 설계되었습니다. 더 강력한 타입 추론 전략은 실패하는 방식이 복잡하고 예측하기 어려운 경우가 많으며, 매우 혼란스러운 오류 메시지를 낼 수 있습니다. 그 대가로 프로그래머가 때때로 타입 검사기를 조금 도와주어야 합니다.

## Python 버전과 시스템 플랫폼 검사

Mypy는 Python 버전 검사와 플랫폼 검사(예: Windows와 Posix)를 수행하여, 대상 Python 버전이나 플랫폼에서 실행되지 않을 코드 경로를 무시하는 기능을 지원합니다. 덕분에 여러 버전의 Python이나 여러 운영 체제를 지원하는 코드를 더 효과적으로 타입 검사할 수 있습니다.

더 구체적으로, mypy는 `if/elif/else` 문 안의 [`sys.version_info`](../python/library/sys.md#sys.version_info "(in Python v3.15)")와 [`sys.platform`](../python/library/sys.md#sys.platform "(in Python v3.15)") 검사를 이해합니다. 예를 들면 다음과 같습니다.

```python
import sys

# Distinguishing between different versions of Python:
if sys.version_info >= (3, 13):
    # Python 3.13+ specific definitions and imports
else:
    # Other definitions and imports

# Distinguishing between different operating systems:
if sys.platform.startswith("linux"):
    # Linux-specific code
elif sys.platform == "darwin":
    # Mac-specific code
elif sys.platform == "win32":
    # Windows-specific code
else:
    # Other systems
```

특수한 경우로, 이런 검사 중 하나를 최상위(들여쓰지 않은) `assert`에서 사용할 수도 있습니다. 그러면 mypy는 파일의 나머지 부분을 건너뜁니다. 예는 다음과 같습니다.

```python
import sys

assert sys.platform != 'win32'

# The rest of this file doesn't apply to Windows.
```

비슷하게 동작하는 다른 표현식도 있습니다. 특히 [`TYPE_CHECKING`](../python/library/typing.md#typing.TYPE_CHECKING "(in Python v3.15)"), `MYPY`나 `TYPE_CHECKING`이라는 이름의 변수, 그리고 이름을 [`--always-true`](command_line.md#cmdoption-mypy-always-true)나 [`--always-false`](command_line.md#cmdoption-mypy-always-false)에 넘긴 모든 변수가 그렇습니다. (그러나 `True`와 `False`는 특별하게 취급하지 않습니다!)

참고

Mypy는 현재 더 복잡한 검사를 지원하지 않으며, [`sys.version_info`](../python/library/sys.md#sys.version_info "(in Python v3.15)")나 [`sys.platform`](../python/library/sys.md#sys.platform "(in Python v3.15)") 검사를 변수에 할당할 때 특별한 의미를 부여하지 않습니다. 이는 앞으로의 mypy 버전에서 바뀔 수 있습니다.

기본적으로 mypy는 현재 Python 버전과 현재 운영 체제를 [`sys.version_info`](../python/library/sys.md#sys.version_info "(in Python v3.15)")와 [`sys.platform`](../python/library/sys.md#sys.platform "(in Python v3.15)")의 기본값으로 사용합니다.

다른 Python 버전을 대상으로 하려면 [`--python-version X.Y`](command_line.md#cmdoption-mypy-python-version) 플래그를 사용하세요. 예를 들어 Python 3.8로 실행한다고 할 때 코드가 타입 검사를 통과하는지 확인하려면 명령줄에서 [`--python-version 3.8`](command_line.md#cmdoption-mypy-python-version)을 넘기세요. 이 검사를 수행하기 위해 Python 3.8이 설치되어 있을 필요는 없습니다.

다른 운영 체제를 대상으로 하려면 [`--platform PLATFORM`](command_line.md#cmdoption-mypy-platform) 플래그를 사용하세요. 예를 들어 Windows에서 실행한다고 할 때 코드가 타입 검사를 통과하는지 확인하려면 [`--platform win32`](command_line.md#cmdoption-mypy-platform)를 넘기세요. 유효한 플랫폼 매개변수의 예는 [`sys.platform`](../python/library/sys.md#sys.platform "(in Python v3.15)") 문서를 참고하세요.

## 표현식의 타입 표시하기

`reveal_type(expr)`을 사용하여 mypy에 표현식의 추론된 정적 타입을 표시하도록 요청할 수 있습니다. mypy가 특정 코드를 어떻게 처리하는지 잘 이해되지 않을 때 유용합니다. 예는 다음과 같습니다.

```python
reveal_type((1, 'hello'))  # Revealed type is "tuple[builtins.int, builtins.str]"
```

파일의 어느 줄에서나 `reveal_locals()`를 사용하여 모든 지역 변수의 타입을 한꺼번에 볼 수도 있습니다. 예는 다음과 같습니다.

```python
a = 1
b = 'one'
reveal_locals()
# Revealed local types are:
#     a: builtins.int
#     b: builtins.str
```

참고

`reveal_type`과 `reveal_locals`는 타입 검사 중에 mypy가 특별하게 처리하므로 정의하거나 임포트할 필요가 없습니다.

그러나 코드를 실행하려면 프로그램에서 `reveal_type`과 `reveal_locals` 호출을 모두 제거해야 합니다. 그러지 않으면 런타임에 Python이 오류를 냅니다.

또는 `typing_extensions`나 `typing`(Python 3.11 이상)에서 `reveal_type`을 임포트할 수 있습니다

## 린터 잠재우기

경우에 따라 린터가 사용하지 않는 임포트나 코드에 대해 불평합니다. 이런 경우 타입 주석 뒤에, 또는 임포트와 같은 줄에 주석을 달아 잠재울 수 있습니다.

```python
# to silence complaints about unused imports
from typing import List  # noqa
a = None  # type: List[int]
```

타입 주석과 같은 줄에서 린터를 잠재우려면 린터 주석을 타입 주석 *뒤에* 두세요.

```python
a = some_complex_thing()  # type: ignore  # noqa
```

## 가변 프로토콜 멤버의 공변적 서브타이핑이 거부됨

Mypy는 잠재적으로 안전하지 않으므로 이를 거부합니다. 다음 예제를 살펴보세요.

```python
from typing import Protocol

class P(Protocol):
    x: float

def fun(arg: P) -> None:
    arg.x = 3.14

class C:
    x = 42
c = C()
fun(c)  # This is not safe
c.x << 5  # Since this will fail!
```

이 문제를 우회하려면 “변경”이 실제로 프로토콜의 일부인지 생각해 보세요. 그렇지 않다면 프로토콜 정의에 [`@property`](../python/builtins/functions.md#property "(in Python v3.15)")를 사용할 수 있습니다.

```python
from typing import Protocol

class P(Protocol):
    @property
    def x(self) -> float:
       pass

def fun(arg: P) -> None:
    ...

class C:
    x = 42
fun(C())  # OK
```

## 이름 충돌 다루기

임포트한(또는 내장) 타입과 이름이 같은 메서드가 있는 클래스가 있고, 다른 메서드 시그니처에서 그 타입을 사용하고 싶다고 합시다. 예를 들면 다음과 같습니다.

```python
class Message:
    def bytes(self):
        ...
    def register(self, path: bytes):  # error: Invalid type "mod.Message.bytes"
        ...
```

mypy는 인자 타입 `bytes`를 같은 이름의 메서드에 대한 참조로 보기 때문에 세 번째 줄에서 오류가 납니다. 메서드 이름을 바꾸는 것 외에 별칭을 사용하여 우회할 수 있습니다.

```python
bytes_ = bytes
class Message:
    def bytes(self):
        ...
    def register(self, path: bytes_):
        ...
```

## 개발 중인 mypy 빌드 사용하기

mypy의 최신 개발 버전을 소스에서 설치할 수 있습니다. [GitHub의 mypy 저장소](https://github.com/python/mypy) 를 클론한 다음 로컬에서 `pip install`을 실행하세요.

```text
git clone https://github.com/python/mypy.git
cd mypy
python3 -m pip install --upgrade .
```

mypyc로 컴파일된 mypy 개발 버전을 설치하려면 [mypyc 휠 저장소](https://github.com/mypyc/mypy_mypyc-wheels) 의 지침을 참고하세요.

## 변수와 타입 별칭

Mypy에는 *타입 별칭*과 `type[...]` 같은 타입의 변수가 모두 있습니다. 둘은 미묘하게 다르며, 함정을 피하려면 어떻게 다른지 이해하는 것이 중요합니다.

1. `type[...]` 타입의 변수는 명시적인 타입 어노테이션이 있는 할당으로 정의합니다.

   ```python
   class A: ...
   tp: type[A] = A
   ```
2. 타입 별칭은 모듈의 최상위에서 명시적인 타입 어노테이션이 없는 할당으로 정의할 수 있습니다.

   ```python
   class A: ...
   Alias = A
   ```

   `TypeAlias`([**PEP 613**](https://peps.python.org/pep-0613/))를 사용하여 *명시적 타입 별칭*을 정의할 수도 있습니다.

   ```python
   from typing import TypeAlias

   class A: ...
   Alias: TypeAlias = A
   ```

   클래스 본문이나 함수 안에서 타입 별칭을 정의할 때는 항상 `TypeAlias`를 사용해야 합니다.

주된 차이는 별칭의 대상이 정적으로 정확히 알려져 있다는 점이며, 따라서 별칭은 타입 어노테이션과 다른 *타입 문맥*에서 사용할 수 있습니다. 타입 별칭은 조건부로 정의할 수 없습니다([지원되는 Python 버전 및 플랫폼 검사](#version-and-platform-checks)를 사용하는 경우는 제외).

> ```python
> class A: ...
> class B: ...
>
> if random() > 0.5:
>     Alias = A
> else:
>     # error: Cannot assign multiple types to name "Alias" without an
>     # explicit "Type[...]" annotation
>     Alias = B
>
> tp: type[object]  # "tp" is a variable with a type object value
> if random() > 0.5:
>     tp = A
> else:
>     tp = B  # This is OK
>
> def fun1(x: Alias) -> None: ...  # OK
> def fun2(x: tp) -> None: ...  # Error: "tp" is not valid as a type
> ```

## 호환되지 않는 재정의

메서드를 더 구체적인 인자 타입으로 재정의하는 것은 [리스코프 치환 원칙](https://stackoverflow.com/questions/56860/what-is-an-example-of-the-liskov-substitution-principle) 을 위반하므로 안전하지 않습니다. 반환 타입의 경우에는 더 일반적인 반환 타입으로 메서드를 재정의하는 것이 안전하지 않습니다.

필수 매개변수를 추가하거나 선택적 매개변수를 제거하는 등, 메서드를 재정의할 때 시그니처를 호환되지 않게 바꾸는 다른 경우에도 오류가 납니다. 서브클래스 메서드의 시그니처는 기반 클래스 메서드에 대한 모든 유효한 호출을 받아들여야 합니다. Mypy는 서브클래스를 기반 클래스의 서브타입으로 취급합니다. 기반 클래스의 인스턴스가 유효한 모든 곳에서 서브클래스의 인스턴스도 유효합니다.

다음 예제는 안전한 재정의와 안전하지 않은 재정의를 모두 보여 줍니다.

```python
from collections.abc import Sequence, Iterable

class A:
    def test(self, t: Sequence[int]) -> Sequence[str]:
        ...

class GeneralizedArgument(A):
    # A more general argument type is okay
    def test(self, t: Iterable[int]) -> Sequence[str]:  # OK
        ...

class NarrowerArgument(A):
    # A more specific argument type isn't accepted
    def test(self, t: list[int]) -> Sequence[str]:  # Error
        ...

class NarrowerReturn(A):
    # A more specific return type is fine
    def test(self, t: Sequence[int]) -> list[str]:  # OK
        ...

class GeneralizedReturn(A):
    # A more general return type is an error
    def test(self, t: Sequence[int]) -> Iterable[str]:  # Error
        ...
```

`# type: ignore[override]`를 사용하여 오류를 잠재울 수 있습니다. 타입 안전성이 필요하지 않다고 판단했다면 오류가 나는 줄에 추가하세요.

```python
class NarrowerArgument(A):
    def test(self, t: list[int]) -> Sequence[str]:  # type: ignore[override]
        ...
```

## 도달할 수 없는 코드

Mypy는 이유가 바로 분명하지 않더라도 일부 코드를 *도달할 수 없는* 것으로 간주할 수 있습니다. 중요한 점은 mypy가 그런 코드를 타입 검사하지 *않는다*는 것입니다. 다음 예제를 살펴보세요.

```python
class Foo:
    bar: str = ''

def bar() -> None:
    foo: Foo = Foo()
    return
    x: int = 'abc'  # Unreachable -- no error
```

`return` 뒤의 문에는 도달할 수 없다는 것을 쉽게 알 수 있으므로, mypy는 그 아래의 잘못된 타입 코드에 대해 불평하지 않습니다. 더 미묘한 예로 다음 코드를 살펴보세요.

```python
class Foo:
    bar: str = ''

def bar() -> None:
    foo: Foo = Foo()
    assert foo.bar is None
    x: int = 'abc'  # Unreachable -- no error
```

이번에도 mypy는 오류를 보고하지 않습니다. `foo.bar`의 타입은 `str`이므로 mypy는 그것이 결코 `None`일 수 없다고 추론합니다. 따라서 `assert` 문은 항상 실패하고 그 아래의 문은 결코 실행되지 않습니다. (Python에서 `None`은 빈 참조가 아니라 `None` 타입의 객체라는 점에 유의하세요.)

다음 예제에서는 mypy가 조건이 True일 수도 있고 False일 수도 있다고 생각하므로, 계속해서 마지막 줄을 검사하고 오류를 보고합니다.

```python
class Foo:
    bar: str = ''

def bar() -> None:
    foo: Foo = Foo()
    if not foo.bar:
        return
    x: int = 'abc'  # Reachable -- error
```

[`--warn-unreachable`](command_line.md#cmdoption-mypy-warn-unreachable) 플래그를 사용하면 mypy가 도달할 수 없는 각 코드 블록에 대해 오류를 냅니다.

## 타입 좁히기와 내부 함수

Python의 클로저는 늦게 바인딩되므로(<https://docs.python-guide.org/writing/gotchas/#late-binding-closures>) mypy는 내부 함수에서 캡처된 변수의 타입을 좁히지 않습니다. 예제로 보면 가장 이해하기 쉽습니다.

```python
def foo(x: int | None) -> Callable[[], int]:
    if x is None:
        x = 5
    print(x + 1)  # mypy correctly deduces x must be an int here
    def inner() -> int:
        return x + 1  # but (correctly) complains about this line

    x = None  # because x could later be assigned None
    return inner

inner = foo(5)
inner()  # this will raise an error when called
```

이 코드가 타입 검사를 통과하게 하려면 `x`를 좁힌 뒤에 `y = x`를 할당하고 내부 함수에서 `y`를 사용하거나, 내부 함수에 assert를 추가하면 됩니다.

## `Self`의 잘못된 사용

`Self`는 현재 클래스의 타입이 아니라, 현재 클래스를 상한으로 하는 타입 변수입니다. 즉, 현재 클래스의 타입 또는 잠재적인 서브클래스의 타입을 나타냅니다.

```python
from typing import Self

class Foo:
    @classmethod
    def constructor(cls) -> Self:
        # Instead, either call cls() or change the annotation to -> Foo
        return Foo()  # error: Incompatible return value type (got "Foo", expected "Self")

class Bar(Foo):
    ...

reveal_type(Foo.constructor())  # note: Revealed type is "Foo"
# In the context of the subclass Bar, the Self return type promises
# that the return value will be Bar
reveal_type(Bar.constructor())  # note: Revealed type is "Bar"
```
