<!-- 원문: https://numpy.org/doc/stable/reference/random/generator.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 난수 `Generator`

[`Generator`](#numpy.random.Generator "numpy.random.Generator")는 폭넓은 분포에 대한 접근을 제공하며 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")의 대체품 역할을 합니다. 둘의 주된 차이점은 [`Generator`](#numpy.random.Generator "numpy.random.Generator")가 상태를 관리하고 무작위 비트를 생성하는 추가적인 BitGenerator에 의존하며, 그 비트가 유용한 분포의 난수 값으로 변환된다는 것입니다. [`Generator`](#numpy.random.Generator "numpy.random.Generator")가 사용하는 기본 BitGenerator는 [`PCG64`](bit_generators/pcg64.md#numpy.random.PCG64 "numpy.random.PCG64")입니다. 인스턴스화한 BitGenerator를 [`Generator`](#numpy.random.Generator "numpy.random.Generator")에 전달하여 BitGenerator를 변경할 수 있습니다.

**numpy.random.default_rng(*seed=None*)**
  기본 BitGenerator(PCG64)로 새 Generator를 생성합니다.

  **매개변수:**
    **seed{None, int, array_like[ints], SeedSequence, BitGenerator, Generator, RandomState}, 선택 사항**
      [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")를 초기화할 시드입니다. None이면 예측할 수 없는 새로운 엔트로피를 OS에서 가져옵니다. `int`나 `array_like[ints]`를 전달할 때는 모든 값이 음이 아니어야 하며, 이 값들은 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")에 전달되어 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")의 초기 상태를 도출합니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)") 인스턴스를 전달할 수도 있습니다. 또한 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")를 전달하면 [`Generator`](#numpy.random.Generator "numpy.random.Generator")로 감쌉니다. [`Generator`](#numpy.random.Generator "numpy.random.Generator")를 전달하면 변경 없이 그대로 반환합니다. 레거시 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState") 인스턴스를 전달하면 [`Generator`](#numpy.random.Generator "numpy.random.Generator")로 변환합니다.

  **반환값:**
    **Generator**
      초기화된 제너레이터 객체입니다.

  참고 사항

  `seed`가 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")나 [`Generator`](#numpy.random.Generator "numpy.random.Generator")가 아니면 새 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")가 인스턴스화됩니다. 이 함수는 기본 전역 인스턴스를 관리하지 않습니다.

  시드 설정에 대한 자세한 내용은 [시드 설정과 엔트로피](bit_generators/index.md#seeding-and-entropy)를 참고하세요.

  예제

  [`default_rng`](#numpy.random.default_rng "numpy.random.default_rng")는 난수 클래스 [`Generator`](#numpy.random.Generator "numpy.random.Generator")의 권장 생성자입니다. 다음은 [`default_rng`](#numpy.random.default_rng "numpy.random.default_rng")와 [`Generator`](#numpy.random.Generator "numpy.random.Generator") 클래스를 사용해 난수 제너레이터를 생성하는 여러 방법입니다.

  다음은 [`default_rng`](#numpy.random.default_rng "numpy.random.default_rng")를 사용해 무작위 부동소수점 수를 생성합니다.

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng(12345)
  >>> print(rng)
  Generator(PCG64)
  >>> rfloat = rng.random()
  >>> rfloat
  0.22733602246716966
  >>> type(rfloat)
  <class 'float'>
  ```

  다음은 [`default_rng`](#numpy.random.default_rng "numpy.random.default_rng")를 사용해 0(포함)과 10(제외) 사이의 무작위 정수 3개를 생성합니다.

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng(12345)
  >>> rints = rng.integers(low=0, high=10, size=3)
  >>> rints
  array([6, 2, 7])
  >>> type(rints[0])
  <class 'numpy.int64'>
  ```

  다음은 결과를 재현할 수 있도록 시드를 지정합니다.

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng(seed=42)
  >>> print(rng)
  Generator(PCG64)
  >>> arr1 = rng.random((3, 3))
  >>> arr1
  array([[0.77395605, 0.43887844, 0.85859792],
         [0.69736803, 0.09417735, 0.97562235],
         [0.7611397 , 0.78606431, 0.12811363]])
  ```

  Python 인터프리터를 종료했다가 다시 시작하면 같은 난수가 다시 생성되는 것을 볼 수 있습니다.

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng(seed=42)
  >>> arr2 = rng.random((3, 3))
  >>> arr2
  array([[0.77395605, 0.43887844, 0.85859792],
         [0.69736803, 0.09417735, 0.97562235],
         [0.7611397 , 0.78606431, 0.12811363]])
  ```

**class numpy.random.Generator(*bit_generator*)**
  BitGenerator의 컨테이너입니다.

  [`Generator`](#numpy.random.Generator "numpy.random.Generator")는 다양한 확률 분포에서 추출한 난수를 생성하는 여러 메서드를 제공합니다. 각 메서드는 분포별 인수 외에 기본값이 `None`인 키워드 인수 *size*를 받습니다. *size*가 `None`이면 값 하나가 생성되어 반환됩니다. *size*가 정수이면 생성된 값으로 채워진 1차원 배열이 반환됩니다. *size*가 튜플이면 그 형상을 가진 배열이 채워져 반환됩니다.

  [`numpy.random.default_rng`](#numpy.random.default_rng "numpy.random.default_rng") 함수는 numpy의 기본 `BitGenerator`로 [`Generator`](#numpy.random.Generator "numpy.random.Generator")를 인스턴스화합니다.

  **호환성을 보장하지 않음**

  [`Generator`](#numpy.random.Generator "numpy.random.Generator")는 버전 호환성을 보장하지 않습니다. 특히 더 나은 알고리즘이 발전함에 따라 비트 스트림이 바뀔 수 있습니다.

  **매개변수:**
    **bit_generatorBitGenerator**
      핵심 제너레이터로 사용할 BitGenerator입니다.

  더 보기

  **[`default_rng`](#numpy.random.default_rng "numpy.random.default_rng")**
    [`Generator`](#numpy.random.Generator "numpy.random.Generator")의 권장 생성자입니다.

  참고 사항

  Python 표준 라이브러리 모듈 [`random`](../../../python/library/random.md#module-random "(in Python v3.15)")에는 [`Generator`](#numpy.random.Generator "numpy.random.Generator")에서 사용할 수 있는 것과 비슷한 여러 메서드를 가진 의사 난수 제너레이터가 있습니다. 이 모듈은 메르센 트위스터를 사용하며, 이 비트 제너레이터는 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")로 접근할 수 있습니다. [`Generator`](#numpy.random.Generator "numpy.random.Generator")는 NumPy를 인식할 뿐만 아니라 선택할 수 있는 확률 분포를 훨씬 많이 제공한다는 장점이 있습니다.

  예제

  ```python
  >>> from numpy.random import Generator, PCG64
  >>> rng = Generator(PCG64())
  >>> rng.standard_normal()
  -0.203  # random
  ```

## BitGenerator 접근과 스폰

|  |  |
| --- | --- |
| [`bit_generator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.bit_generator.html#numpy.random.Generator.bit_generator "(numpyref에서)") | 제너레이터가 사용하는 비트 제너레이터 인스턴스를 가져옵니다 |
| [`spawn`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.spawn.html#numpy.random.Generator.spawn "(numpyref에서)")(n_children) | 독립적인 새 자식 제너레이터를 만듭니다. |

## 단순 무작위 데이터

|  |  |
| --- | --- |
| [`integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.integers.html#numpy.random.Generator.integers "(numpyref에서)")(low[, high, size, dtype, endpoint]) | *low*(포함)부터 *high*(제외)까지, 또는 endpoint=True이면 *low*(포함)부터 *high*(포함)까지의 무작위 정수를 반환합니다. |
| [`random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.random.html#numpy.random.Generator.random "(numpyref에서)")([size, dtype, out]) | 반열린 구간 [0.0, 1.0)의 무작위 부동소수점 수를 반환합니다. |
| [`choice`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.choice.html#numpy.random.Generator.choice "(numpyref에서)")(a[, size, replace, p, axis, shuffle]) | 주어진 배열에서 무작위 표본을 생성합니다 |
| [`bytes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.bytes.html#numpy.random.Generator.bytes "(numpyref에서)")(length) | 무작위 바이트를 반환합니다. |

## 순열

시퀀스를 무작위로 섞는 메서드는 다음과 같습니다

|  |  |
| --- | --- |
| [`shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.shuffle.html#numpy.random.Generator.shuffle "(numpyref에서)")(x[, axis]) | 배열이나 시퀀스의 내용을 섞어 제자리에서 수정합니다. |
| [`permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permutation.html#numpy.random.Generator.permutation "(numpyref에서)")(x[, axis]) | 시퀀스를 무작위로 섞거나, 섞인 범위를 반환합니다. |
| [`permuted`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permuted.html#numpy.random.Generator.permuted "(numpyref에서)")(x[, axis, out]) | 축 *axis*를 따라 *x*를 무작위로 섞습니다. |

다음 표는 메서드들의 동작을 요약합니다.

| 메서드 | 사본/제자리 | 축 처리 |
| --- | --- | --- |
| shuffle | 제자리 | 1차원처럼 처리 |
| permutation | copy | 1차원처럼 처리 |
| permuted | 둘 다 가능(제자리는 ‘out’ 사용) | 축별로 독립 |

다음 하위 절에서 차이점을 더 자세히 설명합니다.

### 제자리와 사본

[`Generator.shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.shuffle.html#numpy.random.Generator.shuffle "(numpyref에서)")과 [`Generator.permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permutation.html#numpy.random.Generator.permutation "(numpyref에서)")의 주된 차이점은 [`Generator.shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.shuffle.html#numpy.random.Generator.shuffle "(numpyref에서)")은 제자리에서 동작하고 [`Generator.permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permutation.html#numpy.random.Generator.permutation "(numpyref에서)")은 사본을 반환한다는 것입니다.

기본적으로 [`Generator.permuted`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permuted.html#numpy.random.Generator.permuted "(numpyref에서)")는 사본을 반환합니다. [`Generator.permuted`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permuted.html#numpy.random.Generator.permuted "(numpyref에서)")로 제자리에서 연산하려면 같은 배열을 첫 번째 인수로 전달하는 *동시에* `out` 매개변수의 값으로도 전달하세요. 예를 들면 다음과 같습니다.

```python
>>> import numpy as np
>>> rng = np.random.default_rng()
>>> x = np.arange(0, 15).reshape(3, 5)
>>> x
array([[ 0,  1,  2,  3,  4],
       [ 5,  6,  7,  8,  9],
       [10, 11, 12, 13, 14]])
>>> y = rng.permuted(x, axis=1, out=x)
>>> x
array([[ 1,  0,  2,  4,  3],  # random
       [ 6,  7,  8,  9,  5],
       [10, 14, 11, 13, 12]])
```

`out`이 주어지면 반환 값은 `out`입니다:

```python
>>> y is x
True
```

### `axis` 매개변수 처리

이 메서드들의 중요한 차이점은 `axis` 매개변수를 처리하는 방식입니다. [`Generator.shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.shuffle.html#numpy.random.Generator.shuffle "(numpyref에서)")과 [`Generator.permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permutation.html#numpy.random.Generator.permutation "(numpyref에서)")은 모두 입력을 1차원 시퀀스로 취급하며, `axis` 매개변수는 입력 배열의 어느 차원을 시퀀스로 사용할지 결정합니다. 2차원 배열의 경우 `axis=0`은 사실상 배열의 행을 재배열하고, `axis=1`은 열을 재배열합니다. 예를 들면 다음과 같습니다

```python
>>> import numpy as np
>>> rng = np.random.default_rng()
>>> x = np.arange(0, 15).reshape(3, 5)
>>> x
array([[ 0,  1,  2,  3,  4],
       [ 5,  6,  7,  8,  9],
       [10, 11, 12, 13, 14]])
>>> rng.permutation(x, axis=1)
array([[ 1,  3,  2,  0,  4],  # random
       [ 6,  8,  7,  5,  9],
       [11, 13, 12, 10, 14]])
```

열이 “통째로” 재배열되었다는 점에 유의하세요. 각 열 안의 값은 바뀌지 않았습니다.

[`Generator.permuted`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permuted.html#numpy.random.Generator.permuted "(numpyref에서)") 메서드는 [`numpy.sort`](https://numpy.org/doc/2.5/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")가 `axis` 매개변수를 취급하는 방식과 비슷하게 이를 취급합니다. 주어진 축을 따르는 각 슬라이스는 서로 독립적으로 섞입니다. 다음 [`Generator.permuted`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permuted.html#numpy.random.Generator.permuted "(numpyref에서)") 사용 예제를 위의 [`Generator.permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permutation.html#numpy.random.Generator.permutation "(numpyref에서)") 예제와 비교해 보세요.

```python
>>> import numpy as np
>>> rng = np.random.default_rng()
>>> rng.permuted(x, axis=1)
array([[ 1,  0,  2,  4,  3],  # random
       [ 5,  7,  6,  9,  8],
       [10, 14, 12, 13, 11]])
```

이 예제에서는 각 행 안의 값(즉 `axis=1`을 따르는 값)이 독립적으로 섞였습니다. 이는 열을 “통째로” 섞은 것이 아닙니다.

### NumPy가 아닌 시퀀스 섞기

[`Generator.shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.shuffle.html#numpy.random.Generator.shuffle "(numpyref에서)")은 NumPy가 아닌 시퀀스에서도 동작합니다. 즉 NumPy 배열이 아닌 시퀀스를 받으면 그 시퀀스를 제자리에서 섞습니다.

```python
>>> import numpy as np
>>> rng = np.random.default_rng()
>>> a = ['A', 'B', 'C', 'D', 'E']
>>> rng.shuffle(a)  # shuffle the list in-place
>>> a
['B', 'D', 'A', 'E', 'C']  # random
```

## 분포

|  |  |
| --- | --- |
| [`beta`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.beta.html#numpy.random.Generator.beta "(numpyref에서)")(a, b[, size]) | 베타 분포에서 표본을 추출합니다. |
| [`binomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.binomial.html#numpy.random.Generator.binomial "(numpyref에서)")(n, p[, size]) | 이항 분포에서 표본을 추출합니다. |
| [`chisquare`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.chisquare.html#numpy.random.Generator.chisquare "(numpyref에서)")(df[, size]) | 카이제곱 분포에서 표본을 추출합니다. |
| [`dirichlet`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.dirichlet.html#numpy.random.Generator.dirichlet "(numpyref에서)")(alpha[, size]) | 디리클레 분포에서 표본을 추출합니다. |
| [`exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.exponential.html#numpy.random.Generator.exponential "(numpyref에서)")([scale, size]) | 지수 분포에서 표본을 추출합니다. |
| [`f`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.f.html#numpy.random.Generator.f "(numpyref에서)")(dfnum, dfden[, size]) | F 분포에서 표본을 추출합니다. |
| [`gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.gamma.html#numpy.random.Generator.gamma "(numpyref에서)")(shape[, scale, size]) | 감마 분포에서 표본을 추출합니다. |
| [`geometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.geometric.html#numpy.random.Generator.geometric "(numpyref에서)")(p[, size]) | 기하 분포에서 표본을 추출합니다. |
| [`gumbel`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.gumbel.html#numpy.random.Generator.gumbel "(numpyref에서)")([loc, scale, size]) | 검벨(Gumbel) 분포에서 표본을 추출합니다. |
| [`hypergeometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.hypergeometric.html#numpy.random.Generator.hypergeometric "(numpyref에서)")(ngood, nbad, nsample[, size]) | 초기하 분포에서 표본을 추출합니다. |
| [`laplace`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.laplace.html#numpy.random.Generator.laplace "(numpyref에서)")([loc, scale, size]) | 지정한 위치(또는 평균)와 척도(감쇠)를 갖는 라플라스 분포(이중 지수 분포)에서 표본을 추출합니다. |
| [`logistic`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.logistic.html#numpy.random.Generator.logistic "(numpyref에서)")([loc, scale, size]) | 로지스틱 분포에서 표본을 추출합니다. |
| [`lognormal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.lognormal.html#numpy.random.Generator.lognormal "(numpyref에서)")([mean, sigma, size]) | 로그 정규 분포에서 표본을 추출합니다. |
| [`logseries`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.logseries.html#numpy.random.Generator.logseries "(numpyref에서)")(p[, size]) | 로그 급수 분포에서 표본을 추출합니다. |
| [`multinomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.multinomial.html#numpy.random.Generator.multinomial "(numpyref에서)")(n, pvals[, size]) | 다항 분포에서 표본을 추출합니다. |
| [`multivariate_hypergeometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.multivariate_hypergeometric.html#numpy.random.Generator.multivariate_hypergeometric "(numpyref에서)")(colors, nsample) | 다변량 초기하 분포에서 변량을 생성합니다. |
| [`multivariate_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.multivariate_normal.html#numpy.random.Generator.multivariate_normal "(numpyref에서)")(mean, cov[, size, ...]) | 다변량 정규 분포에서 무작위 표본을 추출합니다. |
| [`negative_binomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.negative_binomial.html#numpy.random.Generator.negative_binomial "(numpyref에서)")(n, p[, size]) | 음이항 분포에서 표본을 추출합니다. |
| [`noncentral_chisquare`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.noncentral_chisquare.html#numpy.random.Generator.noncentral_chisquare "(numpyref에서)")(df, nonc[, size]) | 비중심 카이제곱 분포에서 표본을 추출합니다. |
| [`noncentral_f`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.noncentral_f.html#numpy.random.Generator.noncentral_f "(numpyref에서)")(dfnum, dfden, nonc[, size]) | 비중심 F 분포에서 표본을 추출합니다. |
| [`normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.normal.html#numpy.random.Generator.normal "(numpyref에서)")([loc, scale, size]) | 정규(가우시안) 분포에서 무작위 표본을 추출합니다. |
| [`pareto`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.pareto.html#numpy.random.Generator.pareto "(numpyref에서)")(a[, size]) | 지정한 형상을 갖는 파레토 II(로맥스라고도 함) 분포에서 표본을 추출합니다. |
| [`poisson`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.poisson.html#numpy.random.Generator.poisson "(numpyref에서)")([lam, size]) | 푸아송 분포에서 표본을 추출합니다. |
| [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.power.html#numpy.random.Generator.power "(numpyref에서)")(a[, size]) | 양의 지수 a - 1을 갖는 거듭제곱 분포에서 [0, 1] 범위의 표본을 추출합니다. |
| [`rayleigh`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.rayleigh.html#numpy.random.Generator.rayleigh "(numpyref에서)")([scale, size]) | 레일리 분포에서 표본을 추출합니다. |
| [`standard_cauchy`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_cauchy.html#numpy.random.Generator.standard_cauchy "(numpyref에서)")([size]) | 최빈값 = 0인 표준 코시 분포에서 표본을 추출합니다. |
| [`standard_exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_exponential.html#numpy.random.Generator.standard_exponential "(numpyref에서)")([size, dtype, method, out]) | 표준 지수 분포에서 표본을 추출합니다. |
| [`standard_gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_gamma.html#numpy.random.Generator.standard_gamma "(numpyref에서)")(shape[, size, dtype, out]) | 표준 감마 분포에서 표본을 추출합니다. |
| [`standard_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_normal.html#numpy.random.Generator.standard_normal "(numpyref에서)")([size, dtype, out]) | 표준 정규 분포(평균=0, 표준편차=1)에서 표본을 추출합니다. |
| [`standard_t`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.standard_t.html#numpy.random.Generator.standard_t "(numpyref에서)")(df[, size]) | 자유도가 *df*인 표준 스튜던트 t 분포에서 표본을 추출합니다. |
| [`triangular`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.triangular.html#numpy.random.Generator.triangular "(numpyref에서)")(left, mode, right[, size]) | 구간 `[left, right]`에 걸친 삼각 분포에서 표본을 추출합니다. |
| [`uniform`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.uniform.html#numpy.random.Generator.uniform "(numpyref에서)")([low, high, size]) | 균등 분포에서 표본을 추출합니다. |
| [`vonmises`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.vonmises.html#numpy.random.Generator.vonmises "(numpyref에서)")(mu, kappa[, size]) | 폰 미제스 분포에서 표본을 추출합니다. |
| [`wald`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.wald.html#numpy.random.Generator.wald "(numpyref에서)")(mean, scale[, size]) | 발트(Wald) 분포(역가우시안 분포)에서 표본을 추출합니다. |
| [`weibull`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.weibull.html#numpy.random.Generator.weibull "(numpyref에서)")(a[, size]) | 베이불 분포에서 표본을 추출합니다. |
| [`zipf`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.zipf.html#numpy.random.Generator.zipf "(numpyref에서)")(a[, size]) | 지프(Zipf) 분포에서 표본을 추출합니다. |
