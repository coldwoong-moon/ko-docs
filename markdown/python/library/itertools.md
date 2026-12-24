<!-- 원문: https://docs.python.org/3.15/library/itertools.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `itertools` — 효율적인 루핑을 위한 이터레이터를 만드는 함수

---

이 모듈은 APL, Haskell 및 SML의 구성물들에서 영감을 얻은 여러 [이터레이터](../glossary.md#term-iterator) 빌딩 블록을 구현합니다. 각각을 파이썬에 적합한 형태로 개선했습니다.

이 모듈은 자체적으로 혹은 조합하여 유용한 빠르고 메모리 효율적인 도구의 핵심 집합을 표준화합니다. 함께 모여, 순수 파이썬에서 간결하고 효율적으로 특수화된 도구를 구성할 수 있도록 하는 “이터레이터 대수(iterator algebra)”를 형성합니다.

예를 들어, SML은 테이블 화 도구를 제공합니다: 시퀀스 `f(0), f(1), ...`를 생성하는 `tabulate(f)`. [`map()`](../builtins/functions.md#map "map")과 [`count()`](#itertools.count "itertools.count")를 결합하여 `map(f, count())`를 형성해서 파이썬에서도 같은 효과를 얻을 수 있습니다.

**일반 이터레이터:**

| 이터레이터 | 인자 | 결과 | 예 |
| --- | --- | --- | --- |
| [`accumulate()`](#itertools.accumulate "itertools.accumulate") | p [,func] | p0, p0+p1, p0+p1+p2, … | `accumulate([1,2,3,4,5]) → 1 3 6 10 15` |
| [`batched()`](#itertools.batched "itertools.batched") | p, n | (p0, p1, …, p_n-1), … | `batched('ABCDEFG', n=3) → ABC DEF G` |
| [`chain()`](#itertools.chain "itertools.chain") | p, q, … | p0, p1, … plast, q0, q1, … | `chain('ABC', 'DEF') → A B C D E F` |
| [`chain.from_iterable()`](#itertools.chain.from_iterable "itertools.chain.from_iterable") | iterable | p0, p1, … plast, q0, q1, … | `chain.from_iterable(['ABC', 'DEF']) → A B C D E F` |
| [`compress()`](#itertools.compress "itertools.compress") | data, selectors | (d[0] if s[0]), (d[1] if s[1]), … | `compress('ABCDEF', [1,0,1,0,1,1]) → A C E F` |
| [`count()`](#itertools.count "itertools.count") | [start[, step]] | start, start+step, start+2*step, … | `count(10) → 10 11 12 13 14 ...` |
| [`cycle()`](#itertools.cycle "itertools.cycle") | p | p0, p1, … plast, p0, p1, … | `cycle('ABCD') → A B C D A B C D ...` |
| [`dropwhile()`](#itertools.dropwhile "itertools.dropwhile") | predicate, seq | predicate가 실패할 때 시작하는 seq[n], seq[n+1] | `dropwhile(lambda x: x<5, [1,4,6,3,8]) → 6 3 8` |
| [`filterfalse()`](#itertools.filterfalse "itertools.filterfalse") | predicate, seq | predicate(elem)이 실패하는 seq의 요소들 | `filterfalse(lambda x: x<5, [1,4,6,3,8]) → 6 8` |
| [`groupby()`](#itertools.groupby "itertools.groupby") | iterable[, key] | key(v)의 값으로 그룹화된 서브 이터레이터들 | `groupby(['A','B','DEF'], len) → (1, A B) (3, DEF)` |
| [`islice()`](#itertools.islice "itertools.islice") | seq, [start,] stop [, step] | seq[start:stop:step]의 요소들 | `islice('ABCDEFG', 2, None) → C D E F G` |
| [`pairwise()`](#itertools.pairwise "itertools.pairwise") | iterable | (p[0], p[1]), (p[1], p[2]) | `pairwise('ABCDEFG') → AB BC CD DE EF FG` |
| [`repeat()`](#itertools.repeat "itertools.repeat") | elem [,n] | elem, elem, elem, … 끝없이 또는 최대 n 번 | `repeat(10, 3) → 10 10 10` |
| [`starmap()`](#itertools.starmap "itertools.starmap") | func, seq | func(*seq[0]), func(*seq[1]), … | `starmap(pow, [(2,5), (3,2), (10,3)]) → 32 9 1000` |
| [`takewhile()`](#itertools.takewhile "itertools.takewhile") | predicate, seq | predicate가 실패할 때까지의 seq[0], seq[1] | `takewhile(lambda x: x<5, [1,4,6,3,8]) → 1 4` |
| [`tee()`](#itertools.tee "itertools.tee") | it, n | it1, it2, … itn 하나의 이터레이터를 n개의 이터레이터로 나눕니다 | `tee('ABC', 2) → A B C, A B C` |
| [`zip_longest()`](#itertools.zip_longest "itertools.zip_longest") | p, q, … | (p[0], q[0]), (p[1], q[1]), … | `zip_longest('ABCD', 'xy', fillvalue='-') → Ax By C- D-` |

**조합형 이터레이터:**

| 이터레이터 | 인자 | 결과 |
| --- | --- | --- |
| [`product()`](#itertools.product "itertools.product") | p, q, … [repeat=1] | 데카르트 곱(cartesian product), 중첩된 for 루프와 동등합니다 |
| [`permutations()`](#itertools.permutations "itertools.permutations") | p[, r] | r-길이 튜플들, 모든 가능한 순서, 반복되는 요소 없음 |
| [`combinations()`](#itertools.combinations "itertools.combinations") | p, r | r-길이 튜플들, 정렬된 순서, 반복되는 요소 없음 |
| [`combinations_with_replacement()`](#itertools.combinations_with_replacement "itertools.combinations_with_replacement") | p, r | r-길이 튜플들, 정렬된 순서, 반복되는 요소 있음 |

| 예 | 결과 |
| --- | --- |
| `product('ABCD', repeat=2)` | `AA AB AC AD BA BB BC BD CA CB CC CD DA DB DC DD` |
| `permutations('ABCD', 2)` | `AB AC AD BA BC BD CA CB CD DA DB DC` |
| `combinations('ABCD', 2)` | `AB AC AD BC BD CD` |
| `combinations_with_replacement('ABCD', 2)` | `AA AB AC AD BB BC BD CC CD DD` |

## Itertool 함수

다음 함수들은 모두 이터레이터를 만들고 반환합니다. 일부는 길이가 무한한 스트림을 제공하므로, 스트림을 자르는 함수나 루프로만 액세스해야 합니다.

**itertools.accumulate(*iterable*[, *function*, *, *initial=None*])**
  누적 합계나 다른 이항 함수의 누적 결과를 반환하는 이터레이터를 만듭니다.

  *function*의 기본값은 덧셈입니다. *function*은 누적된 합계와 *iterable*의 값, 두 개의 인자를 받아야 합니다.

  *initial* 값이 제공되면, 누적은 그 값으로 시작하고 출력에는 입력 이터러블보다 요소가 하나 더 많습니다.

  대략 다음과 동등합니다:

  ```python
  def accumulate(iterable, function=operator.add, *, initial=None):
      'Return running totals'
      # accumulate([1,2,3,4,5]) → 1 3 6 10 15
      # accumulate([1,2,3,4,5], initial=100) → 100 101 103 106 110 115
      # accumulate([1,2,3,4,5], operator.mul) → 1 2 6 24 120

      iterator = iter(iterable)
      total = initial
      if initial is None:
          try:
              total = next(iterator)
          except StopIteration:
              return

      yield total
      for element in iterator:
          total = function(total, element)
          yield total
  ```

  이동 최솟값을 계산하려면, *function*을 [`min()`](../builtins/functions.md#min "min")으로 설정하세요. 이동 최댓값의 경우, *function*을 [`max()`](../builtins/functions.md#max "max")로 설정하세요. 또는 이동 곱의 경우, *function*을 [`operator.mul()`](operator.md#operator.mul "operator.mul")로 설정하세요. [상각표](https://www.ramseysolutions.com/real-estate/amortization-schedule)를 만들려면, 이자를 누적하고 납입금을 적용하세요:

  ```pycon
  >>> data = [3, 4, 6, 2, 1, 9, 0, 7, 5, 8]
  >>> list(accumulate(data, max))              # running maximum
  [3, 4, 6, 6, 6, 9, 9, 9, 9, 9]
  >>> list(accumulate(data, operator.mul))     # running product
  [3, 12, 72, 144, 144, 1296, 0, 0, 0, 0]

  # Amortize a 5% loan of 1000 with 10 annual payments of 90
  >>> update = lambda balance, payment: round(balance * 1.05) - payment
  >>> list(accumulate(repeat(90, 10), update, initial=1_000))
  [1000, 960, 918, 874, 828, 779, 728, 674, 618, 559, 497]
  ```

  최종 누적값만 반환하는 유사한 함수에 대해서는 [`functools.reduce()`](functools.md#functools.reduce "functools.reduce")를 참조하십시오.

  버전 3.2에 추가.

  버전 3.3에서 변경: 선택적 *function* 매개 변수가 추가되었습니다.

  버전 3.8에서 변경: 선택적 *initial* 매개 변수를 추가했습니다.

**itertools.batched(*iterable*, *n*, *, *strict=False*)**
  *iterable*의 데이터를 길이 *n*의 튜플로 일괄 처리합니다. 마지막 묶음은 *n*보다 짧을 수 있습니다.

  *strict*가 참이면, 마지막 묶음이 *n*보다 짧으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  입력 이터러블을 루핑하며 최대 크기 *n*까지 데이터를 튜플로 누적합니다. 입력은 묶음을 채우기에 충분한 만큼만 느긋하게 소비됩니다. 결과는 묶음이 가득 차거나 입력 이터러블이 [소진](../glossary.md#term-exhausted)되자마자 산출됩니다:

  ```pycon
  >>> flattened_data = ['roses', 'red', 'violets', 'blue', 'sugar', 'sweet']
  >>> unflattened = list(batched(flattened_data, 2))
  >>> unflattened
  [('roses', 'red'), ('violets', 'blue'), ('sugar', 'sweet')]
  ```

  대략 다음과 동등합니다:

  ```python
  def batched(iterable, n, *, strict=False):
      # batched('ABCDEFG', 3) → ABC DEF G
      if n < 1:
          raise ValueError('n must be at least one')
      iterator = iter(iterable)
      while batch := tuple(islice(iterator, n)):
          if strict and len(batch) != n:
              raise ValueError('batched(): incomplete batch')
          yield batch
  ```

  버전 3.12에 추가.

  버전 3.13에서 변경: *strict* 옵션이 추가되었습니다.

**itertools.chain(iterables*)**
  첫 번째 이터러블이 [소진](../glossary.md#term-exhausted)될 때까지 그 요소를 반환한 다음, 다음 이터러블로 진행하고, 모든 이터러블이 소진될 때까지 계속하는 이터레이터를 만듭니다. 이는 여러 데이터 소스를 단일 이터레이터로 결합합니다. 대략 다음과 동등합니다:

  ```python
  def chain(*iterables):
      # chain('ABC', 'DEF') → A B C D E F
      for iterable in iterables:
          yield from iterable
  ```

  [컴프리헨션에서의 언패킹](../reference/expressions.md#unpacking-comprehensions)이 비슷한 기능을 제공하므로 `list(chain(p, q))`를 `[*s for s in (p, q)]`로 작성할 수 있음에 유의하세요.

**classmethod chain.from_iterable(*iterable*)**
  [`chain()`](#itertools.chain "itertools.chain")의 대체 생성자. 게으르게 평가되는 단일 이터러블 인자에서 연쇄 입력을 가져옵니다. 대략 다음과 동등합니다:

  ```python
  def from_iterable(iterables):
      # chain.from_iterable(['ABC', 'DEF']) → A B C D E F
      for iterable in iterables:
          yield from iterable
  ```

  [컴프리헨션에서의 언패킹](../reference/expressions.md#unpacking-comprehensions)이 비슷한 기능을 제공하므로 `list(chain.from_iterable(iterables))`를 `[*s for s in iterables]`로 작성할 수 있음에 유의하세요.

**itertools.combinations(*iterable*, *r*)**
  입력 *iterable*에서 요소의 길이 *r* 서브 시퀀스들을 반환합니다.

  출력은 *iterable*의 부분 시퀀스인 항목만 유지하는 [`product()`](#itertools.product "itertools.product")의 부분 시퀀스입니다. 출력의 길이는 `0 ≤ r ≤ n`일 때 `n! / r! / (n - r)!`을, `r > n`일 때 0을 계산하는 [`math.comb()`](math.md#math.comb "math.comb")로 주어집니다.

  조합 튜플은 입력 *iterable*의 순서에 따라 사전식 순서로 방출됩니다. 입력 *iterable*이 정렬되어 있으면, 출력 튜플은 정렬된 순서로 생성됩니다.

  요소는 값이 아니라 위치에 따라 고유한 것으로 처리됩니다. 입력 요소가 고유하면, 각 조합 내에 반복되는 값이 없습니다.

  대략 다음과 동등합니다:

  ```python
  def combinations(iterable, r):
      # combinations('ABCD', 2) → AB AC AD BC BD CD
      # combinations(range(4), 3) → 012 013 023 123

      pool = tuple(iterable)
      n = len(pool)
      if r > n:
          return
      indices = list(range(r))

      yield tuple(pool[i] for i in indices)
      while True:
          for i in reversed(range(r)):
              if indices[i] != i + n - r:
                  break
          else:
              return
          indices[i] += 1
          for j in range(i+1, r):
              indices[j] = indices[j-1] + 1
          yield tuple(pool[i] for i in indices)
  ```

**itertools.combinations_with_replacement(*iterable*, *r*)**
  입력 *iterable*에서 요소의 길이 *r* 서브 시퀀스들을 반환하는데, 개별 요소를 두 번 이상 반복할 수 있습니다.

  출력은 *iterable*의 부분 시퀀스(반복되는 요소가 있을 수 있음)인 항목만 유지하는 [`product()`](#itertools.product "itertools.product")의 부분 시퀀스입니다. 반환되는 부분 시퀀스의 수는 `n > 0`일 때 `\ (n + r - 1)! / r! / (n - 1)!`입니다.

  조합 튜플은 입력 *iterable*의 순서에 따라 사전식 순서로 방출됩니다. 입력 *iterable*이 정렬되어 있으면, 출력 튜플은 정렬된 순서로 생성됩니다.

  요소는 값이 아니라 위치에 따라 고유한 것으로 처리됩니다. 입력 요소가 고유하면, 생성된 조합도 고유합니다.

  대략 다음과 동등합니다:

  ```python
  def combinations_with_replacement(iterable, r):
      # combinations_with_replacement('ABC', 2) → AA AB AC BB BC CC

      pool = tuple(iterable)
      n = len(pool)
      if not n and r:
          return
      indices = [0] * r

      yield tuple(pool[i] for i in indices)
      while True:
          for i in reversed(range(r)):
              if indices[i] != n - 1:
                  break
          else:
              return
          indices[i:] = [indices[i] + 1] * (r - i)
          yield tuple(pool[i] for i in indices)
  ```

  버전 3.1에 추가.

**itertools.compress(*data*, *selectors*)**
  *selectors*의 해당 요소가 참인 *data*의 요소를 반환하는 이터레이터를 만듭니다. *data*나 *selectors* 이터러블이 [소진](../glossary.md#term-exhausted)되면 중단합니다. 대략 다음과 동등합니다:

  ```python
  def compress(data, selectors):
      # compress('ABCDEF', [1,0,1,0,1,1]) → A C E F
      return (datum for datum, selector in zip(data, selectors) if selector)
  ```

  버전 3.1에 추가.

**itertools.count(*start=0*, *step=1*)**
  *start*로 시작하는 균등 간격의 값을 반환하는 이터레이터를 만듭니다. [`map()`](../builtins/functions.md#map "map")과 함께 사용하여 연속적인 데이터 포인트를 생성하거나 [`zip()`](../builtins/functions.md#zip "zip")과 함께 사용하여 시퀀스 번호를 추가할 수 있습니다. 대략 다음과 동등합니다:

  ```python
  def count(start=0, step=1):
      # count(10) → 10 11 12 13 14 ...
      # count(2.5, 0.5) → 2.5 3.0 3.5 ...
      n = start
      while True:
          yield n
          n += step
  ```

  부동 소수점 숫자로 셀 때, 다음과 같은 곱셈 코드로 대체하여 때로 더 나은 정확도를 얻을 수 있습니다: `(start + step * i for i in count())`.

  버전 3.1에서 변경: *step* 인자를 추가하고 정수가 아닌 인자를 허용했습니다.

**itertools.cycle(*iterable*)**
  *iterable*에서 요소를 반환하고 각각의 사본을 저장하는 이터레이터를 만듭니다. 이터러블이 [소진](../glossary.md#term-exhausted)되면, 저장된 사본에서 요소를 반환합니다. 무한히 반복합니다. 대략 다음과 동등합니다:

  ```python
  def cycle(iterable):
      # cycle('ABCD') → A B C D A B C D A B C D ...

      saved = []
      for element in iterable:
          yield element
          saved.append(element)

      while saved:
          for element in saved:
              yield element
  ```

  이 itertool은 (이터러블의 길이에 따라) 상당한 보조 기억 장소를 요구할 수 있습니다.

**itertools.dropwhile(*predicate*, *iterable*)**
  *predicate*가 참인 동안 *iterable*의 요소를 버린 다음 모든 요소를 반환하는 이터레이터를 만듭니다. 대략 다음과 동등합니다:

  ```python
  def dropwhile(predicate, iterable):
      # dropwhile(lambda x: x<5, [1,4,6,3,8]) → 6 3 8

      iterator = iter(iterable)
      for x in iterator:
          if not predicate(x):
              yield x
              break

      for x in iterator:
          yield x
  ```

  술어가 처음으로 거짓이 될 때까지 *어떤* 출력도 생성하지 않으므로, 이 itertool의 시작 시간이 길어질 수 있음에 유의하세요.

**itertools.filterfalse(*predicate*, *iterable*)**
  *iterable*의 요소를 필터링하여 *predicate*가 거짓 값을 반환하는 요소만 반환하는 이터레이터를 만듭니다. *predicate*가 `None`이면, 거짓인 항목을 반환합니다. 대략 다음과 동등합니다:

  ```python
  def filterfalse(predicate, iterable):
      # filterfalse(lambda x: x<5, [1,4,6,3,8]) → 6 8

      if predicate is None:
          predicate = bool

      for x in iterable:
          if not predicate(x):
              yield x
  ```

**itertools.groupby(*iterable*, *key=None*)**
  *iterable*에서 연속적인 키와 그룹을 반환하는 이터레이터를 만듭니다. *key*는 각 요소의 키값을 계산하는 함수입니다. 지정되지 않거나 `None`이면, *key*의 기본값은 항등함수(identity function)이고 요소를 변경하지 않고 반환합니다. 일반적으로, iterable은 같은 키 함수로 이미 정렬되어 있어야 합니다.

  [`groupby()`](#itertools.groupby "itertools.groupby")의 작동은 유닉스의 `uniq` 필터와 유사합니다. 키 함수의 값이 변경될 때마다 중단(break)이나 새 그룹을 생성합니다 (이것이 일반적으로 같은 키 함수를 사용하여 데이터를 정렬해야 하는 이유입니다). 이 동작은 입력 순서와 관계없이 공통 요소를 집계하는 SQL의 GROUP BY와 다릅니다.

  반환되는 그룹 자체는 [`groupby()`](#itertools.groupby "itertools.groupby")와 하부 이터러블(iterable)을 공유하는 이터레이터입니다. 소스가 공유되므로, `groupby()` 객체가 진행하면, 이전 그룹은 이 더는 보이지 않게 됩니다. 따라서, 나중에 데이터가 필요하면, 리스트로 저장해야 합니다:

  ```python
  groups = []
  uniquekeys = []
  data = sorted(data, key=keyfunc)
  for k, g in groupby(data, keyfunc):
      groups.append(list(g))      # Store group iterator as a list
      uniquekeys.append(k)
  ```

  [`groupby()`](#itertools.groupby "itertools.groupby")는 대략 다음과 동등합니다:

  ```python
  def groupby(iterable, key=None):
      # [k for k, g in groupby('AAAABBBCCDAABBB')] → A B C D A B
      # [list(g) for k, g in groupby('AAAABBBCCD')] → AAAA BBB CC D

      keyfunc = (lambda x: x) if key is None else key
      iterator = iter(iterable)
      exhausted = False

      def _grouper(target_key):
          nonlocal curr_value, curr_key, exhausted
          yield curr_value
          for curr_value in iterator:
              curr_key = keyfunc(curr_value)
              if curr_key != target_key:
                  return
              yield curr_value
          exhausted = True

      try:
          curr_value = next(iterator)
      except StopIteration:
          return
      curr_key = keyfunc(curr_value)

      while not exhausted:
          target_key = curr_key
          curr_group = _grouper(target_key)
          yield curr_key, curr_group
          if curr_key == target_key:
              for _ in curr_group:
                  pass
  ```

**itertools.islice(*iterable*, *stop*)**

**itertools.islice(*iterable*, *start*, *stop*[, *step*])**
  이터러블에서 선택된 요소를 반환하는 이터레이터를 만듭니다. 시퀀스 슬라이싱처럼 작동하지만 *start*, *stop*, *step*에 음수 값을 지원하지 않습니다.

  *start*가 0이나 `None`이면, 이터레이션은 0에서 시작합니다. 그렇지 않으면, *start*에 도달할 때까지 이터러블의 요소를 건너뜁니다.

  *stop*이 `None`이면, 이터레이션은 (소진된다면) 입력이 [소진](../glossary.md#term-exhausted)될 때까지 계속됩니다. 그렇지 않으면, 지정된 위치에서 중단합니다.

  *step*이 `None`이면, 스텝의 기본값은 1입니다. *step*이 1보다 크게 설정되어 항목을 건너뛰지 않는 한 요소는 연속적으로 반환됩니다.

  대략 다음과 동등합니다:

  ```python
  def islice(iterable, *args):
      # islice('ABCDEFG', 2) → A B
      # islice('ABCDEFG', 2, 4) → C D
      # islice('ABCDEFG', 2, None) → C D E F G
      # islice('ABCDEFG', 0, None, 2) → A C E G

      s = slice(*args)
      start = 0 if s.start is None else s.start
      stop = s.stop
      step = 1 if s.step is None else s.step
      if start < 0 or (stop is not None and stop < 0) or step <= 0:
          raise ValueError

      indices = count() if stop is None else range(max(start, stop))
      next_i = start
      for i, element in zip(indices, iterable):
          if i == next_i:
              yield element
              next_i += step
  ```

  입력이 이터레이터이면, *islice*를 완전히 소비하면 *step* 값과 관계없이 입력 이터레이터가 `max(start, stop)` 스텝만큼 전진합니다.

**itertools.pairwise(*iterable*)**
  입력 *iterable*에서 가져온 연속적인 겹치는 쌍을 반환합니다.

  출력 이터레이터의 2-튜플 수는 입력 수보다 하나 적습니다. 입력 이터러블의 값이 두 개 미만이면 비어 있게 됩니다.

  대략 다음과 동등합니다:

  ```python
  def pairwise(iterable):
      # pairwise('ABCDEFG') → AB BC CD DE EF FG

      iterator = iter(iterable)
      a = next(iterator, None)

      for b in iterator:
          yield a, b
          a = b
  ```

  버전 3.10에 추가.

**itertools.permutations(*iterable*, *r=None*)**
  *iterable*에서 연속적인 길이 *r*의 [요소의 순열](https://www.britannica.com/science/permutation)을 반환합니다.

  *r*이 지정되지 않았거나 `None`이면, *r*의 기본값은 *iterable*의 길이이며 가능한 모든 최대 길이 순열이 생성됩니다.

  출력은 반복되는 요소가 있는 항목이 걸러진 [`product()`](#itertools.product "itertools.product")의 부분 시퀀스입니다. 출력의 길이는 `0 ≤ r ≤ n`일 때 `n! / (n - r)!`을, `r > n`일 때 0을 계산하는 [`math.perm()`](math.md#math.perm "math.perm")으로 주어집니다.

  순열 튜플은 입력 *iterable*의 순서에 따라 사전식 순서로 방출됩니다. 입력 *iterable*이 정렬되어 있으면, 출력 튜플은 정렬된 순서로 생성됩니다.

  요소는 값이 아니라 위치에 따라 고유한 것으로 처리됩니다. 입력 요소가 고유하면, 순열 내에 반복되는 값이 없습니다.

  대략 다음과 동등합니다:

  ```python
  def permutations(iterable, r=None):
      # permutations('ABCD', 2) → AB AC AD BA BC BD CA CB CD DA DB DC
      # permutations(range(3)) → 012 021 102 120 201 210

      pool = tuple(iterable)
      n = len(pool)
      r = n if r is None else r
      if r > n:
          return

      indices = list(range(n))
      cycles = list(range(n, n-r, -1))
      yield tuple(pool[i] for i in indices[:r])

      while n:
          for i in reversed(range(r)):
              cycles[i] -= 1
              if cycles[i] == 0:
                  indices[i:] = indices[i+1:] + indices[i:i+1]
                  cycles[i] = n - i
              else:
                  j = cycles[i]
                  indices[i], indices[-j] = indices[-j], indices[i]
                  yield tuple(pool[i] for i in indices[:r])
                  break
          else:
              return
  ```

**itertools.product(iterables*, *repeat=1*)**
  입력 이터러블들의 [데카르트 곱](https://en.wikipedia.org/wiki/Cartesian_product).

  대략 제너레이터 표현식에서의 중첩된 for-루프와 동등합니다. 예를 들어, `product(A, B)`는 `\ ((x,y) for x in A for y in B)`와 같은 것을 반환합니다.

  중첩된 루프는 매 이터레이션마다 가장 오른쪽 요소가 진행되는 주행 거리계처럼 순환합니다. 이 패턴은 사전식 순서를 만들어서 입력의 이터러블들이 정렬되어 있다면, 곱(product) 튜플이 정렬된 순서로 방출됩니다.

  이터러블의 자신과의 곱을 계산하려면, 선택적 *repeat* 키워드 인자를 사용하여 반복 횟수를 지정하십시오. 예를 들어, `product(A, repeat=4)`는 `product(A, A, A, A)`와 같은 것을 뜻합니다.

  이 함수는 실제 구현이 메모리에 중간 결과를 쌓지 않는다는 점을 제외하고 다음 코드와 대략 동등합니다:

  ```python
  def product(*iterables, repeat=1):
      # product('ABCD', 'xy') → Ax Ay Bx By Cx Cy Dx Dy
      # product(range(2), repeat=3) → 000 001 010 011 100 101 110 111

      if repeat < 0:
          raise ValueError('repeat argument cannot be negative')
      pools = [tuple(pool) for pool in iterables] * repeat

      result = [[]]
      for pool in pools:
          result = [x+[y] for x in result for y in pool]

      for prod in result:
          yield tuple(prod)
  ```

  [`product()`](#itertools.product "itertools.product")가 실행되기 전에, 입력 이터러블을 완전히 소비하여, 곱을 생성하기 위해 값의 풀(pool)을 메모리에 유지합니다. 따라서, 유한 입력에만 유용합니다.

**itertools.repeat(*object*[, *times*])**
  *object*를 계속 반복해서 반환하는 이터레이터를 만듭니다. *times* 인자가 지정되지 않는 한 무한히 실행됩니다.

  대략 다음과 동등합니다:

  ```python
  def repeat(object, times=None):
      # repeat(10, 3) → 10 10 10
      if times is None:
          while True:
              yield object
      else:
          for i in range(times):
              yield object
  ```

  *repeat*의 일반적인 용도는 *map*이나 *zip*에 상숫값의 스트림을 제공하는 것입니다:

  ```pycon
  >>> list(map(pow, range(10), repeat(2)))
  [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
  ```

**itertools.starmap(*function*, *iterable*)**
  *iterable*에서 얻은 인자를 사용하여 *function*을 계산하는 이터레이터를 만듭니다. 인자 매개 변수가 이미 튜플로 “사전 집(pre-zipped)”되어 있을 때 [`map()`](../builtins/functions.md#map "map") 대신 사용됩니다.

  [`map()`](../builtins/functions.md#map "map")과 [`starmap()`](#itertools.starmap "itertools.starmap")의 차이는 `function(a,b)`와 `function(*c)`의 차이와 유사합니다. 대략 다음과 동등합니다:

  ```python
  def starmap(function, iterable):
      # starmap(pow, [(2,5), (3,2), (10,3)]) → 32 9 1000
      for args in iterable:
          yield function(*args)
  ```

**itertools.takewhile(*predicate*, *iterable*)**
  *predicate*가 참인 한 *iterable*의 요소를 반환하는 이터레이터를 만듭니다. 대략 다음과 동등합니다:

  ```python
  def takewhile(predicate, iterable):
      # takewhile(lambda x: x<5, [1,4,6,3,8]) → 1 4
      for x in iterable:
          if not predicate(x):
              break
          yield x
  ```

  술어 조건에 처음으로 실패한 요소는 입력 이터레이터에서 소비되며 액세스할 방법이 없음에 유의하세요. 이는 응용 프로그램이 *takewhile*을 [소진](../glossary.md#term-exhausted)될 때까지 실행한 후 입력 이터레이터를 더 소비하려는 경우 문제가 될 수 있습니다. 이 문제를 해결하려면, 대신 [more-itertools before_and_after()](https://more-itertools.readthedocs.io/en/stable/api.html#more_itertools.before_and_after)를 사용하는 것을 고려하세요.

**itertools.tee(*iterable*, *n=2*)**
  단일 iterable에서 *n* 개의 독립 이터레이터를 반환합니다.

  대략 다음과 동등합니다:

  ```python
  def tee(iterable, n=2):
      if n < 0:
          raise ValueError
      if n == 0:
          return ()
      iterator = _tee(iterable)
      result = [iterator]
      for _ in range(n - 1):
          result.append(_tee(iterator))
      return tuple(result)

  class _tee:

      def __init__(self, iterable):
          it = iter(iterable)
          if isinstance(it, _tee):
              self.iterator = it.iterator
              self.link = it.link
          else:
              self.iterator = it
              self.link = [None, None]

      def __iter__(self):
          return self

      def __next__(self):
          link = self.link
          if link[1] is None:
              link[0] = next(self.iterator)
              link[1] = [None, None]
          value, self.link = link
          return value
  ```

  입력 *iterable*이 이미 tee 이터레이터 객체이면, 반환된 튜플의 모든 멤버는 상류 [`tee()`](#itertools.tee "itertools.tee") 호출로 생성된 것처럼 만들어집니다. 이 “평탄화 단계”를 통해 중첩된 `tee()` 호출이 같은 하부 데이터 체인을 공유하고 호출 체인이 아닌 단일 업데이트 단계를 가질 수 있습니다.

  평탄화 속성은 tee 이터레이터를 효율적으로 미리 볼 수 있게 만듭니다:

  ```python
  def lookahead(tee_iterator):
       "Return the next value without moving the input forward"
       [forked_iterator] = tee(tee_iterator, 1)
       return next(forked_iterator)
  ```

  ```pycon
  >>> iterator = iter('abcdef')
  >>> [iterator] = tee(iterator, 1)   # Make the input peekable
  >>> next(iterator)                  # Move the iterator forward
  'a'
  >>> lookahead(iterator)             # Check next value
  'b'
  >>> next(iterator)                  # Continue moving forward
  'b'
  ```

  `tee` 이터레이터는 스레드 안전하지 않습니다. 원래 *iterable*이 스레드 안전하더라도, 같은 [`tee()`](#itertools.tee "itertools.tee") 호출로 반환된 이터레이터를 동시에 사용할 때 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생할 수 있습니다.

  이 이터레이터 도구에는 상당한 보조 기억 장치가 필요할 수 있습니다 (일시적으로 저장해야 하는 데이터양에 따라 다릅니다). 일반적으로, 다른 이터레이터가 시작하기 전에 하나의 이터레이터가 대부분이나 모든 데이터를 사용하면, [`tee()`](#itertools.tee "itertools.tee") 대신 [`list()`](../builtins/stdtypes.md#list "list")를 사용하는 것이 더 빠릅니다.

**itertools.zip_longest(iterables*, *fillvalue=None*)**
  각 *iterables*의 요소를 집계하는 이터레이터를 만듭니다.

  이터러블의 길이가 고르지 않으면, 누락된 값은 *fillvalue*로 채워집니다. 지정하지 않으면, *fillvalue*의 기본값은 `None`입니다.

  이터레이션은 가장 긴 이터러블이 [소진](../glossary.md#term-exhausted)될 때까지 계속됩니다.

  대략 다음과 동등합니다:

  ```python
  def zip_longest(*iterables, fillvalue=None):
      # zip_longest('ABCD', 'xy', fillvalue='-') → Ax By C- D-

      iterators = list(map(iter, iterables))
      num_active = len(iterators)
      if not num_active:
          return

      while True:
          values = []
          for i, iterator in enumerate(iterators):
              try:
                  value = next(iterator)
              except StopIteration:
                  num_active -= 1
                  if not num_active:
                      return
                  iterators[i] = repeat(fillvalue)
                  value = fillvalue
              values.append(value)
          yield tuple(values)
  ```

  이터러블 중 하나가 무한할 가능성이 있으면, 호출 횟수를 제한하는 것으로 [`zip_longest()`](#itertools.zip_longest "itertools.zip_longest") 함수를 감싸야 합니다 (예를 들어 [`islice()`](#itertools.islice "itertools.islice")나 [`takewhile()`](#itertools.takewhile "itertools.takewhile")).

## Itertools 조리법

이 섹션에서는 기존 itertools를 빌딩 블록으로 사용하여 확장 도구 집합을 만드는 방법을 보여줍니다.

itertools 조리법의 주된 목적은 교육입니다. 조리법은 개별 도구에 대해 생각하는 다양한 방법을 보여줍니다 — 예를 들어, `chain.from_iterable`이 평탄화 개념과 관련이 있다는 것. 조리법은 또한 도구를 결합하는 방법에 대한 아이디어도 제공합니다 — 예를 들어, `starmap()`과 `repeat()`가 함께 작동하는 방법. 조리법은 또한 [`operator`](operator.md#module-operator "operator: Functions corresponding to the standard operators.")와 [`collections`](collections.md#module-collections "collections: Container datatypes") 모듈, 그리고 `map()`, `filter()`, `reversed()`, `enumerate()`와 같은 내장 itertools와 함께 itertools를 사용하는 패턴도 보여줍니다.

조리법의 두 번째 목적은 인큐베이터 역할을 하는 것입니다. `accumulate()`, `compress()`, `pairwise()` itertools는 조리법으로 시작했습니다. 현재, `sliding_window()`, `derangements()`, `sieve()` 조리법이 그 가치를 입증하는지 확인하기 위해 테스트 되고 있습니다.

이러한 거의 모든 조리법과 다른 많은 조리법을 파이썬 패키지 색인에 있는 [more-itertools](https://pypi.org/project/more-itertools/) 프로젝트에서 설치할 수 있습니다:

```python
python -m pip install more-itertools
```

많은 조리법이 하부 도구 집합과 같은 높은 성능을 제공합니다. 전체 이터러블을 한 번에 메모리로 가져오는 대신 한 번에 하나씩 요소를 처리하여 뛰어난 메모리 성능이 유지됩니다. [함수형 스타일](https://www.cs.kent.ac.uk/people/staff/dat/miranda/whyfp90.pdf)로 도구를 연결하여 코드 부피를 작게 유지합니다. 인터프리터 오버헤드를 발생시키는 for 루프와 [제너레이터](../glossary.md#term-generator)를 사용하는 것보다 “벡터화된” 빌딩 블록을 선호하여 빠른 속도가 유지됩니다.

```python
from itertools import (accumulate, batched, chain, combinations, compress,
     count, cycle, filterfalse, groupby, islice, permutations, product,
     repeat, starmap, tee, zip_longest)
from collections import Counter, deque
from contextlib import suppress
from functools import reduce
from heapq import heappush, heappushpop, heappush_max, heappushpop_max
from math import comb, isqrt, prod, sumprod
from operator import getitem, is_not, itemgetter, mul, neg, truediv

# ==== Basic one liners ====

def take(n, iterable):
    "Return first n items of the iterable as a list."
    return list(islice(iterable, n))

def prepend(value, iterable):
    "Prepend a single value in front of an iterable."
    # prepend(1, [2, 3, 4]) → 1 2 3 4
    return chain([value], iterable)

def repeatfunc(function, times=None, *args):
    "Repeat calls to a function with specified arguments."
    if times is None:
        return starmap(function, repeat(args))
    return starmap(function, repeat(args, times))

def flatten(list_of_lists):
    "Flatten one level of nesting."
    return chain.from_iterable(list_of_lists)

def ncycles(iterable, n):
    "Returns the sequence elements n times."
    return chain.from_iterable(repeat(tuple(iterable), n))

def loops(n):
    "Loop n times. Like range(n) but without creating integers."
    # for _ in loops(100): ...
    return repeat(None, n)

def tail(n, iterable):
    "Return an iterator over the last n items."
    # tail(3, 'ABCDEFG') → E F G
    return iter(deque(iterable, maxlen=n))

def consume(iterator, n=None):
    "Advance the iterator n-steps ahead. If n is None, consume entirely."
    # Use functions that consume iterators at C speed.
    if n is None:
        deque(iterator, maxlen=0)
    else:
        next(islice(iterator, n, n), None)

def nth(iterable, n, default=None):
    "Returns the nth item or a default value."
    return next(islice(iterable, n, None), default)

def quantify(iterable, predicate=bool):
    "Given a predicate that returns True or False, count the True results."
    return sum(map(predicate, iterable))

def first_true(iterable, default=False, predicate=None):
    "Returns the first true value or the *default* if there is no true value."
    # first_true([a, b, c], x) → a or b or c or x
    # first_true([a, b], x, f) → a if f(a) else b if f(b) else x
    return next(filter(predicate, iterable), default)

def all_equal(iterable, key=None):
    "Returns True if all the elements are equal to each other."
    # all_equal('4٤௪౪໔', key=int) → True
    return len(take(2, groupby(iterable, key))) <= 1

# ==== Data pipelines ====

def unique_justseen(iterable, key=None):
    "Yield unique elements, preserving order. Remember only the element just seen."
    # unique_justseen('AAAABBBCCDAABBB') → A B C D A B
    # unique_justseen('ABBcCAD', str.casefold) → A B c A D
    if key is None:
        return map(itemgetter(0), groupby(iterable))
    return map(next, map(itemgetter(1), groupby(iterable, key)))

def unique_everseen(iterable, key=None):
    "Yield unique elements, preserving order. Remember all elements ever seen."
    # unique_everseen('AAAABBBCCDAABBB') → A B C D
    # unique_everseen('ABBcCAD', str.casefold) → A B c D
    seen = set()
    if key is None:
        for element in filterfalse(seen.__contains__, iterable):
            seen.add(element)
            yield element
    else:
        for element in iterable:
            k = key(element)
            if k not in seen:
                seen.add(k)
                yield element

def unique(iterable, key=None, reverse=False):
    "Yield unique elements in sorted order. Supports unhashable inputs."
    # unique([[1, 2], [3, 4], [1, 2]]) → [1, 2] [3, 4]
    sequenced = sorted(iterable, key=key, reverse=reverse)
    return unique_justseen(sequenced, key=key)

def sliding_window(iterable, n):
    "Collect data into overlapping fixed-length chunks or blocks."
    # sliding_window('ABCDEFG', 3) → ABC BCD CDE DEF EFG
    iterator = iter(iterable)
    window = deque(islice(iterator, n - 1), maxlen=n)
    for x in iterator:
        window.append(x)
        yield tuple(window)

def grouper(iterable, n, *, incomplete='fill', fillvalue=None):
    "Collect data into non-overlapping fixed-length chunks or blocks."
    # grouper('ABCDEFG', 3, fillvalue='x')       → ABC DEF Gxx
    # grouper('ABCDEFG', 3, incomplete='strict') → ABC DEF ValueError
    # grouper('ABCDEFG', 3, incomplete='ignore') → ABC DEF
    iterators = [iter(iterable)] * n
    match incomplete:
        case 'fill':
            return zip_longest(*iterators, fillvalue=fillvalue)
        case 'strict':
            return zip(*iterators, strict=True)
        case 'ignore':
            return zip(*iterators)
        case _:
            raise ValueError('Expected fill, strict, or ignore')

def roundrobin(*iterables):
    "Visit input iterables in a cycle until each is exhausted."
    # roundrobin('ABC', 'D', 'EF') → A D E B F C
    # Algorithm credited to George Sakkis
    iterators = map(iter, iterables)
    for num_active in range(len(iterables), 0, -1):
        iterators = cycle(islice(iterators, num_active))
        yield from map(next, iterators)

def subslices(seq):
    "Return all contiguous non-empty subslices of a sequence."
    # subslices('ABCD') → A AB ABC ABCD B BC BCD C CD D
    slices = starmap(slice, combinations(range(len(seq) + 1), 2))
    return map(getitem, repeat(seq), slices)

def derangements(iterable, r=None):
    "Produce r length permutations without fixed points."
    # derangements('ABCD') → BADC BCDA BDAC CADB CDAB CDBA DABC DCAB DCBA
    # Algorithm credited to Stefan Pochmann
    seq = tuple(iterable)
    pos = tuple(range(len(seq)))
    have_moved = map(map, repeat(is_not), repeat(pos), permutations(pos, r=r))
    valid_derangements = map(all, have_moved)
    return compress(permutations(seq, r=r), valid_derangements)

def iter_index(iterable, value, start=0, stop=None):
    "Return indices where a value occurs in a sequence or iterable."
    # iter_index('AABCADEAF', 'A') → 0 1 4 7
    seq_index = getattr(iterable, 'index', None)
    if seq_index is None:
        iterator = islice(iterable, start, stop)
        for i, element in enumerate(iterator, start):
            if element is value or element == value:
                yield i
    else:
        stop = len(iterable) if stop is None else stop
        i = start
        with suppress(ValueError):
            while True:
                yield (i := seq_index(value, i, stop))
                i += 1

def iter_except(function, exception, first=None):
    "Convert a call-until-exception interface to an iterator interface."
    # iter_except(d.popitem, KeyError) → non-blocking dictionary iterator
    with suppress(exception):
        if first is not None:
            yield first()
        while True:
            yield function()

# ==== Mathematical operations ====

def multinomial(*counts):
    "Number of distinct arrangements of a multiset."
    # Counter('abracadabra').values() → 5 2 2 1 1
    # multinomial(5, 2, 2, 1, 1) → 83160
    return prod(map(comb, accumulate(counts), counts))

def powerset(iterable):
    "Subsequences of the iterable from shortest to longest."
    # powerset([1,2,3]) → () (1,) (2,) (3,) (1,2) (1,3) (2,3) (1,2,3)
    s = list(iterable)
    return chain.from_iterable(combinations(s, r) for r in range(len(s)+1))

def sum_of_squares(iterable):
    "Add up the squares of the input values."
    # sum_of_squares([10, 20, 30]) → 1400
    return sumprod(*tee(iterable))

# ==== Matrix operations ====

def reshape(matrix, columns):
    "Reshape a 2-D matrix to have a given number of columns."
    # reshape([(0, 1), (2, 3), (4, 5)], 3) →  (0, 1, 2) (3, 4, 5)
    return batched(chain.from_iterable(matrix), columns, strict=True)

def transpose(matrix):
    "Swap the rows and columns of a 2-D matrix."
    # transpose([(1, 2, 3), (11, 22, 33)]) → (1, 11) (2, 22) (3, 33)
    return zip(*matrix, strict=True)

def matmul(m1, m2):
    "Multiply two matrices."
    # matmul([(7, 5), (3, 5)], [(2, 5), (7, 9)]) → (49, 80) (41, 60)
    n = len(m2[0])
    return batched(starmap(sumprod, product(m1, transpose(m2))), n)

# ==== Polynomial arithmetic ====

def convolve(signal, kernel):
    """Discrete linear convolution of two iterables.
    Equivalent to polynomial multiplication.

    Convolutions are mathematically commutative; however, the inputs are
    evaluated differently.  The signal is consumed lazily and can be
    infinite. The kernel is fully consumed before the calculations begin.

    Article:  https://betterexplained.com/articles/intuitive-convolution/
    Video:    https://www.youtube.com/watch?v=KuXjwB4LzSA
    """
    # convolve([1, -1, -20], [1, -3]) → 1 -4 -17 60
    # convolve(data, [0.25, 0.25, 0.25, 0.25]) → Moving average (blur)
    # convolve(data, [1/2, 0, -1/2]) → 1st derivative estimate
    # convolve(data, [1, -2, 1]) → 2nd derivative estimate
    kernel = tuple(kernel)[::-1]
    n = len(kernel)
    padded_signal = chain(repeat(0, n-1), signal, repeat(0, n-1))
    windowed_signal = sliding_window(padded_signal, n)
    return map(sumprod, repeat(kernel), windowed_signal)

def polynomial_from_roots(roots):
    """Compute a polynomial's coefficients from its roots.

       (x - 5) (x + 4) (x - 3)  expands to:   x³ -4x² -17x + 60
    """
    # polynomial_from_roots([5, -4, 3]) → [1, -4, -17, 60]
    factors = zip(repeat(1), map(neg, roots))
    return list(reduce(convolve, factors, [1]))

def polynomial_eval(coefficients, x):
    """Evaluate a polynomial at a specific value.

    Computes with better numeric stability than Horner's method.
    """
    # Evaluate x³ -4x² -17x + 60 at x = 5
    # polynomial_eval([1, -4, -17, 60], x=5) → 0
    n = len(coefficients)
    if not n:
        return type(x)(0)
    powers = map(pow, repeat(x), reversed(range(n)))
    return sumprod(coefficients, powers)

def polynomial_derivative(coefficients):
    """Compute the first derivative of a polynomial.

       f(x)  =  x³ -4x² -17x + 60
       f'(x) = 3x² -8x  -17
    """
    # polynomial_derivative([1, -4, -17, 60]) → [3, -8, -17]
    n = len(coefficients)
    powers = reversed(range(1, n))
    return list(map(mul, coefficients, powers))

# ==== Number theory ====

def sieve(n):
    "Primes less than n."
    # sieve(30) → 2 3 5 7 11 13 17 19 23 29
    if n > 2:
        yield 2
    data = bytearray((0, 1)) * (n // 2)
    for p in iter_index(data, 1, start=3, stop=isqrt(n) + 1):
        data[p*p : n : p+p] = bytes(len(range(p*p, n, p+p)))
    yield from iter_index(data, 1, start=3)

def factor(n):
    "Prime factors of n."
    # factor(99) → 3 3 11
    # factor(1_000_000_000_000_007) → 47 59 360620266859
    # factor(1_000_000_000_000_403) → 1000000000000403
    for prime in sieve(isqrt(n) + 1):
        while not n % prime:
            yield prime
            n //= prime
            if n == 1:
                return
    if n > 1:
        yield n

def is_prime(n):
    "Return True if n is prime."
    # is_prime(1_000_000_000_000_403) → True
    return n > 1 and next(factor(n)) == n

def totient(n):
    "Count of natural numbers up to n that are coprime to n."
    # https://mathworld.wolfram.com/TotientFunction.html
    # totient(12) → 4 because len([1, 5, 7, 11]) == 4
    for prime in set(factor(n)):
        n -= n // prime
    return n

# ==== Running statistics ====

def running_mean(iterable):
    "Average of values seen so far."
    # running_mean([37, 33, 38, 28]) → 37 35 36 34
    return map(truediv, accumulate(iterable), count(1))

def running_min(iterable):
    "Smallest of values seen so far."
    # running_min([37, 33, 38, 28]) → 37 33 33 28
    return accumulate(iterable, func=min)

def running_max(iterable):
    "Largest of values seen so far."
    # running_max([37, 33, 38, 28]) → 37 37 38 38
    return accumulate(iterable, func=max)

def running_median(iterable):
    "Median of values seen so far."
    # running_median([37, 33, 38, 28]) → 37 35 37 35
    read = iter(iterable).__next__
    lo = []  # max-heap
    hi = []  # min-heap the same size as or one smaller than lo
    with suppress(StopIteration):
        while True:
            heappush_max(lo, heappushpop(hi, read()))
            yield lo[0]
            heappush(hi, heappushpop_max(lo, read()))
            yield (lo[0] + hi[0]) / 2

def running_statistics(iterable):
    "Aggregate statistics for values seen so far."
    # Generate tuples:  (size, minimum, median, maximum, mean)
    t0, t1, t2, t3 = tee(iterable, 4)
    return zip(
        count(1),
        running_min(t0),
        running_median(t1),
        running_max(t2),
        running_mean(t3),
    )
```
