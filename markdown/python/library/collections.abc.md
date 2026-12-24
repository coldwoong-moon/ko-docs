<!-- 원문: https://docs.python.org/3.15/library/collections.abc.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `collections.abc` — 컨테이너의 추상 베이스 클래스

버전 3.3에 추가: 이전에는, 이 모듈이 [`collections`](collections.md#module-collections "collections: Container datatypes") 모듈의 일부였습니다.

**소스 코드:** [Lib/_collections_abc.py](https://github.com/python/cpython/tree/3.15/Lib/_collections_abc.py)

---

이 모듈은 클래스가 특정 인터페이스를 제공하는지를 검사하는 데 사용할 수 있는 [추상 베이스 클래스](../glossary.md#term-abstract-base-class)를 제공합니다; 예를 들어, [해시 가능](../glossary.md#term-hashable)인지 또는 [매핑](../glossary.md#term-mapping)인지입니다.

인터페이스에 대한 [`issubclass()`](../builtins/functions.md#issubclass "issubclass")나 [`isinstance()`](../builtins/functions.md#isinstance "isinstance") 검사는 세 가지 방법 중 하나로 작동합니다.

1. 새로 작성된 클래스는 추상 베이스 클래스 중 하나를 직접 상속할 수 있습니다. 클래스는 필수 추상 메서드를 제공해야 합니다. 나머지 믹스인 메서드는 상속에서 오며 원한다면 재정의할 수 있습니다. 필요에 따라 다른 메서드를 추가할 수 있습니다:

   ```python
   class C(Sequence):                      # 직접 상속
       def __init__(self): ...             # ABC 가 요구하지 않는 추가 메서드
       def __getitem__(self, index):  ...  # 필수 추상 메서드
       def __len__(self):  ...             # 필수 추상 메서드
       def count(self, value): ...         # 선택적으로 믹스인 메서드를 재정의합니다
   ```

   ```pycon
   >>> issubclass(C, Sequence)
   True
   >>> isinstance(C(), Sequence)
   True
   ```
2. 기존 클래스와 내장 클래스를 ABC의 “가상 서브 클래스”로 등록할 수 있습니다. 이러한 클래스는 모든 추상 메서드와 모든 믹스인 메서드를 포함한 전체 API를 정의해야 합니다. 이를 통해 사용자는 [`issubclass()`](../builtins/functions.md#issubclass "issubclass")나 [`isinstance()`](../builtins/functions.md#isinstance "isinstance") 검사에 의존하여 전체 인터페이스가 지원되는지 판단할 수 있습니다. 이 규칙의 예외는 나머지 API에서 자동으로 추론되는 메서드에 대한 것입니다:

   ```python
   class D:                                 # 상속 없음
       def __init__(self): ...              # ABC 가 요구하지 않는 추가 메서드
       def __getitem__(self, index):  ...   # 추상 메서드
       def __len__(self):  ...              # 추상 메서드
       def count(self, value): ...          # 믹스인 메서드
       def index(self, value): ...          # 믹스인 메서드

   Sequence.register(D)                     # 상속하는 대신 등록합니다
   ```

   ```pycon
   >>> issubclass(D, Sequence)
   True
   >>> isinstance(D(), Sequence)
   True
   ```

   이 예에서, [in 연산자](../reference/expressions.md#comparisons), [이터레이션](../glossary.md#term-iterable) 논리 및 [`reversed()`](../builtins/functions.md#reversed "reversed") 함수가 자동으로 `__getitem__`과 `__len__`을 사용하는 것으로 대체되므로 클래스 `D`는 `__contains__`, `__iter__`, `__reversed__`를 정의할 필요가 없습니다.
3. 일부 간단한 인터페이스는 필수 메서드의 존재 여부로 직접 인식할 수 있습니다 (해당 메서드가 [`None`](../builtins/constants.md#None "None")으로 설정되지 않은 한):

   ```python
   class E:
       def __iter__(self): ...
       def __next__(self): ...
   ```

   ```pycon
   >>> issubclass(E, Iterable)
   True
   >>> isinstance(E(), Iterable)
   True
   ```

   인터페이스는 메서드 이름의 존재 이상의 것이므로 복잡한 인터페이스는 이 마지막 기법을 지원하지 않습니다. 인터페이스는 특정 메서드 이름의 존재만으로는 추론할 수 없는 메서드 간의 의미와 관계를 지정합니다. 예를 들어, 클래스가 `__getitem__`, `__len__`, `__iter__`를 제공한다는 것을 아는 것만으로는 [`Sequence`](#collections.abc.Sequence "collections.abc.Sequence")와 [`Mapping`](#collections.abc.Mapping "collections.abc.Mapping")을 구별하기에 충분하지 않습니다.

버전 3.9에 추가: 이러한 추상 클래스는 이제 `[]`를 지원합니다. [제네릭 에일리어스 형](../builtins/stdtypes.md#types-genericalias)와 [**PEP 585**](https://peps.python.org/pep-0585/)를 참조하세요.

## Collections 추상 베이스 클래스

collections 모듈은 다음과 같은 [ABC](../glossary.md#term-abstract-base-class)를 제공합니다. 여기서 “추상 메서드” 열은 부모 클래스에서 상속된 것을 포함하여 필요한 모든 추상 메서드를 나열합니다:

| ABC | 상속 | 추상 메서드 | 믹스인 메서드 |
| --- | --- | --- | --- |
| [`Container`](#collections.abc.Container "collections.abc.Container") [[1]](#id18) |  | `__contains__` |  |
| [`Hashable`](#collections.abc.Hashable "collections.abc.Hashable") [[1]](#id18) |  | `__hash__` |  |
| [`Iterable`](#collections.abc.Iterable "collections.abc.Iterable") [[1]](#id18) [[2]](#id19) |  | `__iter__` |  |
| [`Iterator`](#collections.abc.Iterator "collections.abc.Iterator") [[1]](#id18) | [`Iterable`](#collections.abc.Iterable "collections.abc.Iterable") | `__next__` | `__iter__` |
| [`Reversible`](#collections.abc.Reversible "collections.abc.Reversible") [[1]](#id18) | [`Iterable`](#collections.abc.Iterable "collections.abc.Iterable") | `__iter__`, `__reversed__` |  |
| [`Generator`](#collections.abc.Generator "collections.abc.Generator") [[1]](#id18) | [`Iterator`](#collections.abc.Iterator "collections.abc.Iterator") | `send`, `throw` | `close`, `__iter__`, `__next__` |
| [`Sized`](#collections.abc.Sized "collections.abc.Sized") [[1]](#id18) |  | `__len__` |  |
| [`Callable`](#collections.abc.Callable "collections.abc.Callable") [[1]](#id18) |  | `__call__` |  |
| [`Collection`](#collections.abc.Collection "collections.abc.Collection") [[1]](#id18) | [`Sized`](#collections.abc.Sized "collections.abc.Sized"), [`Iterable`](#collections.abc.Iterable "collections.abc.Iterable"), [`Container`](#collections.abc.Container "collections.abc.Container") | `__contains__`, `__iter__`, `__len__` |  |
| [`Sequence`](#collections.abc.Sequence "collections.abc.Sequence") | [`Reversible`](#collections.abc.Reversible "collections.abc.Reversible"), [`Collection`](#collections.abc.Collection "collections.abc.Collection") | `__getitem__`, `__len__` | `__contains__`, `__iter__`, `__reversed__`, `index` 및 `count` |
| [`MutableSequence`](#collections.abc.MutableSequence "collections.abc.MutableSequence") | [`Sequence`](#collections.abc.Sequence "collections.abc.Sequence") | `__getitem__`, `__setitem__`, `__delitem__`, `__len__`, `insert` | 상속된 [`Sequence`](#collections.abc.Sequence "collections.abc.Sequence") 메서드와 `append`, `clear`, `reverse`, `extend`, `pop`, `remove` 및 `__iadd__` |
| [`ByteString`](#collections.abc.ByteString "collections.abc.ByteString") | [`Sequence`](#collections.abc.Sequence "collections.abc.Sequence") | `__getitem__`, `__len__` | 상속된 [`Sequence`](#collections.abc.Sequence "collections.abc.Sequence") 메서드 |
| [`Set`](#collections.abc.Set "collections.abc.Set") | [`Collection`](#collections.abc.Collection "collections.abc.Collection") | `__contains__`, `__iter__`, `__len__` | `__le__`, `__lt__`, `__eq__`, `__ne__`, `__gt__`, `__ge__`, `__and__`, `__or__`, `__sub__`, `__rsub__`, `__xor__`, `__rxor__` 및 `isdisjoint` |
| [`MutableSet`](#collections.abc.MutableSet "collections.abc.MutableSet") | [`Set`](#collections.abc.Set "collections.abc.Set") | `__contains__`, `__iter__`, `__len__`, `add`, `discard` | 상속된 [`Set`](#collections.abc.Set "collections.abc.Set") 메서드와 `clear`, `pop`, `remove`, `__ior__`, `__iand__`, `__ixor__` 및 `__isub__` |
| [`Mapping`](#collections.abc.Mapping "collections.abc.Mapping") | [`Collection`](#collections.abc.Collection "collections.abc.Collection") | `__getitem__`, `__iter__`, `__len__` | `__contains__`, `keys`, `items`, `values`, `get`, `__eq__` 및 `__ne__` |
| [`MutableMapping`](#collections.abc.MutableMapping "collections.abc.MutableMapping") | [`Mapping`](#collections.abc.Mapping "collections.abc.Mapping") | `__getitem__`, `__setitem__`, `__delitem__`, `__iter__`, `__len__` | 상속된 [`Mapping`](#collections.abc.Mapping "collections.abc.Mapping") 메서드와 `pop`, `popitem`, `clear`, `update` 및 `setdefault` |
| [`MappingView`](#collections.abc.MappingView "collections.abc.MappingView") | [`Sized`](#collections.abc.Sized "collections.abc.Sized") |  | `__init__`, `__len__` 및 `__repr__` |
| [`ItemsView`](#collections.abc.ItemsView "collections.abc.ItemsView") | [`MappingView`](#collections.abc.MappingView "collections.abc.MappingView"), [`Set`](#collections.abc.Set "collections.abc.Set") |  | `__contains__`, `__iter__` |
| [`KeysView`](#collections.abc.KeysView "collections.abc.KeysView") | [`MappingView`](#collections.abc.MappingView "collections.abc.MappingView"), [`Set`](#collections.abc.Set "collections.abc.Set") |  | `__contains__`, `__iter__` |
| [`ValuesView`](#collections.abc.ValuesView "collections.abc.ValuesView") | [`MappingView`](#collections.abc.MappingView "collections.abc.MappingView"), [`Collection`](#collections.abc.Collection "collections.abc.Collection") |  | `__contains__`, `__iter__` |
| [`Awaitable`](#collections.abc.Awaitable "collections.abc.Awaitable") [[1]](#id18) |  | `__await__` |  |
| [`Coroutine`](#collections.abc.Coroutine "collections.abc.Coroutine") [[1]](#id18) | [`Awaitable`](#collections.abc.Awaitable "collections.abc.Awaitable") | `__await__`, `send`, `throw` | `close` |
| [`AsyncIterable`](#collections.abc.AsyncIterable "collections.abc.AsyncIterable") [[1]](#id18) |  | `__aiter__` |  |
| [`AsyncIterator`](#collections.abc.AsyncIterator "collections.abc.AsyncIterator") [[1]](#id18) | [`AsyncIterable`](#collections.abc.AsyncIterable "collections.abc.AsyncIterable") | `__anext__` | `__aiter__` |
| [`AsyncGenerator`](#collections.abc.AsyncGenerator "collections.abc.AsyncGenerator") [[1]](#id18) | [`AsyncIterator`](#collections.abc.AsyncIterator "collections.abc.AsyncIterator") | `asend`, `athrow` | `aclose`, `__aiter__`, `__anext__` |
| [`Buffer`](#collections.abc.Buffer "collections.abc.Buffer") [[1]](#id18) |  | `__buffer__` |  |

각주

[1]
([1](#id2),[2](#id3),[3](#id4),[4](#id6),[5](#id7),[6](#id8),[7](#id9),[8](#id10),[9](#id11),[10](#id12),[11](#id13),[12](#id14),[13](#id15),[14](#id16),[15](#id17))

이 ABC들은 필수 메서드가 존재하고 [`None`](../builtins/constants.md#None "None")으로 설정되지 않았는지 확인하여 인터페이스를 검사하는 것을 지원하기 위해 [`__subclasshook__()`](abc.md#abc.ABCMeta.__subclasshook__ "abc.ABCMeta.__subclasshook__")을 재정의합니다. 이는 간단한 인터페이스에서만 작동합니다. 더 복잡한 인터페이스에는 등록이나 직접 서브 클래싱이 필요합니다.

[[2](#id5)]

`isinstance(obj, Iterable)`를 검사하면 [`Iterable`](#collections.abc.Iterable "collections.abc.Iterable")로 등록되었거나 [`__iter__()`](../builtins/stdtypes.md#container.__iter__ "container.__iter__") 메서드가 있는 클래스를 감지하지만, [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드로 이터레이트 하는 클래스는 감지하지 않습니다. 객체가 [이터러블](../glossary.md#term-iterable)인지를 확인하는 유일하게 신뢰성 있는 방법은 `iter(obj)`를 호출하는 것입니다.

## Collections 추상 베이스 클래스 – 상세한 설명

**class collections.abc.Container**
  [`__contains__()`](../reference/datamodel.md#object.__contains__ "object.__contains__") 메서드를 제공하는 클래스의 ABC.

**class collections.abc.Hashable**
  [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 메서드를 제공하는 클래스의 ABC.

**class collections.abc.Sized**
  [`__len__()`](../reference/datamodel.md#object.__len__ "object.__len__") 메서드를 제공하는 클래스의 ABC.

**class collections.abc.Callable**
  [`__call__()`](../reference/datamodel.md#object.__call__ "object.__call__") 메서드를 제공하는 클래스의 ABC.

  형 어노테이션에서 `Callable`을 사용하는 방법에 대한 자세한 내용은 [콜러블 객체 어노테이트 하기](typing.md#annotating-callables)를 참조하세요.

**class collections.abc.Iterable**
  [`__iter__()`](../builtins/stdtypes.md#container.__iter__ "container.__iter__") 메서드를 제공하는 클래스의 ABC.

  `isinstance(obj, Iterable)`를 검사하면 [`Iterable`](#collections.abc.Iterable "collections.abc.Iterable")로 등록되었거나 [`__iter__()`](../builtins/stdtypes.md#container.__iter__ "container.__iter__") 메서드가 있는 클래스를 감지하지만, [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드로 이터레이트 하는 클래스는 감지하지 않습니다. 객체가 [이터러블](../glossary.md#term-iterable)인지를 확인하는 유일하게 신뢰성 있는 방법은 `iter(obj)`를 호출하는 것입니다.

**class collections.abc.Collection**
  길이가 있는 이터러블 컨테이너 클래스의 ABC.

  버전 3.6에 추가.

**class collections.abc.Iterator**
  [`__iter__()`](../builtins/stdtypes.md#iterator.__iter__ "iterator.__iter__") 와 [`__next__()`](../builtins/stdtypes.md#iterator.__next__ "iterator.__next__") 메서드를 제공하는 클래스의 ABC. [이터레이터](../glossary.md#term-iterator)의 정의도 참조하십시오.

**class collections.abc.Reversible**
  [`__reversed__()`](../reference/datamodel.md#object.__reversed__ "object.__reversed__") 메서드도 제공하는 이터러블 클래스의 ABC.

  버전 3.6에 추가.

**class collections.abc.Generator**
  [`send()`](../builtins/stdtypes.md#generator.send "generator.send"), [`throw()`](../builtins/stdtypes.md#generator.throw "generator.throw") 및 [`close()`](../builtins/stdtypes.md#generator.close "generator.close") 메서드로 [이터레이터](../glossary.md#term-iterator)를 확장하는 [**PEP 342**](https://peps.python.org/pep-0342/)에 정의된 프로토콜을 구현하는 [제너레이터](../glossary.md#term-generator) 클래스의 ABC.

  형 어노테이션에서 `Generator`를 사용하는 방법에 대한 자세한 내용은 [제너레이터와 코루틴 어노테이트 하기](typing.md#annotating-generators-and-coroutines)를 참조하세요.

  버전 3.5에 추가.

**class collections.abc.Sequence**

**class collections.abc.MutableSequence**

**class collections.abc.ByteString**
  읽기 전용과 가변 [시퀀스](../glossary.md#term-sequence)의 ABC.

  구현 참고 사항: [`__iter__()`](../builtins/stdtypes.md#container.__iter__ "container.__iter__"), [`__reversed__()`](../reference/datamodel.md#object.__reversed__ "object.__reversed__") 및 [`index()`](../builtins/stdtypes.md#sequence.index "sequence.index")와 같은 일부 믹스인 메서드는 하부 [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드를 반복적으로 호출합니다. 따라서, `__getitem__()`이 상수 액세스 속도로 구현되면, 믹스인 메서드는 선형 성능을 갖게 됩니다; 그러나, 하부 메서드가 선형이면 (링크드 리스트에서처럼), 믹스인은 2차 함수 성능을 가지므로 재정의해야 할 가능성이 높습니다.

  **index(*value*, *start=0*, *stop=None*)**
    *value*의 첫 번째 인덱스를 반환합니다.

    값이 없으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

    *start*와 *stop* 인자를 지원하는 것은 선택 사항이지만, 권장됩니다.

    버전 3.5에서 변경: [`index()`](../builtins/stdtypes.md#sequence.index "sequence.index") 메서드에 *stop*과 *start* 인자에 대한 지원이 추가되었습니다.

  Deprecated since version 3.12, will be removed in version 3.17: [`ByteString`](#collections.abc.ByteString "collections.abc.ByteString") ABC는 폐지되었습니다.

  실행 시간에 `obj`가 [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)을 구현하는지 검사하려면 `isinstance(obj, collections.abc.Buffer)`를 사용하세요. 형 어노테이션에 사용하려면, [`Buffer`](#collections.abc.Buffer "collections.abc.Buffer")를 사용하거나 코드가 지원하는 형을 명시적으로 지정하는 유니언(예: `bytes | bytearray | memoryview`)을 사용하세요.

  `ByteString`은 원래 [`bytes`](../builtins/stdtypes.md#bytes "bytes")와 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 두 경우 모두에 있어 상위 타입으로 동작하는 추상 클래스로 설계되었습니다. 그러나 ABC에는 관련된 메서드가 전혀 없었기 때문에, 어떤 객체가 `ByteString` 인스턴스라는 사실을 알아도 그 객체에 대해 실제로 유용한 정보를 얻을 수 없었습니다. [`memoryview`](../builtins/stdtypes.md#memoryview "memoryview")와 같은 다른 보다 일반적인 버퍼 타입들도, 런타임에서 혹은 정적 타입 검사기(type checker)에서 `ByteString`의 하위 타입으로 취급된 적이 없습니다.

  자세한 내용은 [**PEP 688**](https://peps.python.org/pep-0688/#current-options)을 참조하세요.

**class collections.abc.Set**

**class collections.abc.MutableSet**
  읽기 전용과 가변 [집합](../builtins/stdtypes.md#types-set)의 ABC.

**class collections.abc.Mapping**

**class collections.abc.MutableMapping**
  읽기 전용과 가변 [매핑](../glossary.md#term-mapping)의 ABC.

**class collections.abc.MappingView**

**class collections.abc.ItemsView**

**class collections.abc.KeysView**

**class collections.abc.ValuesView**
  매핑, 항목, 키 및 값 [뷰](../glossary.md#term-dictionary-view)의 ABC.

**class collections.abc.Awaitable**
  [`await`](../reference/expressions.md#await) 표현식에서 사용할 수 있는 [어웨이터블](../glossary.md#term-awaitable) 객체의 ABC. 사용자 정의 구현은 [`__await__()`](../reference/datamodel.md#object.__await__ "object.__await__") 메서드를 제공해야 합니다.

  [코루틴](../glossary.md#term-coroutine) 객체와 [`Coroutine`](#collections.abc.Coroutine "collections.abc.Coroutine") ABC의 인스턴스는 모두 이 ABC의 인스턴스입니다.

  참고

  CPython에서, 제너레이터 기반 코루틴([`@types.coroutine`](types.md#types.coroutine "types.coroutine")으로 데코레이트 된 [제너레이터](../glossary.md#term-generator))은 [`__await__()`](../reference/datamodel.md#object.__await__ "object.__await__") 메서드가 없더라도 *어웨이터블*입니다. 이들에 대해 `isinstance(gencoro, Awaitable)`을 사용하면 `False`가 반환됩니다. 이들을 감지하려면 [`inspect.isawaitable()`](inspect.md#inspect.isawaitable "inspect.isawaitable")을 사용하세요.

  버전 3.5에 추가.

**class collections.abc.Coroutine**
  [코루틴](../glossary.md#term-coroutine) 호환 클래스의 ABC. [코루틴 객체(Coroutine Objects)](../reference/datamodel.md#coroutine-objects)에 정의된 다음 메서드를 구현합니다: [`send()`](../reference/datamodel.md#coroutine.send "coroutine.send"), [`throw()`](../reference/datamodel.md#coroutine.throw "coroutine.throw") 및 [`close()`](../reference/datamodel.md#coroutine.close "coroutine.close"). 사용자 정의 구현은 [`__await__()`](../reference/datamodel.md#object.__await__ "object.__await__")도 구현해야 합니다. 모든 [`Coroutine`](#collections.abc.Coroutine "collections.abc.Coroutine") 인스턴스는 [`Awaitable`](#collections.abc.Awaitable "collections.abc.Awaitable")의 인스턴스이기도 합니다.

  참고

  CPython에서, 제너레이터 기반 코루틴([`@types.coroutine`](types.md#types.coroutine "types.coroutine")으로 데코레이트 된 [제너레이터](../glossary.md#term-generator))은 [`__await__()`](../reference/datamodel.md#object.__await__ "object.__await__") 메서드가 없더라도 *어웨이터블*입니다. 이들에 대해 `isinstance(gencoro, Coroutine)`을 사용하면 `False`가 반환됩니다. 이들을 감지하려면 [`inspect.isawaitable()`](inspect.md#inspect.isawaitable "inspect.isawaitable")을 사용하세요.

  형 어노테이션에서 `Coroutine`을 사용하는 방법에 대한 자세한 내용은 [제너레이터와 코루틴 어노테이트 하기](typing.md#annotating-generators-and-coroutines)를 참조하세요. 형 매개 변수의 가변성과 순서는 [`Generator`](#collections.abc.Generator "collections.abc.Generator")의 것과 일치합니다.

  버전 3.5에 추가.

**class collections.abc.AsyncIterable**
  `__aiter__` 메서드를 제공하는 클래스의 ABC. [비동기 이터러블](../glossary.md#term-asynchronous-iterable)의 정의도 참조하십시오.

  버전 3.5에 추가.

**class collections.abc.AsyncIterator**
  `__aiter__` 와 `__anext__` 메서드를 제공하는 클래스의 ABC. [비동기 이터레이터](../glossary.md#term-asynchronous-iterator)의 정의도 참조하십시오.

  버전 3.5에 추가.

**class collections.abc.AsyncGenerator**
  [**PEP 525**](https://peps.python.org/pep-0525/)와 [**PEP 492**](https://peps.python.org/pep-0492/)에 정의된 프로토콜을 구현하는 [비동기 제너레이터](../glossary.md#term-asynchronous-generator) 클래스의 ABC.

  형 어노테이션에서 `AsyncGenerator`를 사용하는 방법에 대한 자세한 내용은 [제너레이터와 코루틴 어노테이트 하기](typing.md#annotating-generators-and-coroutines)를 참조하세요.

  버전 3.6에 추가.

**class collections.abc.Buffer**
  [버퍼 프로토콜](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects)을 구현하는 [`__buffer__()`](../reference/datamodel.md#object.__buffer__ "object.__buffer__") 메서드를 제공하는 클래스의 ABC. [**PEP 688**](https://peps.python.org/pep-0688/)을 참조하세요.

  버전 3.12에 추가.

## 예제와 조리법

ABC들은 클래스나 인스턴스가 특정 기능을 제공하는지 묻는 것을 허용합니다, 예를 들어:

```python
size = None
if isinstance(myvar, collections.abc.Sized):
    size = len(myvar)
```

ABC 중 일부는 믹스인으로도 유용하여 컨테이너 API를 지원하는 클래스를 쉽게 개발할 수 있게 합니다. 예를 들어, 전체 [`Set`](#collections.abc.Set "collections.abc.Set") API를 지원하는 클래스를 작성하려면, [`__contains__()`](../reference/datamodel.md#object.__contains__ "object.__contains__"), [`__iter__()`](../builtins/stdtypes.md#container.__iter__ "container.__iter__") 및 [`__len__()`](../reference/datamodel.md#object.__len__ "object.__len__")의 세 가지 하부 추상 메서드 만 제공하면 됩니다. ABC는 `__and__()`와 [`isdisjoint()`](../builtins/stdtypes.md#frozenset.isdisjoint "frozenset.isdisjoint")와 같은 나머지 메서드를 제공합니다:

```python
class ListBasedSet(collections.abc.Set):
    ''' 속도보다 공간을 선호하고 집합 원소가
        해시 가능할 필요가 없는 대안 집합 구현. '''
    def __init__(self, iterable):
        self.elements = lst = []
        for value in iterable:
            if value not in lst:
                lst.append(value)

    def __iter__(self):
        return iter(self.elements)

    def __contains__(self, value):
        return value in self.elements

    def __len__(self):
        return len(self.elements)

s1 = ListBasedSet('abcdef')
s2 = ListBasedSet('defghi')
overlap = s1 & s2            # __and__() 메서드는 자동으로 지원됩니다
```

[`Set`](#collections.abc.Set "collections.abc.Set")과 [`MutableSet`](#collections.abc.MutableSet "collections.abc.MutableSet")을 믹스인으로 사용할 때의 주의 사항:

1. 일부 집합 연산은 새로운 집합을 만들기 때문에, 기본 믹스인 메서드는 [이터러블](../glossary.md#term-iterable)로부터 새 인스턴스를 만드는 방법이 필요합니다. 클래스 생성자가 `ClassName(iterable)` 형식의 서명을 가진 것으로 가정합니다. 이 가정은 새로운 집합을 생성하기 위해 `cls(iterable)`를 호출하는 `_from_iterable()`이라는 내부 [`classmethod`](../builtins/functions.md#classmethod "classmethod")로 분리되었습니다. [`Set`](#collections.abc.Set "collections.abc.Set") 믹스인이 다른 생성자 서명을 갖는 클래스에서 사용되고 있으면, 이터러블 인자로부터 새 인스턴스를 생성할 수 있는 클래스 메서드나 일반 메서드로 `_from_iterable()`을 재정의해야 합니다.
2. 비교를 재정의하려면 (의미는 고정되었으므로, 아마도 속도 때문에), [`__le__()`](../reference/datamodel.md#object.__le__ "object.__le__")와 [`__ge__()`](../reference/datamodel.md#object.__ge__ "object.__ge__")를 재정의하십시오, 그러면 다른 연산은 자동으로 맞춰집니다.
3. [`Set`](#collections.abc.Set "collections.abc.Set") 믹스인은 집합의 해시값을 계산하는 `_hash()` 메서드를 제공합니다; 하지만, 모든 집합이 [해시 가능](../glossary.md#term-hashable)하거나 불변인 것은 아니므로 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__")는 정의되지 않습니다. 믹스인을 사용하여 집합에 해시 가능성을 추가하려면, `Set`과 [`Hashable`](#collections.abc.Hashable "collections.abc.Hashable")을 모두 상속한 다음 `__hash__ = Set._hash`를 정의하세요.

더 보기

- [`MutableSet`](#collections.abc.MutableSet "collections.abc.MutableSet")으로 구축한 예제 [OrderedSet 조리법](https://code.activestate.com/recipes/576694/).
- ABC에 대한 자세한 내용은, [`abc`](abc.md#module-abc "abc: Abstract base classes according to :pep:`3119`.") 모듈과 [**PEP 3119**](https://peps.python.org/pep-3119/)를 참조하십시오.
