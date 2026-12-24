<!-- 원문: https://docs.python.org/3.15/howto/sorting.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 정렬 기법

파이썬 리스트에는 리스트를 제자리에서(in-place) 수정하는 내장 [`list.sort()`](../builtins/stdtypes.md#list.sort "list.sort") 메서드가 있습니다. 또한, 이터러블로부터 새로운 정렬된 리스트를 만드는 [`sorted()`](../builtins/functions.md#sorted "sorted") 내장 함수가 있습니다.

이 문서에서는, 파이썬을 사용하여 데이터를 정렬하는 다양한 기술을 살펴봅니다.

## 정렬 기초

간단한 오름차순 정렬은 매우 쉽습니다; 그저 [`sorted()`](../builtins/functions.md#sorted "sorted") 함수를 호출하면 됩니다. 새로운 정렬된 리스트를 반환합니다:

```pycon
>>> sorted([5, 2, 3, 1, 4])
[1, 2, 3, 4, 5]
```

[`list.sort()`](../builtins/stdtypes.md#list.sort "list.sort") 메서드를 사용할 수도 있습니다. 리스트를 제자리에서 수정합니다 (그리고 혼동을 피하고자 `None`을 반환합니다). 일반적으로 [`sorted()`](../builtins/functions.md#sorted "sorted")보다 덜 편리합니다 - 하지만 원래 목록이 필요하지 않다면, 이것이 약간 더 효율적입니다.

```pycon
>>> a = [5, 2, 3, 1, 4]
>>> a.sort()
>>> a
[1, 2, 3, 4, 5]
```

또 다른 점은 [`list.sort()`](../builtins/stdtypes.md#list.sort "list.sort") 메서드가 리스트에게만 정의된다는 것입니다. 이와 달리, [`sorted()`](../builtins/functions.md#sorted "sorted") 함수는 모든 이터러블을 받아들입니다.

```pycon
>>> sorted({1: 'D', 2: 'B', 3: 'B', 4: 'E', 5: 'A'})
[1, 2, 3, 4, 5]
```

## 키 함수

[`list.sort()`](../builtins/stdtypes.md#list.sort "list.sort") 메서드와 함수 [`sorted()`](../builtins/functions.md#sorted "sorted"), [`min()`](../builtins/functions.md#min "min"), [`max()`](../builtins/functions.md#max "max"), [`heapq.nsmallest()`](../library/heapq.md#heapq.nsmallest "heapq.nsmallest"), [`heapq.nlargest()`](../library/heapq.md#heapq.nlargest "heapq.nlargest")에는, 비교하기 전에 각 리스트 요소에 대해 호출할 함수(또는 다른 콜러블)를 지정하는 *key* 매개변수가 있습니다.

예를 들어, 다음은 [`str.casefold()`](../builtins/stdtypes.md#str.casefold "str.casefold")를 사용한 대소문자를 구분하지 않는 문자열 비교입니다:

```pycon
>>> sorted("This is a test string from Andrew".split(), key=str.casefold)
['a', 'Andrew', 'from', 'is', 'string', 'test', 'This']
```

*key* 매개 변수의 값은 단일 인자를 취하고 정렬 목적으로 사용할 키를 반환하는 함수(또는 다른 콜러블)여야 합니다. 키 함수가 각 입력 레코드에 대해 정확히 한 번 호출되기 때문에 이 기법은 빠릅니다.

일반적인 패턴은 객체의 인덱스 중 일부를 키로 사용하여 복잡한 객체를 정렬하는 것입니다. 예를 들어:

```pycon
>>> student_tuples = [
...     ('john', 'A', 15),
...     ('jane', 'B', 12),
...     ('dave', 'B', 10),
... ]
>>> sorted(student_tuples, key=lambda student: student[2])   # 나이로 정렬합니다
[('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]
```

같은 기법이 이름있는 어트리뷰트를 갖는 객체에서도 작동합니다. 예를 들어:

```pycon
>>> class Student:
...     def __init__(self, name, grade, age):
...         self.name = name
...         self.grade = grade
...         self.age = age
...     def __repr__(self):
...         return repr((self.name, self.grade, self.age))

>>> student_objects = [
...     Student('john', 'A', 15),
...     Student('jane', 'B', 12),
...     Student('dave', 'B', 10),
... ]
>>> sorted(student_objects, key=lambda student: student.age)   # 나이로 정렬합니다
[('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]
```

이름 붙은 어트리뷰트를 가진 객체는 위에서 보인 것처럼 일반 클래스로 만들거나, [`dataclass`](../library/dataclasses.md#dataclasses.dataclass "dataclasses.dataclass")나 [네임드 튜플](../glossary.md#term-named-tuple)의 인스턴스일 수 있습니다.

## operator 모듈 함수와 부분 함수 평가

위에서 보여준 [키 함수](../glossary.md#term-key-function) 패턴은 매우 일반적이므로, 파이썬은 액세스 함수를 더 쉽고 빠르게 만드는 편리 함수를 제공합니다. [`operator`](../library/operator.md#module-operator "operator: Functions corresponding to the standard operators.") 모듈에는 [`itemgetter()`](../library/operator.md#operator.itemgetter "operator.itemgetter"), [`attrgetter()`](../library/operator.md#operator.attrgetter "operator.attrgetter") 및 [`methodcaller()`](../library/operator.md#operator.methodcaller "operator.methodcaller") 함수가 있습니다.

이러한 함수를 사용하면, 위의 예제가 더 간단 해지고 빨라집니다:

```pycon
>>> from operator import itemgetter, attrgetter

>>> sorted(student_tuples, key=itemgetter(2))
[('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]

>>> sorted(student_objects, key=attrgetter('age'))
[('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]
```

operator 모듈 함수는 다중 수준의 정렬을 허용합니다. 예를 들어, 먼저 *grade*로 정렬한 다음 *age*로 정렬하려면, 이렇게 합니다:

```pycon
>>> sorted(student_tuples, key=itemgetter(1,2))
[('john', 'A', 15), ('dave', 'B', 10), ('jane', 'B', 12)]

>>> sorted(student_objects, key=attrgetter('grade', 'age'))
[('john', 'A', 15), ('dave', 'B', 10), ('jane', 'B', 12)]
```

[`functools`](../library/functools.md#module-functools "functools: Higher-order functions and operations on callable objects.") 모듈은 키 함수를 만드는 또 다른 유용한 도구를 제공합니다. [`partial()`](../library/functools.md#functools.partial "functools.partial") 함수는 인자가 여러 개인 함수의 [항수(arity)](https://en.wikipedia.org/wiki/Arity)를 줄여서 키 함수로 사용하기에 적합하게 만들 수 있습니다.

```pycon
>>> from functools import partial
>>> from unicodedata import normalize

>>> names = 'Zoë Åbjørn Núñez Élana Zeke Abe Nubia Eloise'.split()

>>> sorted(names, key=partial(normalize, 'NFD'))
['Abe', 'Åbjørn', 'Eloise', 'Élana', 'Nubia', 'Núñez', 'Zeke', 'Zoë']

>>> sorted(names, key=partial(normalize, 'NFC'))
['Abe', 'Eloise', 'Nubia', 'Núñez', 'Zeke', 'Zoë', 'Åbjørn', 'Élana']
```

## 오름차순과 내림차순

[`list.sort()`](../builtins/stdtypes.md#list.sort "list.sort")와 [`sorted()`](../builtins/functions.md#sorted "sorted")는 모두 불리언 값을 갖는 *reverse* 매개 변수를 받아들입니다. 내림차순 정렬을 지정하는 데 사용됩니다. 예를 들어, 학생 데이터를 역 *age* 순서로 얻으려면, 이렇게 합니다:

```pycon
>>> sorted(student_tuples, key=itemgetter(2), reverse=True)
[('john', 'A', 15), ('jane', 'B', 12), ('dave', 'B', 10)]

>>> sorted(student_objects, key=attrgetter('age'), reverse=True)
[('john', 'A', 15), ('jane', 'B', 12), ('dave', 'B', 10)]
```

## 정렬 안정성과 복잡한 정렬

정렬은 [안정적](https://en.wikipedia.org/wiki/Sorting_algorithm#Stability)임이 보장됩니다. 즉, 여러 레코드가 같은 키를 가질 때, 원래의 순서가 유지됩니다.

```pycon
>>> data = [('red', 1), ('blue', 1), ('red', 2), ('blue', 2)]
>>> sorted(data, key=itemgetter(0))
[('blue', 1), ('blue', 2), ('red', 1), ('red', 2)]
```

*blue*에 대한 두 레코드가 원래 순서를 유지해서 `('blue', 1)`이 `\ ('blue', 2)`보다 앞에 나옴이 보장됨에 유의하십시오.

이 멋진 속성은 일련의 정렬 단계로 복잡한 정렬을 만들 수 있도록 합니다. 예를 들어, 학생 데이터를 *grade*의 내림차순으로 정렬한 다음, *age*의 오름차순으로 정렬하려면, 먼저 *age* 정렬을 수행한 다음 *grade*를 사용하여 다시 정렬합니다:

```pycon
>>> s = sorted(student_objects, key=attrgetter('age'))     # 두 번째 키로 정렬합니다
>>> sorted(s, key=attrgetter('grade'), reverse=True)       # 이제 첫 번째 키로 내림차순 정렬합니다
[('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]
```

이것은 다중 패스로 정렬하기 위해 필드와 순서의 튜플 리스트를 받을 수 있는 래퍼 함수로 추상화할 수 있습니다.

```pycon
>>> def multisort(xs, specs):
...     for key, reverse in reversed(specs):
...         xs.sort(key=attrgetter(key), reverse=reverse)
...     return xs

>>> multisort(list(student_objects), (('grade', True), ('age', False)))
[('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]
```

파이썬에서 사용된 [Timsort](https://en.wikipedia.org/wiki/Timsort) 알고리즘은 데이터 집합에 이미 존재하는 순서를 활용할 수 있으므로 효율적으로 여러 번의 정렬을 수행합니다.

## 장식-정렬-복원

이 관용구는 그것의 세 단계를 따라 장식-정렬-복원(Decorate-Sort-Undecorate)이라고 합니다:

- 첫째, 초기 리스트가 정렬 순서를 제어하는 새로운 값으로 장식됩니다.
- 둘째, 장식된 리스트를 정렬합니다.
- 마지막으로, 장식을 제거하여, 새 순서로 초깃값만 포함하는 리스트를 만듭니다.

예를 들어, DSU 방식을 사용하여 *grade*로 학생 데이터를 정렬하려면 다음과 같이 합니다:

```pycon
>>> decorated = [(student.grade, i, student) for i, student in enumerate(student_objects)]
>>> decorated.sort()
>>> [student for grade, i, student in decorated]               # 복원
[('john', 'A', 15), ('jane', 'B', 12), ('dave', 'B', 10)]
```

이 관용구는 튜플이 사전식으로 비교되기 때문에 작동합니다; 첫 번째 항목이 비교됩니다; 그들이 같으면 두 번째 항목이 비교되고, 이런 식으로 계속됩니다.

모든 경우에 장식된 리스트에 인덱스 *i*를 포함할 필요는 없지만, 두 가지 이점이 있습니다:

- 정렬이 안정적입니다 – 두 항목이 같은 키를 가지면, 그 들의 순서가 정렬된 리스트에 유지됩니다.
- 장식된 튜플의 순서는 최대 처음 두 항목에 의해 결정되므로 원래 항목은 비교 가능할 필요가 없습니다. 그래서 예를 들어, 원래 리스트에는 직접 정렬될 수 없는 복소수가 포함될 수 있습니다.

이 관용구의 또 다른 이름은 펄 프로그래머들 사이에서 이것을 대중화한 Randal L. Schwartz의 이름을 딴 [Schwartzian 변환](https://en.wikipedia.org/wiki/Schwartzian_transform)입니다.

이제 파이썬 정렬이 키 함수를 제공하기 때문에, 이 기법은 자주 필요하지 않습니다.

## 비교 함수

정렬을 위한 절대적인 값을 반환하는 키 함수와 달리, 비교 함수는 두 입력의 상대적인 순서를 계산합니다.

예를 들어, [양팔 저울](https://upload.wikimedia.org/wikipedia/commons/1/17/Balance_%C3%A0_tabac_1850.JPG)은 두 표본을 비교해서 더 가벼움, 같음, 더 무거움이라는 상대적인 순서를 제공합니다. 마찬가지로, `cmp(a, b)`와 같은 비교 함수는 작으면 음수 값, 입력이 같으면 0, 크면 양수 값을 반환합니다.

다른 언어의 알고리즘을 옮길 때 비교 함수를 접하는 것은 흔한 일입니다. 또한, 일부 라이브러리는 API의 일부로 비교 함수를 제공합니다. 예를 들어, [`locale.strcoll()`](../library/locale.md#locale.strcoll "locale.strcoll")은 비교 함수입니다.

이런 상황을 수용하기 위해, 파이썬은 비교 함수를 감싸서 키 함수로 사용할 수 있게 만드는 [`functools.cmp_to_key`](../library/functools.md#functools.cmp_to_key "functools.cmp_to_key")를 제공합니다:

```python
sorted(words, key=cmp_to_key(strcoll))  # 로케일 인식 정렬 순서
```

## 순서를 정할 수 없는 형과 값에 대한 전략

정렬할 때 형과 값에 관한 여러 문제가 발생할 수 있습니다. 도움이 될 수 있는 몇 가지 전략은 다음과 같습니다:

- 비교할 수 없는 입력 형은 정렬하기 전에 문자열로 변환합니다:

```pycon
>>> data = ['twelve', '11', 10]
>>> sorted(map(str, data))
['10', '11', 'twelve']
```

서로 다른 형 간의 비교는 대부분 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키므로 이것이 필요합니다.

- 정렬하기 전에 특수한 값을 제거합니다:

```pycon
>>> from math import isnan
>>> from itertools import filterfalse
>>> data = [3.3, float('nan'), 1.1, 2.2]
>>> sorted(filterfalse(isnan, data))
[1.1, 2.2, 3.3]
```

[IEEE-754 표준](https://en.wikipedia.org/wiki/IEEE_754)이 “모든 NaN은 자기 자신을 포함한 모든 것과 순서가 없는 것으로 비교되어야 한다”라고 명시하므로 이것이 필요합니다.

마찬가지로, 데이터 집합에서 `None`도 제거할 수 있습니다:

```pycon
>>> data = [3.3, None, 1.1, 2.2]
>>> sorted(x for x in data if x is not None)
[1.1, 2.2, 3.3]
```

`None`은 다른 형과 비교할 수 없으므로 이것이 필요합니다.

- 매핑 형은 정렬하기 전에 정렬된 항목 리스트로 변환합니다:

```pycon
>>> data = [{'a': 1}, {'b': 2}]
>>> sorted(data, key=lambda d: sorted(d.items()))
[{'a': 1}, {'b': 2}]
```

딕셔너리 간의 비교는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시키므로 이것이 필요합니다.

- 집합 형은 정렬하기 전에 정렬된 리스트로 변환합니다:

```pycon
>>> data = [{'a', 'b', 'c'}, {'b', 'c', 'd'}]
>>> sorted(map(sorted, data))
[['a', 'b', 'c'], ['b', 'c', 'd']]
```

집합 형에 포함된 요소에는 결정적인 순서가 없으므로 이것이 필요합니다. 예를 들어, `list({'a', 'b'})`는 `['a', 'b']`를 만들 수도 있고 `['b', 'a']`를 만들 수도 있습니다.

## 잡동사니

- 로케일 인식 정렬의 경우, 키 함수로는 [`locale.strxfrm()`](../library/locale.md#locale.strxfrm "locale.strxfrm")를, 비교 함수로는 [`locale.strcoll()`](../library/locale.md#locale.strcoll "locale.strcoll")을 사용하십시오. 이는 하부 알파벳이 같더라도 문화권마다 “알파벳순” 정렬 순서가 다를 수 있기 때문에 필요합니다.
- *reverse* 매개 변수는 여전히 정렬 안정성을 유지합니다 (그래서 같은 키를 갖는 레코드는 원래 순서를 유지합니다). 흥미롭게도, 그 효과는 내장 [`reversed()`](../builtins/functions.md#reversed "reversed") 함수를 두 번 사용하여 매개 변수 없이 흉내 낼 수 있습니다:

  ```pycon
  >>> data = [('red', 1), ('blue', 1), ('red', 2), ('blue', 2)]
  >>> standard_way = sorted(data, key=itemgetter(0), reverse=True)
  >>> double_reversed = list(reversed(sorted(reversed(data), key=itemgetter(0))))
  >>> assert standard_way == double_reversed
  >>> standard_way
  [('red', 1), ('red', 2), ('blue', 1), ('blue', 2)]
  ```
- 정렬 루틴은 두 객체를 비교할 때 `<`를 사용합니다. 따라서 [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__") 메서드를 정의하여, 표준 정렬 순서를 클래스에 추가하기는 쉽습니다:

  ```pycon
  >>> Student.__lt__ = lambda self, other: self.age < other.age
  >>> sorted(student_objects)
  [('dave', 'B', 10), ('jane', 'B', 12), ('john', 'A', 15)]
  ```

  하지만 [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__")가 구현되지 않으면 `<`가 대안으로 [`__gt__()`](../reference/datamodel.md#object.__gt__ "object.__gt__")를 사용할 수 있음에 유의하세요 (메커니즘에 대한 자세한 내용은 [`object.__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__")를 참조하세요). 뜻밖의 결과를 피하고자, [**PEP 8**](https://peps.python.org/pep-0008/)은 여섯 가지 비교 메서드를 모두 구현할 것을 권장합니다. 이 작업을 더 쉽게 할 수 있도록 [`@total_ordering`](../library/functools.md#functools.total_ordering "functools.total_ordering") 데코레이터가 제공됩니다.
- 키 함수는 정렬되는 객체에 직접 의존할 필요가 없습니다. 키 함수는 외부 자원에 액세스할 수도 있습니다. 예를 들어, 학생 성적이 딕셔너리에 저장되어 있다면, 학생 이름의 별도 리스트를 정렬하는 데 사용할 수 있습니다:

  ```pycon
  >>> students = ['dave', 'john', 'jane']
  >>> newgrades = {'john': 'F', 'jane':'A', 'dave': 'C'}
  >>> sorted(students, key=newgrades.__getitem__)
  ['jane', 'dave', 'john']
  ```

## 부분 정렬

일부 응용 프로그램은 데이터의 일부만 정렬할 것을 요구합니다. 표준 라이브러리는 전체 정렬보다 적은 작업을 하는 여러 도구를 제공합니다:

- [`min()`](../builtins/functions.md#min "min")과 [`max()`](../builtins/functions.md#max "max")는 각각 가장 작은 값과 가장 큰 값을 반환합니다. 이 함수들은 입력 데이터를 한 번만 통과하고 보조 메모리가 거의 필요하지 않습니다.
- [`heapq.nsmallest()`](../library/heapq.md#heapq.nsmallest "heapq.nsmallest")와 [`heapq.nlargest()`](../library/heapq.md#heapq.nlargest "heapq.nlargest")는 각각 가장 작은 *n*개의 값과 가장 큰 *n*개의 값을 반환합니다. 이 함수들은 한 번에 *n*개의 요소만 메모리에 유지하면서 데이터를 한 번만 통과합니다. *n*의 값이 입력의 수에 비해 작으면, 이 함수들은 전체 정렬보다 훨씬 적은 비교를 수행합니다.
- [`heapq.heappush()`](../library/heapq.md#heapq.heappush "heapq.heappush")와 [`heapq.heappop()`](../library/heapq.md#heapq.heappop "heapq.heappop")은 가장 작은 요소를 위치 `0`에 유지하는, 부분적으로 정렬된 데이터 배열을 만들고 유지합니다. 이 함수들은 작업 스케줄링에 흔히 사용되는 우선순위 큐를 구현하는 데 적합합니다.
