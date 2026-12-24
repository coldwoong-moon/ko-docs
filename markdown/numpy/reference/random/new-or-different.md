<!-- 원문: https://numpy.org/doc/stable/reference/random/new-or-different.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 새로운 점과 달라진 점

NumPy 1.17.0은 [레거시](legacy.md#legacy) [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")를 개선한 대체품으로 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")를 도입했습니다. 다음은 두 구현의 간단한 비교입니다.

|  |  |  |
| --- | --- | --- |
| 기능 | 기존의 해당 기능 | 참고 사항 |
| [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") | [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState") | [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")에는 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")라고 하는 스트림 원천이 필요하며, 여러 가지가 제공됩니다. [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")는 기본적으로 메르센 트위스터 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")을 사용하지만, 어떤 BitGenerator로도 인스턴스화할 수 있습니다. |
| [`random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.random.html#numpy.random.Generator.random "(numpyref에서)") | [`random_sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_sample.html#numpy.random.random_sample "(numpyref에서)"), [`rand`](https://numpy.org/doc/2.5/reference/generated/numpy.random.rand.html#numpy.random.rand "(numpyref에서)") | BitGenerator의 값에 접근하여 구간 `[0.0., 1.0)`의 `float64`로 변환합니다. 이제 `size` 키워드 인수 외에 `dtype='d'` 또는 `dtype='f'`와, 사용자가 제공한 배열을 채우는 `out` 키워드 인수를 지원합니다.  다른 많은 분포도 지원합니다. |
| [`integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.integers.html#numpy.random.Generator.integers "(numpyref에서)") | [`randint`](https://numpy.org/doc/2.5/reference/generated/numpy.random.randint.html#numpy.random.randint "(numpyref에서)"), [`random_integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_integers.html#numpy.random.random_integers "(numpyref에서)") | `endpoint` 키워드 인수를 사용해 구간의 끝점 `high`를 포함할지 제외할지 조정합니다. |

- 정규, 지수, 감마 제너레이터는 256단계 지구라트 방법을 사용하며, [`standard_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_normal.html#numpy.random.Generator.standard_normal "(numpyref에서)"), [`standard_exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_exponential.html#numpy.random.Generator.standard_exponential "(numpyref에서)"), [`standard_gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_gamma.html#numpy.random.Generator.standard_gamma "(numpyref에서)")에서 NumPy의 기본 구현보다 2~10배 빠릅니다. 알고리즘이 바뀌었으므로 이러한 분포나 이에 의존하는 분포 메서드에서는 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")를 사용해 정확히 같은 난수 값을 재현할 수 없습니다.

```ipython
In [1]: import numpy.random

In [2]: rng = np.random.default_rng()

In [3]: %timeit -n 1 rng.standard_normal(100000)
   ...: %timeit -n 1 numpy.random.standard_normal(100000)
   ...: 
1.15 ms +- 33.2 us per loop (mean +- std. dev. of 7 runs, 1 loop each)
1.5 ms +- 34 us per loop (mean +- std. dev. of 7 runs, 1 loop each)
```

```ipython
In [4]: %timeit -n 1 rng.standard_exponential(100000)
   ...: %timeit -n 1 numpy.random.standard_exponential(100000)
   ...: 
432 us +- 16.9 us per loop (mean +- std. dev. of 7 runs, 1 loop each)
1.27 ms +- 70.6 us per loop (mean +- std. dev. of 7 runs, 1 loop each)
```

```ipython
In [5]: %timeit -n 1 rng.standard_gamma(3.0, 100000)
   ...: %timeit -n 1 numpy.random.standard_gamma(3.0, 100000)
   ...: 
1.97 ms +- 280 us per loop (mean +- std. dev. of 7 runs, 1 loop each)
3.54 ms +- 449 us per loop (mean +- std. dev. of 7 runs, 1 loop each)
```

- [`integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.integers.html#numpy.random.Generator.integers "(numpyref에서)")는 이제 이산 균등 분포에서 정수 난수를 생성하는 표준 방법입니다. 이는 [`randint`](https://numpy.org/doc/2.5/reference/generated/numpy.random.randint.html#numpy.random.randint "(numpyref에서)")와 사용 중단된 [`random_integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_integers.html#numpy.random.random_integers "(numpyref에서)")를 모두 대체합니다.
- [`rand`](https://numpy.org/doc/2.5/reference/generated/numpy.random.rand.html#numpy.random.rand "(numpyref에서)")와 [`randn`](https://numpy.org/doc/2.5/reference/generated/numpy.random.randn.html#numpy.random.randn "(numpyref에서)") 메서드는 레거시 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")를 통해서만 사용할 수 있습니다.
- [`Generator.random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.random.html#numpy.random.Generator.random "(numpyref에서)")은 이제 부동소수점 난수를 생성하는 표준 방법이며, 모두 별칭이었던 [`RandomState.random_sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.random_sample.html#numpy.random.RandomState.random_sample "(numpyref에서)"), [`sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.sample.html#numpy.random.sample "(numpyref에서)"), [`ranf`](https://numpy.org/doc/2.5/reference/generated/numpy.random.ranf.html#numpy.random.ranf "(numpyref에서)")를 대체합니다. 이는 Python의 [`random.random`](../../../python/library/random.md#random.random "(in Python v3.15)")과 일치합니다.
- 모든 비트 제너레이터는 CTypes([`ctypes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64.ctypes.html#numpy.random.PCG64.ctypes "(numpyref에서)"))와 CFFI([`cffi`](https://numpy.org/doc/2.5/reference/generated/numpy.random.PCG64.cffi.html#numpy.random.PCG64.cffi "(numpyref에서)"))를 통해 배정밀도 실수, uint64, uint32를 만들 수 있습니다. 따라서 이 비트 제너레이터들을 numba에서 사용할 수 있습니다.
- 비트 제너레이터는 Cython을 통해 하위 프로젝트에서 사용할 수 있습니다.
- 모든 비트 제너레이터는 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")를 사용해 [시드 정수를 초기화된 상태로 변환](bit_generators/index.md#seeding-and-entropy)합니다.
- 선택적 `dtype` 인수는 `np.float32`나 `np.float64`를 받아, 일부 분포에서 단정밀도 또는 배정밀도 균등 난수를 만듭니다. [`integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.integers.html#numpy.random.Generator.integers "(numpyref에서)")는 부호 있는 정수나 부호 없는 정수 dtype이면 무엇이든 `dtype` 인수로 받습니다.

  - 균등 분포([`random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.random.html#numpy.random.Generator.random "(numpyref에서)")과 [`integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.integers.html#numpy.random.Generator.integers "(numpyref에서)"))
  - 정규 분포([`standard_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_normal.html#numpy.random.Generator.standard_normal "(numpyref에서)"))
  - 표준 감마 분포([`standard_gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_gamma.html#numpy.random.Generator.standard_gamma "(numpyref에서)"))
  - 표준 지수 분포([`standard_exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_exponential.html#numpy.random.Generator.standard_exponential "(numpyref에서)"))

```ipython
In [6]: rng = np.random.default_rng()

In [7]: rng.random(3, dtype=np.float64)
Out[7]: array([0.51180781, 0.58208051, 0.00456353])

In [8]: rng.random(3, dtype=np.float32)
Out[8]: array([0.47031724, 0.9303357 , 0.05423772], dtype=float32)

In [9]: rng.integers(0, 256, size=3, dtype=np.uint8)
Out[9]: array([219,  64,  46], dtype=uint8)
```

- 선택적 `out` 인수를 사용해 일부 분포에서 기존 배열을 채울 수 있습니다

  - 균등 분포([`random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.random.html#numpy.random.Generator.random "(numpyref에서)"))
  - 정규 분포([`standard_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_normal.html#numpy.random.Generator.standard_normal "(numpyref에서)"))
  - 표준 감마 분포([`standard_gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_gamma.html#numpy.random.Generator.standard_gamma "(numpyref에서)"))
  - 표준 지수 분포([`standard_exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_exponential.html#numpy.random.Generator.standard_exponential "(numpyref에서)"))

  이 덕분에 적합한 BitGenerator를 병렬로 사용하여 멀티스레딩으로 큰 배열을 청크 단위로 채울 수 있습니다.

```ipython
In [10]: rng = np.random.default_rng()

In [11]: existing = np.zeros(4)

In [12]: rng.random(out=existing[:2])
Out[12]: array([0.01463623, 0.36974515])

In [13]: print(existing)
[0.01463623 0.36974515 0.         0.        ]
```

- [`choice`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.choice.html#numpy.random.Generator.choice "(numpyref에서)"), [`permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permutation.html#numpy.random.Generator.permutation "(numpyref에서)"), [`shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.shuffle.html#numpy.random.Generator.shuffle "(numpyref에서)") 같은 메서드의 선택적 `axis` 인수는 다차원 배열에서 연산을 어느 축에 대해 수행할지 제어합니다.

```ipython
In [14]: rng = np.random.default_rng()

In [15]: a = np.arange(12).reshape((3, 4))

In [16]: a
Out[16]: 
array([[ 0,  1,  2,  3],
       [ 4,  5,  6,  7],
       [ 8,  9, 10, 11]])

In [17]: rng.choice(a, axis=1, size=5)
Out[17]: 
array([[ 1,  2,  3,  0,  0],
       [ 5,  6,  7,  4,  4],
       [ 9, 10, 11,  8,  8]])

In [18]: rng.shuffle(a, axis=1)        # Shuffle in-place

In [19]: a
Out[19]: 
array([[ 0,  3,  1,  2],
       [ 4,  7,  5,  6],
       [ 8, 11,  9, 10]])
```

- 복소 정규 분포에서 표본을 추출하는 메서드가 추가되었습니다(*complex_normal*)
