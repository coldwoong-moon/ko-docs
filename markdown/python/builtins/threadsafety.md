<!-- 원문: https://docs.python.org/3.15/builtins/threadsafety.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 스레드 안전 보장

이 페이지는 파이썬의 자유 스레드 빌드에서 내장형에 대한 스레드 안전 보장을 설명합니다. 여기에 설명된 보장은 [GIL](../glossary.md#term-GIL)이 비활성화된 상태(자유 스레드 모드)로 파이썬을 사용할 때 적용됩니다. GIL이 활성화되면, 대부분의 연산은 묵시적으로 직렬화됩니다.

자유 스레드 파이썬에서 스레드 안전한 코드를 작성하는 것에 대한 일반적인 지침은 [자유 스레딩에 대한 파이썬 지원](../howto/free-threading-python.md#freethreading-python-howto)를 참조하세요.

## 스레드 안전 수준

C API 설명서는 각 함수의 스레드 안전 보장을 설명하기 위해 다음 수준을 사용합니다. 수준은 가장 덜 안전한 것부터 가장 안전한 것의 순서로 나열되어 있습니다.

### 비호환

외부 동기화를 사용하더라도 동시 사용에 안전하게 만들 수 없는 함수나 연산. 비호환 코드는 일반적으로 동기화되지 않은 방식으로 전역 상태에 액세스하며, 프로그램의 수명 동안 하나의 스레드에서만 호출해야 합니다.

예: 시그널 처리기나 환경 변수와 같은 프로세스 전체의 상태를 수정하는 함수. 외부 록을 사용하더라도, 임의의 스레드에서의 동시 호출이 런타임이나 다른 라이브러리와 충돌할 수 있습니다.

### 호환

예를 들어 각 호출이 진행되는 동안 [록](../glossary.md#term-lock)을 잡는 것과 같이, 호출자가 적절한 외부 동기화를 제공한다는 *조건으로* 여러 스레드에서 호출해도 안전한 함수나 연산. 이러한 동기화가 없으면, 동시 호출은 [경쟁 조건](../glossary.md#term-race-condition)이나 [데이터 경쟁](../glossary.md#term-data-race)을 일으킬 수 있습니다.

예: 내부 상태가 록으로 보호되지 않는 객체에서 읽거나 객체에 쓰는 함수. 호출자는 두 스레드가 같은 객체에 동시에 액세스하지 않도록 해야 합니다.

### 서로 다른 객체에 대해 안전

각 스레드가 **서로 다른** 객체에 대해 작업하는 한, 외부 동기화 없이 여러 스레드에서 호출해도 안전한 함수나 연산. 두 스레드가 함수를 동시에 호출할 수 있지만, 같은 객체(또는 하부 상태를 공유하는 객체들)를 인자로 전달해서는 안 됩니다.

예: 원자적이지 않은 쓰기를 사용하여 구조체의 필드를 수정하는 함수. 두 스레드가 각각 자신의 구조체 인스턴스에 대해 함수를 안전하게 호출할 수 있지만, *같은* 인스턴스에 대한 동시 호출에는 외부 동기화가 필요합니다.

### 공유 객체에 대해 안전

**같은** 객체에 대한 동시 사용에 안전한 함수나 연산. 구현은 내부 동기화([객체별 록](../glossary.md#term-per-object-lock)이나 [임계 구역](https://docs.python.org/3.15/c-api/synchronization.html#python-critical-section-api)과 같은)를 사용하여 공유 가변 상태를 보호하므로, 호출자가 자체 록을 제공할 필요가 없습니다.

예: [`PyList_GetItemRef()`](https://docs.python.org/3.15/c-api/list.html#c.PyList_GetItemRef "PyList_GetItemRef")는 같은 [`PyListObject`](https://docs.python.org/3.15/c-api/list.html#c.PyListObject "PyListObject")에 대해 여러 스레드에서 호출할 수 있습니다. 내부 동기화를 사용하여 액세스를 직렬화합니다.

### 원자적

다른 스레드에 대해 [원자적](../glossary.md#term-atomic-operation)으로 보이는 함수나 연산. 다른 스레드의 관점에서는 순간적으로 실행됩니다. 이것은 가장 강력한 형태의 스레드 안전입니다.

예: [`PyMutex_IsLocked()`](https://docs.python.org/3.15/c-api/synchronization.html#c.PyMutex_IsLocked "PyMutex_IsLocked")는 뮤텍스 상태를 원자적으로 읽으며 언제든지 어떤 스레드에서도 호출할 수 있습니다.

## 리스트 객체의 스레드 안전

[`list`](stdtypes.md#list "list")에서 하나의 요소를 읽는 것은 [원자적](../glossary.md#term-atomic-operation)입니다:

```python
lst[i]   # list.__getitem__
```

다음 메서드는 리스트를 탐색하면서 각 항목에 대해 [원자적](../glossary.md#term-atomic-operation) 읽기를 사용하여 기능을 수행합니다. 이는 동시 수정의 영향을 받은 결과를 반환할 수 있음을 의미합니다:

```python
item in lst
lst.index(item)
lst.count(item)
```

위의 모든 연산은 [객체별 록](../glossary.md#term-per-object-lock)의 획득을 피합니다. 동시 수정을 블록하지 않습니다. 록을 잡고 있는 다른 연산은 이들이 중간 상태를 관찰하는 것을 막지 않습니다.

여기서부터 나오는 다른 모든 연산은 [객체별 록](../glossary.md#term-per-object-lock)을 사용하여 블록합니다.

`lst[i] = x`를 통해 하나의 항목을 쓰는 것은 여러 스레드에서 호출해도 안전하며 리스트를 손상하지 않습니다.

다음 연산은 새 객체를 반환하며 다른 스레드에 [원자적](../glossary.md#term-atomic-operation)으로 보입니다:

```python
lst1 + lst2    # concatenates two lists into a new list
x * lst        # repeats lst x times into a new list
lst.copy()     # returns a shallow copy of the list
```

시프트가 필요 없이 하나의 요소에 대해서만 작업하는 다음 메서드는 [원자적](../glossary.md#term-atomic-operation)입니다:

```python
lst.append(x)  # append to the end of the list, no shifting required
lst.pop()      # pop element from the end of the list, no shifting required
```

[`clear()`](stdtypes.md#list.clear "list.clear") 메서드도 [원자적](../glossary.md#term-atomic-operation)입니다. 다른 스레드는 요소가 제거되는 것을 관찰할 수 없습니다.

[`sort()`](stdtypes.md#list.sort "list.sort") 메서드는 [원자적](../glossary.md#term-atomic-operation)이 아닙니다. 다른 스레드는 정렬 중의 중간 상태를 관찰할 수 없지만, 정렬이 진행되는 동안 리스트는 비어 있는 것처럼 보입니다.

다음 연산은 여러 요소를 제자리에서 수정하므로 [록 프리](../glossary.md#term-lock-free) 연산이 중간 상태를 관찰하도록 허용할 수 있습니다:

```python
lst.insert(idx, item)  # shifts elements
lst.pop(idx)           # idx not at the end of the list, shifts elements
lst *= x               # copies elements in place
```

[`remove()`](stdtypes.md#list.remove "list.remove") 메서드는 요소 비교가 ([`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__")를 통해) 임의의 파이썬 코드를 실행할 수 있으므로 동시 수정을 허용할 수 있습니다.

[`extend()`](stdtypes.md#list.extend "list.extend")는 여러 스레드에서 호출해도 안전합니다. 하지만, 그 보장은 전달된 이터러블에 따라 달라집니다. 이터러블이 [`list`](stdtypes.md#list "list"), [`tuple`](stdtypes.md#tuple "tuple"), [`set`](stdtypes.md#set "set"), [`frozenset`](stdtypes.md#frozenset "frozenset"), [`dict`](stdtypes.md#dict "dict") 또는 [딕셔너리 뷰 객체](stdtypes.md#dict-views)(하지만 이들의 서브 클래스는 아닙니다)이면, `extend` 연산은 이터러블에 대한 동시 수정으로부터 안전합니다. 그렇지 않으면, 다른 스레드가 동시에 수정할 수 있는 이터레이터가 만들어집니다. `lst += iterable`을 사용하여 리스트를 다른 이터러블과 제자리에서 이어붙일 때도 마찬가지입니다.

마찬가지로, `lst[i:j] = iterable`로 리스트 슬라이스에 대입하는 것은 여러 스레드에서 호출해도 안전하지만, `iterable`은 그것도 [`list`](stdtypes.md#list "list")(하지만 서브 클래스는 아닙니다)일 때만 잠깁니다.

여러 번의 액세스가 수반되는 연산과 이터레이션은 절대로 원자적이지 않습니다. 예를 들면:

```python
# NOT atomic: read-modify-write
lst[i] = lst[i] + 1

# NOT atomic: check-then-act
if lst:
    item = lst.pop()

# NOT thread-safe: iteration while modifying
for item in lst:
    process(item)  # another thread may modify lst
```

스레드 간에 [`list`](stdtypes.md#list "list") 인스턴스를 공유할 때는 외부 동기화를 고려하세요.

## 딕셔너리 객체의 스레드 안전

[`dict`](stdtypes.md#dict "dict") 생성자로 딕셔너리를 만드는 것은 인자가 `dict`나 [`tuple`](stdtypes.md#tuple "tuple")일 때 원자적입니다. [`dict.fromkeys()`](stdtypes.md#dict.fromkeys "dict.fromkeys") 메서드를 사용할 때, 딕셔너리 생성은 인자가 `dict`, `tuple`, [`set`](stdtypes.md#set "set") 또는 [`frozenset`](stdtypes.md#frozenset "frozenset")일 때 원자적입니다.

다음 연산과 함수는 [록 프리](../glossary.md#term-lock-free)이며 [원자적](../glossary.md#term-atomic-operation)입니다.

```python
d[key]       # dict.__getitem__
d.get(key)   # dict.get
key in d     # dict.__contains__
len(d)       # dict.__len__
```

여기서부터 나오는 다른 모든 연산은 [객체별 록](../glossary.md#term-per-object-lock)을 잡습니다.

하나의 항목을 쓰거나 제거하는 것은 여러 스레드에서 호출해도 안전하며 딕셔너리를 손상하지 않습니다:

```python
d[key] = value        # write
del d[key]            # delete
d.pop(key)            # remove and return
d.popitem()           # remove and return last item
d.setdefault(key, v)  # insert if missing
```

이 연산들은 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__")를 사용하여 키를 비교할 수 있으며, 이는 임의의 파이썬 코드를 실행할 수 있습니다. 이러한 비교 중에, 다른 스레드가 딕셔너리를 수정할 수 있습니다. `__eq__()`를 C로 구현하는 [`str`](stdtypes.md#str "str"), [`int`](functions.md#int "int"), [`float`](functions.md#float "float")와 같은 내장형의 경우, 비교 중에 하부 록이 해제되지 않으므로 이는 문제가 되지 않습니다.

다음 연산은 새 객체를 반환하며 연산이 진행되는 동안 [객체별 록](../glossary.md#term-per-object-lock)을 잡습니다:

```python
d.copy()      # returns a shallow copy of the dictionary
d | other     # merges two dicts into a new dict
d.keys()      # returns a new dict_keys view object
d.values()    # returns a new dict_values view object
d.items()     # returns a new dict_items view object
```

[`clear()`](stdtypes.md#dict.clear "dict.clear") 메서드는 진행되는 동안 록을 잡습니다. 다른 스레드는 요소가 제거되는 것을 관찰할 수 없습니다.

다음 연산은 두 딕셔너리를 모두 잠급니다. [`update()`](stdtypes.md#dict.update "dict.update")와 `|=`의 경우, 이는 다른 피연산자가 표준 딕셔너리 이터레이터를 사용하는 [`dict`](stdtypes.md#dict "dict")(하지만 이터레이션을 재정의하는 서브 클래스는 아닙니다)일 때만 적용됩니다. 동등 비교의 경우, 이는 `dict`와 그 서브 클래스에 적용됩니다:

```python
d.update(other_dict)  # both locked when other_dict is a dict
d |= other_dict       # both locked when other_dict is a dict
d == other_dict       # both locked for dict and subclasses
```

모든 비교 연산은 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__")를 사용하여 값도 비교하므로, 내장형이 아닌 형의 경우 비교 중에 록이 해제될 수 있습니다.

[`fromkeys()`](stdtypes.md#dict.fromkeys "dict.fromkeys")는 이터러블이 정확히 [`dict`](stdtypes.md#dict "dict"), [`set`](stdtypes.md#set "set") 또는 [`frozenset`](stdtypes.md#frozenset "frozenset")일 때(서브 클래스는 아닙니다) 새 딕셔너리와 이터러블을 모두 잠급니다:

```python
dict.fromkeys(a_dict)      # locks both
dict.fromkeys(a_set)       # locks both
dict.fromkeys(a_frozenset) # locks both
```

딕셔너리가 아닌 이터러블로 갱신할 때는, 대상 딕셔너리만 잠깁니다. 다른 스레드가 이터러블을 동시에 수정할 수 있습니다:

```python
d.update(iterable)        # iterable is not a dict: only d locked
d |= iterable             # iterable is not a dict: only d locked
dict.fromkeys(iterable)   # iterable is not a dict/set/frozenset: only result locked
```

여러 번의 액세스가 수반되는 연산과 이터레이션은 절대로 원자적이지 않습니다:

```python
# NOT atomic: read-modify-write
d[key] = d[key] + 1

# NOT atomic: check-then-act (TOCTOU)
if key in d:
    del d[key]

# NOT thread-safe: iteration while modifying
for key, value in d.items():
    process(key)  # another thread may modify d
```

검사 시점과 사용 시점의 불일치(TOCTOU) 문제를 피하려면, 원자적 연산을 사용하거나 예외를 처리하세요:

```python
# Use pop() with default instead of check-then-delete
d.pop(key, None)

# Or handle the exception
try:
    del d[key]
except KeyError:
    pass
```

다른 스레드가 수정할 수 있는 딕셔너리를 안전하게 이터레이트 하려면, 사본을 이터레이트 하세요:

```python
# Make a copy to iterate safely
for key, value in d.copy().items():
    process(key)
```

스레드 간에 [`dict`](stdtypes.md#dict "dict") 인스턴스를 공유할 때는 외부 동기화를 고려하세요.

## 집합 객체의 스레드 안전

[`len()`](functions.md#len "len") 함수는 록 프리이며 [원자적](../glossary.md#term-atomic-operation)입니다.

다음 읽기 연산은 록 프리입니다. 동시 수정을 블록하지 않으며 객체별 록을 잡고 있는 연산의 중간 상태를 관찰할 수 있습니다:

```python
elem in s    # set.__contains__
```

이 연산은 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__")를 사용하여 요소를 비교할 수 있으며, 이는 임의의 파이썬 코드를 실행할 수 있습니다. 이러한 비교 중에, 다른 스레드가 집합을 수정할 수 있습니다. [`str`](stdtypes.md#str "str"), [`int`](functions.md#int "int"), [`float`](functions.md#float "float")와 같은 내장형의 경우, `__eq__()`는 비교 중에 하부 록을 해제하지 않으므로 이는 문제가 되지 않습니다.

여기서부터 나오는 다른 모든 연산은 객체별 록을 잡습니다.

하나의 요소를 추가하거나 제거하는 것은 여러 스레드에서 호출해도 안전하며 집합을 손상하지 않습니다:

```python
s.add(elem)      # add element
s.remove(elem)   # remove element, raise if missing
s.discard(elem)  # remove element if present
s.pop()          # remove and return arbitrary element
```

이 연산들도 요소를 비교하므로, 위와 같은 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__") 고려 사항이 적용됩니다.

[`copy()`](stdtypes.md#set.copy "set.copy") 메서드는 새 객체를 반환하며, 진행되는 동안 객체별 록을 잡으므로 항상 원자적입니다.

[`clear()`](stdtypes.md#set.clear "set.clear") 메서드는 진행되는 동안 록을 잡습니다. 다른 스레드는 요소가 제거되는 것을 관찰할 수 없습니다.

다음 연산은 [`set`](stdtypes.md#set "set")이나 [`frozenset`](stdtypes.md#frozenset "frozenset")만 피연산자로 받아들이며 항상 두 객체를 모두 잠급니다:

```python
s |= other                   # other must be set/frozenset
s &= other                   # other must be set/frozenset
s -= other                   # other must be set/frozenset
s ^= other                   # other must be set/frozenset
s & other                    # other must be set/frozenset
s | other                    # other must be set/frozenset
s - other                    # other must be set/frozenset
s ^ other                    # other must be set/frozenset
```

[`set.update()`](stdtypes.md#set.update "set.update"), [`set.union()`](stdtypes.md#set.union "set.union"), [`set.intersection()`](stdtypes.md#set.intersection "set.intersection"), [`set.difference()`](stdtypes.md#set.difference "set.difference")는 여러 이터러블을 인자로 받을 수 있습니다. 이들은 모두 전달된 모든 이터러블을 이터레이트 하며 다음을 수행합니다:

> - [`set.update()`](stdtypes.md#set.update "set.update")와 [`set.union()`](stdtypes.md#set.union "set.union")은 다른 피연산자가 [`set`](stdtypes.md#set "set"), [`frozenset`](stdtypes.md#frozenset "frozenset") 또는 [`dict`](stdtypes.md#dict "dict")일 때만 두 객체를 모두 잠급니다.
> - [`set.intersection()`](stdtypes.md#set.intersection "set.intersection")과 [`set.difference()`](stdtypes.md#set.difference "set.difference")는 항상 모든 객체를 잠그려고 시도합니다.

[`set.symmetric_difference()`](stdtypes.md#set.symmetric_difference "set.symmetric_difference")는 두 객체를 모두 잠그려고 시도합니다.

위 메서드의 갱신 변형들 사이에도 몇 가지 차이점이 있습니다:

> - [`set.difference_update()`](stdtypes.md#set.difference_update "set.difference_update")와 [`set.intersection_update()`](stdtypes.md#set.intersection_update "set.intersection_update")는 모든 객체를 하나씩 잠그려고 시도합니다.
> - [`set.symmetric_difference_update()`](stdtypes.md#set.symmetric_difference_update "set.symmetric_difference_update")는 인자가 [`set`](stdtypes.md#set "set"), [`frozenset`](stdtypes.md#frozenset "frozenset") 또는 [`dict`](stdtypes.md#dict "dict") 형일 때만 인자를 잠급니다.

다음 메서드는 항상 두 객체를 모두 잠그려고 시도합니다:

```python
s.isdisjoint(other)          # both locked
s.issubset(other)            # both locked
s.issuperset(other)          # both locked
```

여러 번의 액세스가 수반되는 연산과 이터레이션은 절대로 원자적이지 않습니다:

```python
# NOT atomic: check-then-act
if elem in s:
      s.remove(elem)

# NOT thread-safe: iteration while modifying
for elem in s:
      process(elem)  # another thread may modify s
```

스레드 간에 [`set`](stdtypes.md#set "set") 인스턴스를 공유할 때는 외부 동기화를 고려하세요. 자세한 정보는 [자유 스레딩에 대한 파이썬 지원](../howto/free-threading-python.md#freethreading-python-howto)를 참조하세요.

## bytearray 객체의 스레드 안전

> [`len()`](functions.md#len "len") 함수는 록 프리이며 [원자적](../glossary.md#term-atomic-operation)입니다.
>
> 이어붙이기와 비교는 버퍼 프로토콜을 사용하는데, 이는 크기 조정을 막지만 객체별 록을 잡지는 않습니다. 이 연산들은 동시 수정의 중간 상태를 관찰할 수 있습니다:
>
> ```python
> ba + other    # may observe concurrent writes
> ba == other   # may observe concurrent writes
> ba < other    # may observe concurrent writes
> ```
>
> 여기서부터 나오는 다른 모든 연산은 객체별 록을 잡습니다.
>
> 하나의 요소나 슬라이스를 읽는 것은 여러 스레드에서 호출해도 안전합니다:
>
> ```python
> ba[i]        # bytearray.__getitem__
> ba[i:j]      # slice
> ```
>
> 다음 연산은 여러 스레드에서 호출해도 안전하며 bytearray를 손상하지 않습니다:
>
> ```python
> ba[i] = x         # write single byte
> ba[i:j] = values  # write slice
> ba.append(x)      # append single byte
> ba.extend(other)  # extend with iterable
> ba.insert(i, x)   # insert single byte
> ba.pop()          # remove and return last byte
> ba.pop(i)         # remove and return byte at index
> ba.remove(x)      # remove first occurrence
> ba.reverse()      # reverse in place
> ba.clear()        # remove all bytes
> ```
>
> 슬라이스 대입은 *values*가 [`bytearray`](stdtypes.md#bytearray "bytearray")일 때 두 객체를 모두 잠급니다:
>
> ```python
> ba[i:j] = other_bytearray  # 둘 다 잠깁니다
> ```
>
> 다음 연산은 새 객체를 반환하며 진행되는 동안 객체별 록을 잡습니다:
>
> ```python
> ba.copy()     # returns a shallow copy
> ba * n        # repeat into new bytearray
> ```
>
> 멤버십 검사는 진행되는 동안 록을 잡습니다:
>
> ```python
> x in ba       # bytearray.__contains__
> ```
>
> 다른 모든 bytearray 메서드([`find()`](stdtypes.md#bytearray.find "bytearray.find"), [`replace()`](stdtypes.md#bytearray.replace "bytearray.replace"), [`split()`](stdtypes.md#bytearray.split "bytearray.split"), [`decode()`](stdtypes.md#bytearray.decode "bytearray.decode") 등)는 진행되는 동안 객체별 록을 잡습니다.
>
> 여러 번의 액세스가 수반되는 연산과 이터레이션은 절대로 원자적이지 않습니다:
>
> ```python
> # NOT atomic: check-then-act
> if x in ba:
>     ba.remove(x)
>
> # NOT thread-safe: iteration while modifying
> for byte in ba:
>     process(byte)  # another thread may modify ba
> ```
>
> 다른 스레드가 수정할 수 있는 bytearray를 안전하게 이터레이트 하려면, 사본을 이터레이트 하세요:
>
> ```python
> # Make a copy to iterate safely
> for byte in ba.copy():
>     process(byte)
> ```
>
> 스레드 간에 [`bytearray`](stdtypes.md#bytearray "bytearray") 인스턴스를 공유할 때는 외부 동기화를 고려하세요. 자세한 정보는 [자유 스레딩에 대한 파이썬 지원](../howto/free-threading-python.md#freethreading-python-howto)를 참조하세요.

## memoryview 객체의 스레드 안전

[`memoryview`](stdtypes.md#memoryview "memoryview") 객체는 복사하지 않고 하부 객체의 내부 데이터에 대한 액세스를 제공합니다. 스레드 안전은 메모리 뷰 자체와 하부 버퍼 제공자 모두에 달려 있습니다.

메모리 뷰 구현은 [자유 스레드 빌드](../glossary.md#term-free-threaded-build)에서 원자적 연산을 사용하여 자신의 내보내기를 추적합니다. 메모리 뷰의 생성과 해제는 스레드 안전합니다. 어트리뷰트 액세스(예를 들어, [`shape`](stdtypes.md#memoryview.shape "memoryview.shape"), [`format`](stdtypes.md#memoryview.format "memoryview.format"))는 메모리 뷰의 수명 동안 불변인 필드를 읽으므로, 메모리 뷰가 해제되지 않은 한 동시 읽기는 안전합니다.

하지만, 메모리 뷰를 통해 액세스하는 실제 데이터는 하부 객체가 소유합니다. 이 데이터에 대한 동시 액세스는 하부 객체가 이를 지원하는 경우에만 안전합니다:

- [`bytes`](stdtypes.md#bytes "bytes")와 같은 불변 객체의 경우, 여러 메모리 뷰를 통한 동시 읽기는 안전합니다.
- [`bytearray`](stdtypes.md#bytearray "bytearray")와 같은 가변 객체의 경우, 외부 동기화 없이 여러 스레드에서 같은 메모리 영역을 읽고 쓰는 것은 안전하지 않으며 데이터 손상을 일으킬 수 있습니다. 가변 객체의 읽기 전용 메모리 뷰라 하더라도 하부 객체가 다른 스레드에서 수정되면 데이터 경쟁을 막지 못한다는 점에 유의하세요.

```python
# NOT safe: concurrent writes to the same buffer
data = bytearray(1000)
view = memoryview(data)
# Thread 1: view[0:500] = b'x' * 500
# Thread 2: view[0:500] = b'y' * 500
```

```python
# Safe: use a lock for concurrent access
import threading
lock = threading.Lock()
data = bytearray(1000)
view = memoryview(data)

with lock:
    view[0:500] = b'x' * 500
```

메모리 뷰가 내보내진 동안 하부 객체의 크기를 조정하거나 재할당하면([`bytearray.resize()`](stdtypes.md#bytearray.resize "bytearray.resize")를 호출하는 것과 같이) [`BufferError`](exceptions.md#BufferError "BufferError")가 발생합니다. 이는 스레드 사용 여부와 관계없이 적용됩니다.
