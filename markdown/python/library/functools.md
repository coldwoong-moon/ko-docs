<!-- 원문: https://docs.python.org/3.15/library/functools.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `functools` — 고차 함수와 콜러블 객체에 대한 연산

**소스 코드:** [Lib/functools.py](https://github.com/python/cpython/tree/3.15/Lib/functools.py)

---

`functools` 모듈은 고차 함수를 위한 것입니다: 다른 함수에 작용하거나 다른 함수를 반환하는 함수. 일반적으로, 모든 콜러블 객체는 이 모듈의 목적상 함수로 취급될 수 있습니다.

`functools` 모듈은 다음 함수를 정의합니다:

**@functools.cache(*user_function*)**
  단순하고 가벼운 무제한 함수 캐시. 때때로 [“memoize”](https://en.wikipedia.org/wiki/Memoization)라고도 합니다.

  `lru_cache(maxsize=None)`과 같은 것을 반환하여, 함수 인자에 대한 딕셔너리 조회를 감싸는 얇은 래퍼를 만듭니다. 이전 값을 제거할 필요가 없으므로, 크기 제한이 있는 [`@lru_cache`](#functools.lru_cache "functools.lru_cache")보다 작고 빠릅니다.

  예를 들면:

  ```python
  @cache
  def factorial(n):
      return n * factorial(n-1) if n else 1

  >>> factorial(10)   # no previously cached result, makes 11 recursive calls
  3628800
  >>> factorial(5)    # no new calls, just returns the cached result
  120
  >>> factorial(12)   # two new recursive calls, factorial(10) is cached
  479001600
  ```

  캐시는 스레드 안전하므로 감싸진 함수를 여러 스레드에서 사용할 수 있습니다. 이는 하부 데이터 구조가 동시 업데이트 중에도 일관성을 유지한다는 의미입니다.

  최초 호출이 완료되고 캐시 되기 전에 다른 스레드가 추가 호출을 하면 감싸진 함수가 두 번 이상 호출될 수 있습니다.

  함수 호출 중에 록을 유지하지 않으므로 한 번만 호출되는 동작은 보장되지 않습니다. 첫 번째 호출이 아직 실행 중인 동안 같은 인자를 사용하는 다른 호출이 발생할 수 있습니다.

  버전 3.9에 추가.

**@functools.cached_property(*func*)**
  클래스의 메서드를 값이 한 번 계산된 다음 인스턴스 수명 동안 일반 어트리뷰트로 캐시 되는 프로퍼티로 변환합니다. [`@property`](../builtins/functions.md#property "property")와 비슷하고, 캐싱이 추가되었습니다. 그 외에는 사실상 불변인 인스턴스의 비싼 계산된 프로퍼티에 유용합니다.

  예:

  ```python
  class DataSet:

      def __init__(self, sequence_of_numbers):
          self._data = tuple(sequence_of_numbers)

      @cached_property
      def stdev(self):
          return statistics.stdev(self._data)
  ```

  [`@cached_property`](#functools.cached_property "functools.cached_property")의 메커니즘은 [`@property`](../builtins/functions.md#property "property")와 다소 다릅니다. 일반 프로퍼티는 세터가 정의되지 않은 한 어트리뷰트 쓰기를 막습니다. 반대로, *cached_property*는 쓰기를 허용합니다.

  *cached_property* 데코레이터는 조회 시에만, 같은 이름의 어트리뷰트가 존재하지 않을 때만 실행됩니다. 실행되면, *cached_property*는 같은 이름의 어트리뷰트에 기록합니다. 후속 어트리뷰트 읽기와 쓰기는 *cached_property* 메서드보다 우선하며 일반 어트리뷰트처럼 작동합니다.

  캐시 된 값은 어트리뷰트를 삭제하여 지울 수 있습니다. 이렇게 하면 *cached_property* 메서드가 다시 실행됩니다.

  *cached_property*는 다중 스레드 사용에서 발생할 수 있는 경쟁 조건을 방지하지 않습니다. 게터 함수는 같은 인스턴스에서 두 번 이상 실행될 수 있으며, 가장 최근의 실행이 캐시 된 값을 설정합니다. 캐시 된 프로퍼티가 멱등이거나 인스턴스에서 두 번 이상 실행하는 것이 해롭지 않으면, 괜찮습니다. 동기화가 필요하면, 데코레이트 된 게터 함수 안이나 캐시 된 프로퍼티 액세스 주위에 필요한 록을 구현하세요.

  이 데코레이터는 [**PEP 412**](https://peps.python.org/pep-0412/) 키 공유 딕셔너리의 작동을 방해함에 유의하십시오. 이는 인스턴스 딕셔너리가 평소보다 더 많은 공간을 차지할 수 있음을 의미합니다.

  또한, 이 데코레이터는 각 인스턴스의 `__dict__` 어트리뷰트가 가변 매핑일 것을 요구합니다. 이는 메타 클래스(형 인스턴스의 `__dict__` 어트리뷰트가 클래스 이름 공간에 대한 읽기 전용 프락시이기 때문에)와 `__dict__`를 정의된 슬롯 중 하나로 포함하지 않고 `__slots__`를 지정하는 것(이러한 클래스는 `__dict__` 어트리뷰트를 전혀 제공하지 않기 때문에)과 같은 일부 형에서 작동하지 않음을 의미합니다.

  가변 매핑을 사용할 수 없거나 공간 효율적인 키 공유가 필요하면, [`@lru_cache`](#functools.lru_cache "functools.lru_cache") 위에 [`@property`](../builtins/functions.md#property "property")를 쌓아 [`@cached_property`](#functools.cached_property "functools.cached_property")와 비슷한 효과를 얻을 수도 있습니다. 이것이 `@cached_property`와 어떻게 다른지에 대한 자세한 내용은 [메서드 호출을 캐시 하려면 어떻게 해야 합니까?](../faq/programming.md#faq-cache-method-calls)를 참조하세요.

  버전 3.8에 추가.

  버전 3.12에서 변경: 파이썬 3.12 이전에는, `cached_property`에 다중 스레드 사용에서 게터 함수가 인스턴스마다 한 번만 실행되도록 보장하기 위한 문서화되지 않은 록이 포함되어 있었습니다. 그러나, 록은 인스턴스별이 아니라 프로퍼티별이어서, 허용할 수 없을 정도로 높은 록 경쟁이 발생할 수 있었습니다. 파이썬 3.12 이상에서는 이 록이 제거되었습니다.

**functools.cmp_to_key(*func*)**
  구식 비교 함수를 [키 함수](../glossary.md#term-key-function)로 변환합니다. ([`sorted()`](../builtins/functions.md#sorted "sorted"), [`min()`](../builtins/functions.md#min "min"), [`max()`](../builtins/functions.md#max "max"), [`heapq.nlargest()`](heapq.md#heapq.nlargest "heapq.nlargest"), [`heapq.nsmallest()`](heapq.md#heapq.nsmallest "heapq.nsmallest"), [`itertools.groupby()`](itertools.md#itertools.groupby "itertools.groupby")와 같은) 키 함수를 받아들이는 도구와 함께 사용됩니다. 이 함수는 주로 비교 함수 사용을 지원하는 파이썬 2에서 변환되는 프로그램의 전이 도구로 사용됩니다.

  비교 함수는 두 개의 인자를 받아들이고, 그들을 비교하여, 작으면 음수, 같으면 0, 크면 양수를 반환하는 콜러블입니다. 키 함수는 하나의 인자를 받아들이고 정렬 키로 사용할 다른 값을 반환하는 콜러블입니다.

  예:

  ```python
  sorted(iterable, key=cmp_to_key(locale.strcoll))  # 로케일을 고려한 정렬 순서
  ```

  정렬 예제와 간략한 정렬 자습서는 [정렬 기법](../howto/sorting.md#sortinghowto)를 참조하십시오.

  버전 3.2에 추가.

**@functools.lru_cache(*user_function*)**

**@functools.lru_cache(*maxsize=128*, *typed=False*)**
  가장 최근의 *maxsize* 호출까지 저장하는 기억하는(memoizing) 콜러블 함수를 감싸는 데코레이터. 비싸거나 I/O 병목 함수가 같은 인자로 주기적으로 호출될 때 시간을 절약할 수 있습니다.

  캐시는 스레드 안전하므로 감싸진 함수를 여러 스레드에서 사용할 수 있습니다. 이는 하부 데이터 구조가 동시 업데이트 중에도 일관성을 유지한다는 의미입니다.

  최초 호출이 완료되고 캐시 되기 전에 다른 스레드가 추가 호출을 하면 감싸진 함수가 두 번 이상 호출될 수 있습니다.

  결과를 캐시 하는 데 딕셔너리가 사용되기 때문에, 함수에 대한 위치와 키워드 인자는 [해시 가능](../glossary.md#term-hashable)해야 합니다.

  서도 다른 인자 패턴은 별도의 캐시 항목을 갖는 별개의 호출로 간주할 수 있습니다. 예를 들어, `f(a=1, b=2)`와 `f(b=2, a=1)`은 키워드 인자 순서가 다르며 두 개의 개별 캐시 항목을 가질 수 있습니다.

  *user_function*이 지정되면, 콜러블이어야 합니다. 이는 *lru_cache* 데코레이터를 사용자 함수에 직접 적용 할 수 있도록 하며, *maxsize*를 기본값 128로 유지합니다:

  ```python
  @lru_cache
  def count_vowels(word):
      return sum(word.count(vowel) for vowel in 'AEIOUaeiou')
  ```

  *maxsize*가 `None`으로 설정되면, LRU 기능이 비활성화되고 캐시가 제한 없이 커질 수 있습니다.

  *typed*가 참으로 설정되면, 다른 형의 함수 인자는 별도로 캐시 됩니다. *typed*가 거짓이면, 구현은 보통 이들을 동등한 호출로 간주하고 단일 결과만 캐시 합니다. (*str*과 *int*와 같은 일부 형은 *typed*가 거짓일 때도 별도로 캐시 될 수 있습니다.)

  형 특정성은 내용이 아니라 함수의 직접적인 인자에만 적용됨에 유의하세요. 스칼라 인자 `Decimal(42)`와 `Fraction(42)`는 결과가 다른 별개의 호출로 취급됩니다. 반대로, 튜플 인자 `\ ('answer', Decimal(42))`와 `\ ('answer', Fraction(42))`는 동등한 것으로 취급됩니다.

  래핑 된 함수는 *maxsize*와 *typed*의 값을 표시하는 새 [`dict`](../builtins/stdtypes.md#dict "dict")를 반환하는 `cache_parameters()` 함수로 인스트루먼트 됩니다. 이것은 정보 제공만을 위한 것입니다. 값을 변경해도 효과가 없습니다.

  캐시의 효과를 측정하고 *maxsize* 매개 변수를 조정하는 데 도움이 되도록, 감싸진 함수에는 *hits*, *misses*, *maxsize*, *currsize*를 보여주는 [네임드 튜플](../glossary.md#term-named-tuple)을 반환하는 `cache_info()` 함수가 구비됩니다.

  데코레이터는 캐시를 비우거나 무효로 하기 위한 `cache_clear()` 함수도 제공합니다.

  원래의 하부 함수는 `__wrapped__` 어트리뷰트를 통해 액세스 할 수 있습니다. 이것은 인트로스펙션, 캐시 우회 또는 다른 캐시로 함수를 다시 래핑하는 데 유용합니다.

  캐시는 인자와 반환 값이 캐시에서 만료되거나 캐시가 비워질 때까지 이들에 대한 참조를 유지합니다.

  메서드가 캐시 되면, `self` 인스턴스 인자가 캐시에 포함됩니다. [메서드 호출을 캐시 하려면 어떻게 해야 합니까?](../faq/programming.md#faq-cache-method-calls)를 참조하세요

  [LRU (least recently used) 캐시](https://en.wikipedia.org/wiki/Cache_replacement_policies#Least_Recently_Used_(LRU))는 가장 최근 호출이 향후 호출에 대한 최상의 예측일 때 가장 잘 작동합니다 (예를 들어, 뉴스 서버에서 가장 인기 있는 기사는 매일 바뀌는 경향이 있습니다). 캐시의 크기 제한은 웹 서버와 같은 오래 실행되는 프로세스에서 제한 없이 캐시가 커지지 않도록 합니다.

  일반적으로, LRU 캐시는 이전에 계산된 값을 재사용하려고 할 때만 사용해야 합니다. 따라서, 부작용이 있는 함수, 각 호출에서 고유한 가변 객체를 만들어야 하는 함수 (가령 제너레이터와 비동기 함수), time()이나 random()과 같은 비순수(impure) 함수를 캐시 하는 것은 의미가 없습니다.

  정적 웹 콘텐츠를 위한 LRU 캐시의 예:

  ```python
  @lru_cache(maxsize=32)
  def get_pep(num):
      'PEP(Python Enhancement Proposal) 텍스트를 가져옵니다'
      resource = f'https://peps.python.org/pep-{num:04d}'
      try:
          with urllib.request.urlopen(resource) as s:
              return s.read()
      except urllib.error.HTTPError:
          return 'Not Found'

  >>> for n in 8, 290, 308, 320, 8, 218, 320, 279, 289, 320, 9991:
  ...     pep = get_pep(n)
  ...     print(n, len(pep))

  >>> get_pep.cache_info()
  CacheInfo(hits=3, misses=8, maxsize=32, currsize=8)
  ```

  [동적 프로그래밍(dynamic programming)](https://en.wikipedia.org/wiki/Dynamic_programming) 기법을 구현하기 위해 캐시를 사용하여 [피보나치 수](https://en.wikipedia.org/wiki/Fibonacci_number)를 효율적으로 계산하는 예:

  ```python
  @lru_cache(maxsize=None)
  def fib(n):
      if n < 2:
          return n
      return fib(n-1) + fib(n-2)

  >>> [fib(n) for n in range(16)]
  [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610]

  >>> fib.cache_info()
  CacheInfo(hits=28, misses=16, maxsize=None, currsize=16)
  ```

  버전 3.2에 추가.

  버전 3.3에서 변경: *typed* 옵션을 추가했습니다.

  버전 3.8에서 변경: *user_function* 옵션을 추가했습니다.

  버전 3.9에서 변경: `cache_parameters()` 함수를 추가했습니다

**@functools.total_ordering**
  하나 이상의 풍부한 비교(rich comparison) 순서 메서드를 정의하는 클래스를 주면, 이 클래스 데코레이터가 나머지를 제공합니다. 가능한 모든 풍부한 비교 연산을 지정하는 데 드는 노력이 단순화됩니다:

  클래스는 [`__lt__()`](../reference/datamodel.md#object.__lt__ "object.__lt__"), [`__le__()`](../reference/datamodel.md#object.__le__ "object.__le__"), [`__gt__()`](../reference/datamodel.md#object.__gt__ "object.__gt__") 또는 [`__ge__()`](../reference/datamodel.md#object.__ge__ "object.__ge__") 중 하나를 정의해야 합니다. 또한, 클래스는 [`__eq__()`](../reference/datamodel.md#object.__eq__ "object.__eq__") 메서드를 제공해야 합니다.

  예를 들면:

  ```python
  @total_ordering
  class Student:
      def _is_valid_operand(self, other):
          return (hasattr(other, "lastname") and
                  hasattr(other, "firstname"))
      def __eq__(self, other):
          if not self._is_valid_operand(other):
              return NotImplemented
          return ((self.lastname.lower(), self.firstname.lower()) ==
                  (other.lastname.lower(), other.firstname.lower()))
      def __lt__(self, other):
          if not self._is_valid_operand(other):
              return NotImplemented
          return ((self.lastname.lower(), self.firstname.lower()) <
                  (other.lastname.lower(), other.firstname.lower()))
  ```

  참고

  이 데코레이터를 사용하면 올바르게 동작하는 전 순서(totally ordered) 형을 쉽게 만들 수 있지만, 파생된 비교 메서드에서 실행 속도가 느려지고 스택 트레이스가 더 복잡해지는 대가를 지불합니다. 성능 벤치마킹이 이것이 특정 응용 프로그램의 병목임을 가리키면, 6가지의 풍부한 비교 메서드를 모두 구현하여 속도를 쉽게 높일 수 있습니다.

  참고

  이 데코레이터는 클래스 *또는 그 슈퍼 클래스*에 선언된 메서드를 재정의하려고 하지 않습니다. 슈퍼 클래스가 비교 연산자를 정의하면, 원래 메서드가 추상이더라도 *total_ordering*은 이를 다시 구현하지 않는다는 뜻입니다.

  버전 3.2에 추가.

  버전 3.4에서 변경: 인식할 수 없는 형에 대해 하부 비교 함수에서 `NotImplemented`를 반환하는 것이 이제 지원됩니다.

**functools.Placeholder**
  [`partial()`](#functools.partial "functools.partial")과 [`partialmethod()`](#functools.partialmethod "functools.partialmethod")를 호출할 때 위치 인자를 위한 자리를 예약하는 센티널로 사용되는 싱글톤 객체.

  버전 3.14에 추가.

**functools.partial(*func*, */*, args*, *keywords*)**
  호출될 때 위치 인자 *args*와 키워드 인자 *keywords*로 호출된 *func*처럼 동작하는 새 [partial 객체](#partial-objects)를 반환합니다. 더 많은 인자가 호출에 제공되면, *args*에 추가됩니다. 추가 키워드 인자가 제공되면, *keywords*를 확장하고 대체합니다. 대략 다음과 동등합니다:

  ```python
  def partial(func, /, *args, **keywords):
      def newfunc(*more_args, **more_keywords):
          return func(*args, *more_args, **(keywords | more_keywords))
      newfunc.func = func
      newfunc.args = args
      newfunc.keywords = keywords
      return newfunc
  ```

  `partial()` 함수는 함수의 인자 및/또는 키워드의 일부를 “고정”하여 서명이 단순화된 새 객체를 만드는 부분 함수 적용에 사용됩니다. 예를 들어, [`partial()`](#functools.partial "functools.partial")을 사용하여 *base* 인자의 기본값이 `2`인 [`int()`](../builtins/functions.md#int "int") 함수처럼 동작하는 콜러블을 만들 수 있습니다:

  ```pycon
  >>> basetwo = partial(int, base=2)
  >>> basetwo.__doc__ = 'Convert base 2 string to an int.'
  >>> basetwo('10010')
  18
  ```

  *args*에 [`Placeholder`](#functools.Placeholder "functools.Placeholder") 센티널이 있으면, `partial()`이 호출될 때 먼저 채워집니다. 이는 `partial()`을 호출하여 임의의 위치 인자를 미리 채울 수 있게 합니다; `Placeholder`가 없으면, 선택한 수의 선행 위치 인자만 미리 채울 수 있습니다.

  `Placeholder` 센티널이 하나라도 있으면, 호출 시점에 모두 채워져야 합니다:

  ```pycon
  >>> say_to_world = partial(print, Placeholder, Placeholder, "world!")
  >>> say_to_world('Hello', 'dear')
  Hello dear world!
  ```

  `say_to_world('Hello')`를 호출하면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생하는데, 위치 인자가 하나만 제공되었지만 채워야 할 자리 표시자가 두 개이기 때문입니다.

  `partial()`이 기존 [partial 객체](#partial-objects)에 적용되면, 입력 객체의 `Placeholder` 센티널이 새 위치 인자로 채워집니다. 이전 `Placeholder`가 차지한 자리에 새 `Placeholder` 센티널을 삽입하여 자리 표시자를 유지할 수 있습니다:

  ```pycon
  >>> from functools import partial, Placeholder as _
  >>> remove = partial(str.replace, _, _, '')
  >>> message = 'Hello, dear dear world!'
  >>> remove(message, ' dear')
  'Hello, world!'
  >>> remove_dear = partial(remove, _, ' dear')
  >>> remove_dear(message)
  'Hello, world!'
  >>> remove_first_dear = partial(remove_dear, _, 1)
  >>> remove_first_dear(message)
  'Hello, dear world!'
  ```

  `Placeholder`는 `partial()`에 키워드 인자로 전달할 수 없습니다.

  버전 3.14에서 변경: 위치 인자에서 [`Placeholder`](#functools.Placeholder "functools.Placeholder")에 대한 지원이 추가되었습니다.

**class functools.partialmethod(*func*, */*, args*, *keywords*)**
  직접 호출하기보다는 메서드 정의로 사용되도록 설계된 것을 제외하고는 [`partial`](#functools.partial "functools.partial")과 같이 동작하는 새 [`partialmethod`](#functools.partialmethod "functools.partialmethod") 디스크립터를 반환합니다.

  *func*는 [디스크립터](../glossary.md#term-descriptor)나 콜러블이어야 합니다 (일반 함수처럼 둘 모두인 객체는 디스크립터로 처리됩니다).

  *func*가 디스크립터(가령 일반 파이썬 함수, [`classmethod()`](../builtins/functions.md#classmethod "classmethod"), [`staticmethod()`](../builtins/functions.md#staticmethod "staticmethod"), [`abstractmethod()`](abc.md#abc.abstractmethod "abc.abstractmethod") 또는 [`partialmethod`](#functools.partialmethod "functools.partialmethod")의 다른 인스턴스)이면, `__get__`에 대한 호출은 하부 디스크립터에 위임되고, 적절한 [partial 객체](#partial-objects)가 결과로 반환됩니다.

  *func*가 디스크립터가 아닌 콜러블이면, 적절한 연결된 메서드가 동적으로 만들어집니다. 이것은 메서드로 사용될 때 일반 파이썬 함수처럼 작동합니다: [`partialmethod`](#functools.partialmethod "functools.partialmethod") 생성자에 제공된 *args*와 *keywords*보다도 전에 *self* 인자가 첫 번째 위치 인자로 삽입됩니다.

  예:

  ```python
  >>> class Cell:
  ...     def __init__(self):
  ...         self._alive = False
  ...     @property
  ...     def alive(self):
  ...         return self._alive
  ...     def set_state(self, state):
  ...         self._alive = bool(state)
  ...     set_alive = partialmethod(set_state, True)
  ...     set_dead = partialmethod(set_state, False)
  ...
  >>> c = Cell()
  >>> c.alive
  False
  >>> c.set_alive()
  >>> c.alive
  True
  ```

  버전 3.4에 추가.

**functools.reduce(*function*, *iterable*, */*[, *initial*])**
  두 인자의 *function*을 왼쪽에서 오른쪽으로 *iterable*의 항목에 누적적으로 적용해서, 이터러블을 단일 값으로 줄입니다. 예를 들어, `reduce(lambda x, y: x+y, [1, 2, 3, 4, 5])`는 `\ ((((1+2)+3)+4)+5)`를 계산합니다. 왼쪽 인자 *x*는 누적값이고 오른쪽 인자 *y*는 *iterable*에서 온 갱신 값입니다. 선택적 *initial*가 있으면, 계산에서 이터러블의 항목 앞에 배치되고, 이터러블이 비어있을 때 기본값의 역할을 합니다. *initial*가 제공되지 않고 *iterable*에 하나의 항목만 포함되면, 첫 번째 항목이 반환됩니다.

  대략 다음과 동등합니다:

  ```python
  initial_missing = sentinel('initial_missing')

  def reduce(function, iterable, /, initial=initial_missing):
      it = iter(iterable)
      if initial is initial_missing:
          value = next(it)
      else:
          value = initial
      for element in it:
          value = function(value, element)
      return value
  ```

  모든 중간값을 산출하는 이터레이터는 [`itertools.accumulate()`](itertools.md#itertools.accumulate "itertools.accumulate")를 참조하십시오.

  버전 3.14에서 변경: *initial*이 이제 키워드 인자로 지원됩니다.

**@functools.singledispatch**
  함수를 [싱글 디스패치](../glossary.md#term-single-dispatch) [제네릭 함수](../glossary.md#term-generic-function)로 변환합니다.

  제네릭 함수를 정의하려면, `@singledispatch` 데코레이터로 데코레이트 하십시오. `@singledispatch`를 사용해서 함수를 정의할 때, 디스패치는 첫 번째 인자의 형으로 일어남에 유의하십시오:

  ```python
  >>> from functools import singledispatch
  >>> @singledispatch
  ... def fun(arg, verbose=False):
  ...     if verbose:
  ...         print("Let me just say,", end=" ")
  ...     print(arg)
  ```

  함수에 오버로드된 구현을 추가하려면, 데코레이터로 사용할 수 있는 제네릭 함수의 `register()` 어트리뷰트를 사용하세요. 형으로 어노테이트 된 함수의 경우, 데코레이터는 첫 번째 인자의 형을 자동으로 추론합니다:

  ```python
  >>> @fun.register
  ... def _(arg: int, verbose=False):
  ...     if verbose:
  ...         print("Strength in numbers, eh?", end=" ")
  ...     print(arg)
  ...
  >>> @fun.register
  ... def _(arg: list, verbose=False):
  ...     if verbose:
  ...         print("Enumerate this:")
  ...     for i, elem in enumerate(arg):
  ...         print(i, elem)
  ```

  [`typing.Union`](typing.md#typing.Union "typing.Union")도 사용할 수 있습니다:

  ```python
  >>> @fun.register
  ... def _(arg: int | float, verbose=False):
  ...     if verbose:
  ...         print("Strength in numbers, eh?", end=" ")
  ...     print(arg)
  ...
  >>> from typing import Union
  >>> @fun.register
  ... def _(arg: Union[list, set], verbose=False):
  ...     if verbose:
  ...         print("Enumerate this:")
  ...     for i, elem in enumerate(arg):
  ...         print(i, elem)
  ...
  ```

  형 어노테이션을 사용하지 않는 코드의 경우, 적절한 형 인자를 데코레이터 자체에 명시적으로 전달할 수 있습니다:

  ```python
  >>> @fun.register(complex)
  ... def _(arg, verbose=False):
  ...     if verbose:
  ...         print("Better than complicated.", end=" ")
  ...     print(arg.real, arg.imag)
  ...
  ```

  컬렉션 형(예를 들어 `list`)으로 디스패치 하지만, 컬렉션의 항목에 형 힌트를 지정하려는(예를 들어 `list[int]`) 코드의 경우, 디스패치 형을 데코레이터 자체에 명시적으로 전달하고 형 힌트는 함수 정의에 넣어야 합니다:

  ```python
  >>> @fun.register(list)
  ... def _(arg: list[int], verbose=False):
  ...     if verbose:
  ...         print("Enumerate this:")
  ...     for i, elem in enumerate(arg):
  ...         print(i, elem)
  ```

  참고

  실행 시간에 함수는 리스트에 포함된 형과 관계없이 리스트의 인스턴스로 디스패치 합니다. 즉 `[1,2,3]`은 `["foo", "bar", "baz"]`와 똑같이 디스패치 됩니다. 이 예에서 제공된 어노테이션은 정적 형 검사기 전용이며 실행 시간에는 영향을 주지 않습니다.

  [람다](../glossary.md#term-lambda)와 기존 함수를 등록할 수 있도록, [`register()`](#functools.singledispatch.register "functools.singledispatch.register") 어트리뷰트를 함수 형식으로도 사용할 수 있습니다:

  ```python
  >>> def nothing(arg, verbose=False):
  ...     print("Nothing.")
  ...
  >>> fun.register(type(None), nothing)
  ```

  [`register()`](#functools.singledispatch.register "functools.singledispatch.register") 어트리뷰트는 데코레이트 되지 않은 함수를 반환합니다. 이를 통해 데코레이터 쌓기, [`피클링`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back."), 그리고 각 변형에 대한 단위 테스트를 독립적으로 만들 수 있습니다:

  ```python
  >>> @fun.register(float)
  ... @fun.register(Decimal)
  ... def fun_num(arg, verbose=False):
  ...     if verbose:
  ...         print("Half of your number:", end=" ")
  ...     print(arg / 2)
  ...
  >>> fun_num is fun
  False
  ```

  호출되면, 제네릭 함수는 첫 번째 인자의 형에 따라 디스패치 합니다:

  ```python
  >>> fun("Hello, world.")
  Hello, world.
  >>> fun("test.", verbose=True)
  Let me just say, test.
  >>> fun(42, verbose=True)
  Strength in numbers, eh? 42
  >>> fun(['spam', 'spam', 'eggs', 'spam'], verbose=True)
  Enumerate this:
  0 spam
  1 spam
  2 eggs
  3 spam
  >>> fun(None)
  Nothing.
  >>> fun(1.23)
  0.615
  ```

  특정 형에 대해 등록된 구현이 없으면, 더 일반적인 구현을 찾는 데 메서드 결정 순서가 사용됩니다. `@singledispatch`로 데코레이트 된 원래 함수는 베이스 [`object`](../builtins/functions.md#object "object") 형으로 등록되어서, 더 나은 구현이 발견되지 않으면 사용됩니다.

  구현이 [추상 베이스 클래스](../glossary.md#term-abstract-base-class)에 등록되면, 베이스 클래스의 가상 서브 클래스는 그 구현으로 디스패치 됩니다:

  ```python
  >>> from collections.abc import Mapping
  >>> @fun.register
  ... def _(arg: Mapping, verbose=False):
  ...     if verbose:
  ...         print("Keys & Values")
  ...     for key, value in arg.items():
  ...         print(key, "=>", value)
  ...
  >>> fun({"a": "b"})
  a => b
  ```

  제네릭 함수가 주어진 형에 대해 어떤 구현을 선택하는지 확인하려면 `dispatch()` 어트리뷰트를 사용하십시오:

  ```python
  >>> fun.dispatch(float)
  <function fun_num at 0x1035a2840>
  >>> fun.dispatch(dict)    # 참고: 기본 구현
  <function fun at 0x103fe0000>
  ```

  등록된 모든 구현에 액세스하려면, 읽기 전용 `registry` 어트리뷰트를 사용하십시오:

  ```python
  >>> fun.registry.keys()
  dict_keys([<class 'NoneType'>, <class 'int'>, <class 'object'>,
            <class 'decimal.Decimal'>, <class 'list'>,
            <class 'float'>])
  >>> fun.registry[float]
  <function fun_num at 0x1035a2840>
  >>> fun.registry[object]
  <function fun at 0x103fe0000>
  ```

  버전 3.4에 추가.

  버전 3.7에서 변경: [`register()`](#functools.singledispatch.register "functools.singledispatch.register") 어트리뷰트가 이제 형 어노테이션을 사용하는 것을 지원합니다.

  버전 3.11에서 변경: [`register()`](#functools.singledispatch.register "functools.singledispatch.register") 어트리뷰트가 이제 형 어노테이션으로 [`typing.Union`](typing.md#typing.Union "typing.Union")을 지원합니다.

**class functools.singledispatchmethod(*func*)**
  메서드를 [싱글 디스패치](../glossary.md#term-single-dispatch) [제네릭 함수](../glossary.md#term-generic-function)로 변환합니다.

  제네릭 메서드를 정의하려면, `@singledispatchmethod` 데코레이터로 데코레이트 하세요. `@singledispatchmethod`를 사용하여 메서드를 정의할 때, 디스패치는 *self*나 *cls*가 아닌 첫 번째 인자의 형으로 일어남에 유의하세요:

  ```python
  class Negator:
      @singledispatchmethod
      def neg(self, arg):
          raise NotImplementedError("Cannot negate a")

      @neg.register
      def _(self, arg: int):
          return -arg

      @neg.register
      def _(self, arg: bool):
          return not arg
  ```

  `@singledispatchmethod`는 [`@classmethod`](../builtins/functions.md#classmethod "classmethod")와 같은 다른 데코레이터와의 중첩을 지원합니다. `dispatcher.register`를 허용하려면, `singledispatchmethod`가 *가장 바깥쪽* 데코레이터여야 함에 유의하세요. 다음은 `neg` 메서드가 클래스의 인스턴스가 아니라 클래스에 바인딩된 `Negator` 클래스입니다:

  ```python
  class Negator:
      @singledispatchmethod
      @classmethod
      def neg(cls, arg):
          raise NotImplementedError("Cannot negate a")

      @neg.register
      @classmethod
      def _(cls, arg: int):
          return -arg

      @neg.register
      @classmethod
      def _(cls, arg: bool):
          return not arg
  ```

  같은 패턴을 다른 비슷한 데코레이터에도 사용할 수 있습니다: [`@staticmethod`](../builtins/functions.md#staticmethod "staticmethod"), [`@abstractmethod`](abc.md#abc.abstractmethod "abc.abstractmethod") 및 기타.

  버전 3.8에 추가.

  버전 3.15에서 변경: [디스크립터](../glossary.md#term-descriptor)가 아닌 콜러블에 대한 지원이 추가되었습니다.

**functools.update_wrapper(*wrapper*, *wrapped*, *assigned=WRAPPER_ASSIGNMENTS*, *updated=WRAPPER_UPDATES*)**
  *wrapped* 함수처럼 보이도록 *wrapper* 함수를 갱신합니다. 선택적 인자는 원래 함수의 어떤 어트리뷰트가 wrapper 함수의 일치하는 어트리뷰트에 직접 대입되고 wrapper 함수의 어떤 어트리뷰트가 원래 함수의 해당 어트리뷰트로 갱신되는지 지정하는 튜플입니다. 이 인자들의 기본값은 모듈 수준 상수 `WRAPPER_ASSIGNMENTS`(wrapper 함수의 [`__module__`](../reference/datamodel.md#function.__module__ "function.__module__"), [`__name__`](../reference/datamodel.md#function.__name__ "function.__name__"), [`__qualname__`](../reference/datamodel.md#function.__qualname__ "function.__qualname__"), [`__annotations__`](../reference/datamodel.md#function.__annotations__ "function.__annotations__"), [`__type_params__`](../reference/datamodel.md#function.__type_params__ "function.__type_params__") 및 [`__doc__`](../reference/datamodel.md#function.__doc__ "function.__doc__") 독스트링에 대입합니다)와 `WRAPPER_UPDATES`(wrapper 함수의 [`__dict__`](../reference/datamodel.md#function.__dict__ "function.__dict__"), 즉 인스턴스 딕셔너리를 갱신합니다)입니다.

  인트로스펙션과 다른 목적(예를 들어 [`@lru_cache`](#functools.lru_cache "functools.lru_cache")와 같은 캐싱 데코레이터를 우회하기)으로 원래 함수에 액세스할 수 있도록, 이 함수는 래퍼에 감싸는 함수를 가리키는 `__wrapped__` 어트리뷰트를 자동으로 추가합니다.

  이 함수의 주요 용도는 데코레이트 된 함수를 래핑하고 wrapper를 반환하는 [데코레이터](../glossary.md#term-decorator) 함수에서 사용하는 것입니다. wrapper 함수가 갱신되지 않으면, 반환된 함수의 메타 데이터는 원래 함수 정의가 아닌 wrapper 정의를 반영하게 되어 일반적으로 도움이 되지 않습니다.

  [`update_wrapper()`](#functools.update_wrapper "functools.update_wrapper")는 함수 이외의 콜러블과 함께 사용할 수 있습니다. 래핑 되는 객체에서 누락된 *assigned*나 *updated*로 이름 지정된 어트리뷰트는 무시됩니다 (즉, 이 함수는 wrapper 함수에서 그 어트리뷰트를 설정하려고 시도하지 않습니다). wrapper 함수 자체에 *updated*에 이름 지정된 어트리뷰트가 없으면 여전히 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")가 발생합니다.

  버전 3.2에서 변경: `__wrapped__` 어트리뷰트가 이제 자동으로 추가됩니다. [`__annotations__`](../reference/datamodel.md#function.__annotations__ "function.__annotations__") 어트리뷰트가 이제 기본적으로 복사됩니다. 누락된 어트리뷰트는 더는 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")를 유발하지 않습니다.

  버전 3.4에서 변경: `__wrapped__` 어트리뷰트는 이제 해당 함수가 `__wrapped__` 어트리뷰트를 정의한 경우에도 항상 래핑 된 함수를 참조합니다. ([bpo-17482](https://bugs.python.org/issue?@action=redirect&bpo=17482)를 참조하십시오)

  버전 3.12에서 변경: [`__type_params__`](../reference/datamodel.md#function.__type_params__ "function.__type_params__") 어트리뷰트가 이제 기본적으로 복사됩니다.

**@functools.wraps(*wrapped*, *assigned=WRAPPER_ASSIGNMENTS*, *updated=WRAPPER_UPDATES*)**
  래퍼 함수를 정의할 때 함수 데코레이터로 [`update_wrapper()`](#functools.update_wrapper "functools.update_wrapper")를 호출하기 위한 편의 함수입니다. `partial(update_wrapper, wrapped=wrapped, assigned=assigned, updated=updated)`와 동등합니다. 예를 들면:

  ```python
  >>> from functools import wraps
  >>> def my_decorator(f):
  ...     @wraps(f)
  ...     def wrapper(*args, **kwds):
  ...         print('Calling decorated function')
  ...         return f(*args, **kwds)
  ...     return wrapper
  ...
  >>> @my_decorator
  ... def example():
  ...     """Docstring"""
  ...     print('Called example function')
  ...
  >>> example()
  Calling decorated function
  Called example function
  >>> example.__name__
  'example'
  >>> example.__doc__
  'Docstring'
  ```

  이 데코레이터 팩토리를 사용하지 않으면, 예제 함수의 이름은 `'wrapper'`가 되고 원래 `example()`의 독스트링은 잃어버리게 됩니다.

## [`partial`](#functools.partial "functools.partial") 객체

[`partial`](#functools.partial "functools.partial") 객체는 [`partial()`](#functools.partial "functools.partial")이 만든 콜러블 객체입니다. 세 가지 읽기 전용 어트리뷰트가 있습니다:

**partial.func**
  콜러블 객체나 함수. [`partial`](#functools.partial "functools.partial") 객체에 대한 호출은 새로운 인자와 키워드와 함께 [`func`](#functools.partial.func "functools.partial.func")로 전달됩니다.

**partial.args**
  [`partial`](#functools.partial "functools.partial") 객체 호출에 제공되는 위치 인자 앞에 추가될 가장 왼쪽 위치 인자들입니다.

**partial.keywords**
  [`partial`](#functools.partial "functools.partial") 객체가 호출될 때 제공될 키워드 인자들입니다.

[`partial`](#functools.partial "functools.partial") 객체는 콜러블이고, 약한 참조가 가능하며, 어트리뷰트를 가질 수 있다는 점에서 [함수 객체](../reference/datamodel.md#user-defined-funcs)와 비슷합니다. 몇 가지 중요한 차이점이 있습니다. 예를 들어, [`__name__`](../builtins/stdtypes.md#definition.__name__ "definition.__name__")과 [`__doc__`](../builtins/stdtypes.md#definition.__doc__ "definition.__doc__") 어트리뷰트는 자동으로 만들어지지 않습니다.
