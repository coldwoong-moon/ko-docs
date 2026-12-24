<!-- 원문: https://mypy.readthedocs.io/en/stable/runtime_troubles.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 런타임의 어노테이션 문제

타입 어노테이션의 관용적인 사용이 때로는 특정 버전의 Python에서 올바른 코드로 간주하는 것과 충돌할 수 있습니다. 이 절에서는 이런 상황을 기술하고 코드를 다시 실행되게 하는 방법을 설명합니다. 일반적으로 사용할 수 있는 도구는 세 가지입니다.

- 문자열 리터럴 타입이나 타입 주석 사용
- `typing.TYPE_CHECKING` 사용
- `from __future__ import annotations`사용 ([**PEP 563**](https://peps.python.org/pep-0563/))

마주칠 수 있는 구체적인 문제를 논의하기 전에 이들을 먼저 설명합니다.

## 문자열 리터럴 타입과 타입 주석

Mypy에서는 (이제 사용 중단된) `# type:` 타입 주석 구문으로 타입 어노테이션을 추가할 수 있습니다. 3.6 이전의 Python 버전은 변수의 타입 어노테이션을 지원하지 않았으므로 이 구문이 필요했습니다. 예는 다음과 같습니다.

```python
a = 1  # type: int

def f(x):  # type: (int) -> int
    return x + 1

# Alternative type comment syntax for functions with many arguments
def send_email(
     address,     # type: Union[str, List[str]]
     sender,      # type: str
     cc,          # type: Optional[List[str]]
     subject='',
     body=None    # type: List[str]
):
    # type: (...) -> bool
```

Python은 주석을 평가하지 않으므로 타입 주석은 런타임 오류를 일으킬 수 없습니다.

마찬가지로 문자열 리터럴 타입을 사용하면 런타임 오류를 일으킬 수 있는 어노테이션 문제를 피할 수 있습니다.

모든 타입을 문자열 리터럴로 입력할 수 있으며, 문자열 리터럴 타입과 그렇지 않은 타입을 자유롭게 조합할 수 있습니다.

```python
def f(a: list['A']) -> None: ...  # OK, prevents NameError since A is defined later
def g(n: 'int') -> None: ...      # Also OK, though not useful

class A: pass
```

`# type:` 주석과 [스텁 파일](stubs.md#stub-files)에서는 문자열 리터럴 타입이 전혀 필요하지 않습니다.

문자열 리터럴 타입은 *같은 모듈의* 뒷부분에서 정의(또는 임포트)해야 합니다. 모듈 간 참조를 해석되지 않은 채로 두는 데 사용할 수는 없습니다. (임포트 순환을 다루는 방법은 [임포트 순환](#import-cycles)를 참고하세요.)

## annotations의 future 임포트 (PEP 563)

여기서 설명하는 문제 중 다수는 Python이 어노테이션을 평가하려고 하기 때문에 생깁니다. 앞으로의 Python 버전(아마도 Python 3.14)은 기본적으로 함수와 변수의 어노테이션을 더 이상 평가하려고 하지 않을 것입니다. Python 3.7 이상에서는 `from __future__ import annotations`를 사용하여 이 동작을 이용할 수 있습니다.

이는 모든 함수와 변수의 어노테이션을 자동으로 문자열 리터럴로 만드는 것으로 생각할 수 있습니다. 함수와 변수의 어노테이션은 여전히 유효한 Python 구문이어야 한다는 점에 유의하세요. 자세한 내용은 [**PEP 563**](https://peps.python.org/pep-0563/)을 참고하세요.

참고

`__future__` 임포트를 사용하더라도 여전히 문자열 리터럴이 필요하거나 오류가 발생할 수 있는 상황이 있습니다. 보통 다음에서 전방 참조나 제네릭을 사용하는 경우입니다.

- `type` 문으로 정의하지 않은 [타입 별칭](kinds_of_types.md#type-aliases)
- [type narrowing](type_narrowing.md#type-narrowing);
- 타입 정의([`TypeVar`](../python/library/typing.md#typing.TypeVar "(in Python v3.15)"), [`NewType`](../python/library/typing.md#typing.NewType "(in Python v3.15)"), [`NamedTuple`](../python/library/typing.md#typing.NamedTuple "(in Python v3.15)") 참고)
- 기반 클래스

```python
# base class example
from __future__ import annotations

class A(tuple['B', 'C']): ... # String literal types needed here
class B: ...
class C: ...
```

경고

일부 라이브러리에는 예를 들어 `typing.get_type_hints`나 `eval`을 사용하여 어노테이션을 동적으로 평가하는 사용 사례가 있을 수 있습니다. 어노테이션을 평가할 때 오류가 발생한다면(예: Python 3.9에서 [**PEP 604**](https://peps.python.org/pep-0604/) 구문 사용) 이런 라이브러리를 사용할 때 주의해야 할 수 있습니다.

## typing.TYPE_CHECKING

[`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈은 런타임에는 `False`이지만 타입 검사 중에는 `True`로 취급되는 [`TYPE_CHECKING`](../python/library/typing.md#typing.TYPE_CHECKING "(in Python v3.15)") 상수를 정의합니다.

`if TYPE_CHECKING:` 안의 코드는 런타임에 실행되지 않으므로, 런타임에 코드를 평가하지 않고 mypy에 무언가를 알려 주는 편리한 방법이 됩니다. 이는 [임포트 순환](#import-cycles)을 해결할 때 가장 유용합니다.

## 클래스 이름 전방 참조

Python에서는 클래스가 정의되기 전에 클래스 객체를 참조할 수 없습니다(이를 전방 참조라고 합니다). 따라서 다음 코드는 예상대로 작동하지 않습니다.

```python
def f(x: A) -> None: ...  # NameError: name "A" is not defined
class A: ...
```

앞서 설명했듯이 Python 3.7부터는 `from __future__ import annotations`를 추가하여 이 문제를 해결할 수 있습니다.

```python
from __future__ import annotations

def f(x: A) -> None: ...  # OK
class A: ...
```

Python 3.6 이하에서는 타입을 문자열 리터럴이나 타입 주석으로 입력할 수 있습니다.

```python
def f(x: 'A') -> None: ...  # OK

# Also OK
def g(x):  # type: (A) -> None
    ...

class A: ...
```

물론 annotations의 future 임포트나 문자열 리터럴 타입을 사용하는 대신 함수 정의를 클래스 정의 뒤로 옮길 수도 있습니다. 그러나 이것이 항상 바람직하거나 가능한 것은 아닙니다.

## 임포트 순환

임포트 순환은 모듈 A가 모듈 B를 임포트하고 모듈 B가 모듈 A를 임포트할 때 발생합니다(`A -> B -> C -> A`처럼 간접적일 수도 있습니다). 때로는 타입 어노테이션을 추가하기 위해 모듈에 임포트를 더 추가해야 하고, 그 임포트 때문에 전에 없던 순환이 생깁니다. 그 결과 런타임에 다음과 같은 오류가 발생할 수 있습니다.

```text
ImportError: cannot import name 'b' from partially initialized module 'A' (most likely due to a circular import)
```

프로그램을 실행할 때 이런 순환이 문제가 된다면 요령이 하나 있습니다. 임포트가 타입 어노테이션에만 필요하고 관련 어노테이션에 a) [annotations의 future 임포트](#future-annotations)나 b) 문자열 리터럴 또는 타입 주석을 사용한다면, 임포트를 `if TYPE_CHECKING:` 안에 써서 런타임에 실행되지 않게 할 수 있습니다. 예는 다음과 같습니다.

`foo.py` 파일:

```python
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    import bar

def listify(arg: 'bar.BarClass') -> 'list[bar.BarClass]':
    return [arg]
```

`bar.py` 파일:

```python
from foo import listify

class BarClass:
    def listifyme(self) -> 'list[BarClass]':
        return listify(self)
```

## 스텁에서는 제네릭이지만 런타임에는 아닌 클래스 사용하기

일부 클래스는 스텁에서 [제네릭](generics.md#generic-classes)으로 선언되어 있지만 런타임에는 그렇지 않습니다.

Python 3.8 이하에서는 표준 라이브러리 안에도 [`os.PathLike`](../python/library/os.md#os.PathLike "(in Python v3.15)")와 [`queue.Queue`](../python/library/queue.md#queue.Queue "(in Python v3.15)") 같은 예가 여럿 있습니다. 이런 클래스에 첨자를 붙이면 런타임 오류가 발생합니다.

```python
from queue import Queue

class Tasks(Queue[str]):  # TypeError: 'type' object is not subscriptable
    ...

results: Queue[int] = Queue()  # TypeError: 'type' object is not subscriptable
```

어노테이션에 이런 제네릭을 사용할 때 생기는 오류를 피하려면 [annotations의 future 임포트](#future-annotations)를 사용하세요(Python 3.6 이하에서는 문자열 리터럴이나 타입 주석).

이런 클래스를 상속할 때 생기는 오류를 피하는 것은 조금 더 복잡하며, [typing.TYPE_CHECKING](#typing-type-checking)을 사용해야 합니다.

```python
from typing import TYPE_CHECKING
from queue import Queue

if TYPE_CHECKING:
    BaseQueue = Queue[str]  # this is only processed by mypy
else:
    BaseQueue = Queue  # this is not seen by mypy but will be executed at runtime

class Tasks(BaseQueue):  # OK
    ...

task_queue: Tasks
reveal_type(task_queue.get())  # Reveals str
```

서브클래스도 제네릭이라면 다음과 같이 할 수 있습니다(제네릭 클래스의 레거시 구문 사용).

```python
from typing import TYPE_CHECKING, TypeVar, Generic
from queue import Queue

_T = TypeVar("_T")
if TYPE_CHECKING:
    class _MyQueueBase(Queue[_T]): pass
else:
    class _MyQueueBase(Generic[_T], Queue): pass

class MyQueue(_MyQueueBase[_T]): pass

task_queue: MyQueue[str]
reveal_type(task_queue.get())  # Reveals str
```

Python 3.9 이상에서는 [`queue.Queue`](../python/library/queue.md#queue.Queue "(in Python v3.15)")가 [`__class_getitem__()`](../python/reference/datamodel.md#object.__class_getitem__ "(in Python v3.15)")을 구현하여 런타임에 클래스 객체에 첨자를 붙일 수 있으므로, `Queue[str]`이나 `Queue[T]`를 직접 상속하면 됩니다. 스텁에서만 제네릭인 타입이라면, 서드 파티 라이브러리에 정의된 제네릭 클래스를 서브클래싱할 때 (최근 Python 버전을 사용하더라도) 여전히 문제가 생길 수 있습니다.

## 스텁에는 정의되어 있지만 런타임에는 없는 타입 사용하기

때로는 사용 중인 스텁이, 재사용하고 싶지만 런타임에는 존재하지 않는 타입을 정의합니다. 이런 타입을 그대로 임포트하면 코드가 런타임에 `ImportError`나 `ModuleNotFoundError`로 실패합니다. 앞 절과 비슷하게 [typing.TYPE_CHECKING](#typing-type-checking)을 사용하여 처리할 수 있습니다.

```python
from __future__ import annotations
from typing import TYPE_CHECKING
if TYPE_CHECKING:
    from _typeshed import SupportsRichComparison

 def f(x: SupportsRichComparison) -> None
```

임포트한 심벌을 사용할 때 `NameError`를 피하려면 `from __future__ import annotations`가 필요합니다. 자세한 내용과 주의 사항은 [annotations의 future 임포트](#future-annotations) 절을 참고하세요.

## 제네릭 내장 타입 사용하기

Python 3.9([**PEP 585**](https://peps.python.org/pep-0585/))부터는 표준 라이브러리에 있는 많은 컬렉션의 타입 객체가 런타임에 첨자를 지원합니다. 따라서 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)")에서 동등한 것을 더 이상 임포트할 필요가 없으며, 내장 컬렉션이나 [`collections.abc`](../python/library/collections.abc.md#module-collections.abc "(in Python v3.15)")의 컬렉션을 그대로 사용하면 됩니다.

```python
from collections.abc import Sequence
x: list[str]
y: dict[int, str]
z: Sequence[str] = x
```

Python 3.7 이상에서도 이 구문을 제한적으로 지원합니다. `from __future__ import annotations`를 사용하면 mypy가 어노테이션에서 이 구문을 이해합니다. 그러나 런타임에 Python 인터프리터가 이를 지원하지는 않으므로, [annotations의 future 임포트](#future-annotations)의 참고 사항에 언급된 주의점을 알아 두어야 합니다.

## 유니언에 X | Y 구문 사용하기

Python 3.10([**PEP 604**](https://peps.python.org/pep-0604/))부터는 유니언 타입을 `x: typing.Union[int, str]` 대신 `x: int | str`로 쓸 수 있습니다.

Python 3.7 이상에서도 이 구문을 제한적으로 지원합니다. `from __future__ import annotations`를 사용하면 mypy가 어노테이션, 문자열 리터럴 타입, 타입 주석, 스텁 파일에서 이 구문을 이해합니다. 그러나 런타임에 Python 인터프리터가 이를 지원하지는 않으므로(평가하면 `int | str`은 `TypeError: unsupported operand type(s) for |: 'type' and 'type'`을 발생시킵니다), [annotations의 future 임포트](#future-annotations)의 참고 사항에 언급된 주의점을 알아 두어야 합니다.

## typing 모듈에 새로 추가된 기능 사용하기

[`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈에 추가된 기능을, 그 기능이 추가되기 전의 Python 버전에서 사용하고 싶을 수 있습니다.

가장 쉬운 방법은 PyPI에서 `typing_extensions` 패키지를 설치하여 관련 임포트에 사용하는 것입니다. 예를 들면 다음과 같습니다.

```python
from typing_extensions import TypeIs
```

더 새로운 Python에서 `typing_extensions`가 설치되어 있는 것에 의존하고 싶지 않다면 대신 다음과 같이 할 수 있습니다.

```python
import sys
if sys.version_info >= (3, 13):
    from typing import TypeIs
else:
    from typing_extensions import TypeIs
```

이는 다음 [**PEP 508**](https://peps.python.org/pep-0508/) 의존성 지정과 잘 어울립니다: `typing_extensions; python_version<"3.13"`
