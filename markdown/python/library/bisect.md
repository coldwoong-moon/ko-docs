<!-- 원문: https://docs.python.org/3.15/library/bisect.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `bisect` — 배열 이진 분할 알고리즘

**소스 코드:** [Lib/bisect.py](https://github.com/python/cpython/tree/3.15/Lib/bisect.py)

---

이 모듈은 정렬된 리스트를 삽입 후에 다시 정렬할 필요 없도록 관리할 수 있도록 지원합니다. 값비싼 비교 연산이 포함된 항목의 긴 리스트의 경우, 이는 선형 검색이나 빈번한 재정렬에 비해 개선된 것입니다.

이 모듈은 작업을 수행하는 데 기본적인 이분법 알고리즘을 사용하기 때문에 `bisect`라고 합니다. 특정 값을 검색하는 다른 이분법 도구와 달리, 이 모듈의 함수는 삽입 위치를 찾도록 설계되었습니다. 따라서, 함수는 값이 발견되었는지를 결정하기 위해 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__") 메서드를 절대 호출하지 않습니다. 대신, 함수는 [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__") 메서드만 호출하며 배열의 값들 사이의 삽입 위치를 반환합니다.

참고

이 모듈의 함수는 스레드 안전하지 않습니다. 여러 스레드가 같은 시퀀스에 `bisect` 함수를 동시에 사용하면, 정의되지 않은 동작이 발생할 수 있습니다. 마찬가지로, `bisect` 함수가 작업하는 동안 다른 스레드가 제공된 시퀀스를 변경하면, 결과가 정의되지 않습니다. 예를 들어, 여러 스레드에서 같은 리스트에 [`insort_left()`](#bisect.insort_left "bisect.insort_left")를 사용하면 리스트가 정렬되지 않은 상태가 될 수 있습니다.

다음과 같은 함수가 제공됩니다:

**bisect.bisect_left(*a*, *x*, *lo=0*, *hi=len(a)*, *, *key=None*)**
  정렬된 순서를 유지하도록 *a*에 *x*를 삽입할 위치를 찾습니다. 매개 변수 *lo* 와 *hi*는 고려해야 할 리스트의 부분집합을 지정하는 데 사용될 수 있습니다; 기본적으로 전체 리스트가 사용됩니다. *x*가 *a*에 이미 있으면, 삽입 위치는 기존 항목 앞(왼쪽)이 됩니다. 반환 값은 *a*가 이미 정렬되었다고 가정할 때 `list.insert()`의 첫 번째 매개 변수로 사용하기에 적합합니다.

  반환된 삽입 위치 *ip*는 배열 *a*를 두 개의 조각으로 분할하여, 왼쪽에 대해서는 `all(elem < x for elem in a[lo : ip])`이 참이고, 오른쪽에 대해서는 `all(elem >= x for elem in a[ip : hi])`이 참이 되도록 만듭니다.

  *key*는 배열의 각 요소에서 비교 키를 추출하는 데 사용되는, 인자가 하나인 [키 함수](../glossary.md#term-key-function)를 지정합니다. 복잡한 레코드의 검색을 지원하기 위해, 키 함수는 *x* 값에는 적용되지 않습니다.

  *key*가 `None`이면, 요소들을 직접 비교하며 키 함수는 호출되지 않습니다.

  버전 3.10에서 변경: *key* 매개 변수를 추가했습니다.

**bisect.bisect_right(*a*, *x*, *lo=0*, *hi=len(a)*, *, *key=None*)**

**bisect.bisect(*a*, *x*, *lo=0*, *hi=len(a)*, *, *key=None*)**
  [`bisect_left()`](#bisect.bisect_left "bisect.bisect_left")와 비슷하지만, *a*에 있는 *x*의 기존 항목 뒤(오른쪽)에 오는 삽입 위치를 반환합니다.

  반환된 삽입 위치 *ip*는 배열 *a*를 두 개의 조각으로 분할하여, 왼쪽에 대해서는 `all(elem <= x for elem in a[lo : ip])`이 참이고, 오른쪽에 대해서는 `all(elem > x for elem in a[ip : hi])`이 참이 되도록 만듭니다.

  버전 3.10에서 변경: *key* 매개 변수를 추가했습니다.

**bisect.insort_left(*a*, *x*, *lo=0*, *hi=len(a)*, *, *key=None*)**
  *a*에 *x*를 정렬된 순서로 삽입합니다.

  이 함수는 먼저 [`bisect_left()`](#bisect.bisect_left "bisect.bisect_left")를 실행하여 삽입 위치를 찾습니다. 다음으로, 정렬 순서를 유지하기 위해 적절한 위치에 *x*를 삽입하도록 *a*에 대해 [`insert()`](../builtins/stdtypes.md#sequence.insert "sequence.insert") 메서드를 실행합니다.

  테이블에 레코드를 삽입하는 것을 지원하기 위해, *key* 함수(있는 경우)는 검색 단계에서는 *x*에 적용되지만 삽입 단계에서는 적용되지 않습니다.

  *O*(log *n*) 검색은 느린 *O*(*n*) 삽입 단계에 비하면 비중이 작다는 점을 염두에 두세요.

  버전 3.10에서 변경: *key* 매개 변수를 추가했습니다.

**bisect.insort_right(*a*, *x*, *lo=0*, *hi=len(a)*, *, *key=None*)**

**bisect.insort(*a*, *x*, *lo=0*, *hi=len(a)*, *, *key=None*)**
  [`insort_left()`](#bisect.insort_left "bisect.insort_left")와 비슷하지만, *a*에 *x*를 *x*의 기존 항목 다음에 삽입합니다.

  이 함수는 먼저 [`bisect_right()`](#bisect.bisect_right "bisect.bisect_right")를 실행하여 삽입 위치를 찾습니다. 다음으로, 정렬 순서를 유지하기 위해 적절한 위치에 *x*를 삽입하도록 *a*에 대해 [`insert()`](../builtins/stdtypes.md#sequence.insert "sequence.insert") 메서드를 실행합니다.

  테이블에 레코드를 삽입하는 것을 지원하기 위해, *key* 함수(있는 경우)는 검색 단계에서는 *x*에 적용되지만 삽입 단계에서는 적용되지 않습니다.

  *O*(log *n*) 검색은 느린 *O*(*n*) 삽입 단계에 비하면 비중이 작다는 점을 염두에 두세요.

  버전 3.10에서 변경: *key* 매개 변수를 추가했습니다.

## 성능 참고 사항

*bisect()*와 *insort()*를 사용하여 시간에 민감한 코드를 작성할 때, 다음 사항을 염두에 두세요:

- 이분법은 값의 범위를 검색하는 데 효과적입니다. 특정 값을 찾는 데는, 딕셔너리가 더 성능이 좋습니다.
- 로그 시간 검색 단계보다 선형 시간 삽입 단계의 비중이 압도적으로 크기 때문에 *insort()* 함수는 *O*(*n*)입니다.
- 검색 함수는 상태가 없으며 키 함수의 결과를 사용한 후 버립니다. 따라서, 검색 함수를 루프에서 사용하면, 같은 배열 요소에 대해 키 함수가 반복해서 호출될 수 있습니다. 키 함수가 빠르지 않으면, 중복 계산을 피하기 위해 [`@functools.cache`](functools.md#functools.cache "functools.cache")로 감싸는 것을 고려하세요. 또는, 삽입 위치를 찾기 위해 미리 계산된 키의 배열을 검색하는 것을 고려하세요 (아래 예제 절에서 보여줍니다).

더 보기

- [Sorted Collections](https://grantjenks.com/docs/sortedcollections/)는 정렬된 데이터 컬렉션을 관리하기 위해 *bisect*를 사용하는 고성능 모듈입니다.
- bisect를 사용하여 직접적인 검색 메서드와 키 함수 지원을 포함하는 완전한 기능을 갖춘 컬렉션 클래스를 만드는 [SortedCollection recipe](https://code.activestate.com/recipes/577197-sortedcollection/). 검색 중에 불필요한 키 함수 호출을 피하고자 키는 미리 계산됩니다.

## 정렬된 리스트 검색하기

위의 [bisect functions](#bisect-functions)는 삽입 위치를 찾는 데 유용하지만, 일반적인 검색 작업에 사용하기가 까다롭거나 어색할 수 있습니다. 다음 다섯 함수는 정렬된 리스트에 대한 표준 조회로 변환하는 방법을 보여줍니다:

```python
def index(a, x):
    'x 와 정확히 같은 가장 왼쪽의 값을 찾습니다'
    i = bisect_left(a, x)
    if i != len(a) and a[i] == x:
        return i
    raise ValueError

def find_lt(a, x):
    'x보다 작은 가장 오른쪽 값을 찾습니다'
    i = bisect_left(a, x)
    if i:
        return a[i-1]
    raise ValueError

def find_le(a, x):
    'x보다 작거나 같은 가장 오른쪽 값을 찾습니다'
    i = bisect_right(a, x)
    if i:
        return a[i-1]
    raise ValueError

def find_gt(a, x):
    'x보다 큰 가장 왼쪽 값을 찾습니다'
    i = bisect_right(a, x)
    if i != len(a):
        return a[i]
    raise ValueError

def find_ge(a, x):
    'x보다 크거나 같은 가장 왼쪽 항목을 찾습니다'
    i = bisect_left(a, x)
    if i != len(a):
        return a[i]
    raise ValueError
```

## 예제

[`bisect()`](#bisect.bisect "bisect.bisect") 함수는 숫자 테이블 조회에 유용할 수 있습니다. 이 예제는 `bisect()`를 사용하여 (가령) 시험 점수에 대한 문자 등급을 조회하는데, 정렬된 숫자 경계점 집합에 기반합니다: 90 이상은 ‘A’, 80에서 89는 ‘B’ 등입니다:

```python
>>> def grade(score):
...     i = bisect([60, 70, 80, 90], score)
...     return "FDCBA"[i]
...
>>> [grade(score) for score in [33, 99, 77, 70, 89, 90, 100]]
['F', 'A', 'C', 'C', 'B', 'A', 'A']
```

[`bisect()`](#bisect.bisect "bisect.bisect")와 [`insort()`](#bisect.insort "bisect.insort") 함수는 튜플의 리스트에서도 작동합니다. *key* 인자는 테이블에서 레코드를 정렬하는 데 사용되는 필드를 추출하는 역할을 할 수 있습니다:

```python
>>> from collections import namedtuple
>>> from operator import attrgetter
>>> from bisect import bisect, insort
>>> from pprint import pprint

>>> Movie = namedtuple('Movie', ('name', 'released', 'director'))

>>> movies = [
...     Movie('Jaws', 1975, 'Spielberg'),
...     Movie('Titanic', 1997, 'Cameron'),
...     Movie('The Birds', 1963, 'Hitchcock'),
...     Movie('Aliens', 1986, 'Cameron')
... ]

>>> # 1960년 이후 개봉한 최초의 영화를 찾습니다
>>> by_year = attrgetter('released')
>>> movies.sort(key=by_year)
>>> movies[bisect(movies, 1960, key=by_year)]
Movie(name='The Birds', released=1963, director='Hitchcock')

>>> # 정렬 순서를 유지하면서 영화를 삽입합니다
>>> romance = Movie('Love Story', 1970, 'Hiller')
>>> insort(movies, romance, key=by_year)
>>> pprint(movies)
[Movie(name='The Birds', released=1963, director='Hitchcock'),
 Movie(name='Love Story', released=1970, director='Hiller'),
 Movie(name='Jaws', released=1975, director='Spielberg'),
 Movie(name='Aliens', released=1986, director='Cameron'),
 Movie(name='Titanic', released=1997, director='Cameron')]
```

키 함수가 비싸면, 미리 계산된 키 목록을 검색하여 레코드의 인덱스를 찾으면 반복돠는 함수 호출을 피할 수 있습니다:

```python
>>> data = [('red', 5), ('blue', 1), ('yellow', 8), ('black', 0)]
>>> data.sort(key=lambda r: r[1])       # 또는 operator.itemgetter(1) 를 사용하세요.
>>> keys = [r[1] for r in data]         # 미리 계산된 키 리스트.
>>> data[bisect_left(keys, 0)]
('black', 0)
>>> data[bisect_left(keys, 1)]
('blue', 1)
>>> data[bisect_left(keys, 5)]
('red', 5)
>>> data[bisect_left(keys, 8)]
('yellow', 8)
```
