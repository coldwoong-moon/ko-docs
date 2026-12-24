<!-- 원문: https://numpy.org/doc/stable/reference/random/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 무작위 표본 추출

## 빠른 시작

[`numpy.random`](#module-numpy.random "numpy.random") 모듈은 다양한 확률 분포에서 표본을 추출할 수 있는 의사 난수 제너레이터(PRNG, 줄여서 RNG)를 구현합니다. 일반적으로 사용자는 [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")로 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 인스턴스를 만들고, 그 인스턴스의 여러 메서드를 호출해 다양한 분포에서 표본을 얻습니다.

```python
>>> import numpy as np
>>> rng = np.random.default_rng()
```

범위 \([0, 1)\)에 균일하게 분포하는 임의의 부동소수점 수 하나 생성:

```python
>>> rng.random()
0.06369197489564249  # may vary
```

단위 가우스 분포를 따르는 숫자 10개의 배열 생성:

```python
>>> rng.standard_normal(10)
array([-0.31018314, -1.8922078 , -0.3628523 , -0.63526532,  0.43181166,  # may vary
        0.51640373,  1.25693945,  0.07779185,  0.84090247, -2.13406828])
```

범위 \([0, 10)\)에 균일하게 분포하는 정수 5개의 배열 생성:

```python
>>> rng.integers(low=0, high=10, size=5)
array([8, 7, 6, 2, 0])  # may vary
```

우리의 RNG는 결정론적 시퀀스이며, 초기 상태를 도출하는 시드 정수를 지정하여 재현할 수 있습니다. 시드를 제공하지 않으면 기본적으로 [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")는 운영 체제의 비결정론적 데이터로 RNG의 시드를 설정하므로 매번 다른 숫자를 생성합니다. 의사 난수 시퀀스는 모든 실용적인 목적에서, 적어도 우리의 의사 난수가 애초에 적합했던 목적에서는 독립적입니다.

```python
>>> import numpy as np
>>> rng1 = np.random.default_rng()
>>> rng1.random()
0.6596288841243357  # may vary
>>> rng2 = np.random.default_rng()
>>> rng2.random()
0.11885628817151628  # may vary
```

경고

이 모듈에 구현된 의사 난수 제너레이터는 통계 모델링과 시뮬레이션용으로 설계되었습니다. 보안이나 암호화 목적에는 적합하지 않습니다. 그러한 용도에는 표준 라이브러리의 [`secrets`](../../../python/library/secrets.md#module-secrets "(in Python v3.15)") 모듈을 참고하세요.

시드는 큰 양의 정수여야 합니다. [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")는 어떤 크기의 양의 정수든 받을 수 있습니다. 시드가 다른 누구의 시드와도 다르도록 매우 크고 고유한 숫자를 사용하기를 권장합니다. 의도적으로 다른 사람의 결과를 재현하려고 *하는* 것이 아니라면, 이는 결과가 다른 사람의 결과와 통계적으로 독립이 되도록 하는 좋은 관행입니다. 그러한 시드 숫자를 얻는 편리한 방법은 [`secrets.randbits`](../../../python/library/secrets.md#secrets.randbits "(in Python v3.15)")를 사용해 임의의 128비트 정수를 얻는 것입니다.

```python
>>> import numpy as np
>>> import secrets
>>> secrets.randbits(128)
122807528840384100672342137672332424406  # may vary
>>> rng1 = np.random.default_rng(122807528840384100672342137672332424406)
>>> rng1.random()
0.5363922081269535
>>> rng2 = np.random.default_rng(122807528840384100672342137672332424406)
>>> rng2.random()
0.5363922081269535
```

특수한 상황에서 시드를 제어하는 고급 옵션은 [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")와 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")의 문서를 참고하세요.

[`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")와 관련 기반 구조는 NumPy 버전 1.17.0에서 도입되었습니다. 더 오래된 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")와 [`numpy.random`](#module-numpy.random "numpy.random")의 함수를 사용하는 코드가 아직 많이 있습니다. 현재 이를 제거할 계획은 없지만, 가능하면 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")로 전환하기를 권장합니다. 알고리즘이 더 빠르고 유연하며, 앞으로도 더 많이 개선될 것입니다. 대부분의 경우 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")는 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")를 대체하여 사용할 수 있습니다. 레거시 기반 구조에 대한 정보는 [레거시 난수 생성](legacy.md#legacy), 전환에 대한 정보는 [새로운 점과 달라진 점](new-or-different.md#new-or-different), 전환의 근거 일부는 NEP 19를 참고하세요.

## 설계

사용자는 주로 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 인스턴스와 상호작용합니다. 각 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 인스턴스는 핵심 RNG 알고리즘을 구현하는 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 인스턴스를 소유합니다. [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")의 책임은 제한적입니다. 상태를 관리하고, 무작위 배정밀도 실수와 무작위 부호 없는 32비트 및 64비트 값을 만드는 함수를 제공합니다.

[`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")는 비트 제너레이터가 제공하는 스트림을 받아 시뮬레이션된 정규 난수 값 같은 더 유용한 분포로 변환합니다. 이 구조 덕분에 코드를 거의 중복하지 않고 다른 비트 제너레이터를 사용할 수 있습니다.

NumPy는 서로 다른 RNG 알고리즘을 구현하는 여러 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 클래스를 구현합니다. [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")는 현재 [`PCG64`](bit_generators/pcg64.md#numpy.random.PCG64 "numpy.random.PCG64")를 기본 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")로 사용합니다. 이는 레거시 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")에서 사용하는 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937") 알고리즘보다 통계적 특성과 성능이 뛰어납니다. 지원하는 BitGenerator에 대한 자세한 내용은 [비트 제너레이터](bit_generators/index.md#random-bit-generators)를 참고하세요.

[`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")와 BitGenerator는 내부적으로 시드를 RNG 상태로 변환하는 일을 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")에 위임합니다. [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")는 사용자의 입력과 각 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 알고리즘의 내부 구현 세부 사항 사이를 중개하는 정교한 알고리즘을 구현하며, 각 알고리즘은 상태에 서로 다른 양의 비트를 요구할 수 있습니다. 중요한 점은 임의 크기의 정수와 그러한 정수의 임의 시퀀스를 함께 섞어 RNG 상태로 만들 수 있다는 것입니다. 이는 [병렬 RNG 스트림을 위한 유연한 패턴](parallel.md#seedsequence-spawn)을 구성하는 데 유용한 기본 요소입니다.

하위 호환성을 위해 레거시 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState") 클래스를 계속 유지합니다. 이 클래스는 기본적으로 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937") 알고리즘을 계속 사용하며, 이전 시드는 계속 같은 결과를 재현합니다. 편의 [numpy.random의 함수](legacy.md#functions-in-numpy-random)는 여전히 단일 전역 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState") 인스턴스의 메서드에 대한 별칭입니다. 전체 세부 사항은 [레거시 난수 생성](legacy.md#legacy)를 참고하세요. [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")와 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")의 자세한 비교는 [새로운 점과 달라진 점](new-or-different.md#new-or-different)를 참고하세요.

### 병렬 생성

포함된 제너레이터는 다음과 같은 여러 방법으로 병렬 분산 애플리케이션에서 사용할 수 있습니다.

- [SeedSequence 스폰](parallel.md#seedsequence-spawn)
- [정수 시드의 시퀀스](parallel.md#sequence-of-seeds)
- [독립적인 스트림](parallel.md#independent-streams)
- [BitGenerator 상태 점프](parallel.md#parallel-jumped)

병렬성의 규모가 매우 큰 사용자는 [PCG64를 PCG64DXSM으로 업그레이드](upgrading-pcg64.md#upgrading-pcg64)를 참고하는 것이 좋습니다.

## 개념

- [난수 `Generator`](generator.md)
- [레거시 Generator(RandomState)](legacy.md)
- [비트 제너레이터](bit_generators/index.md)
- [시드 설정과 엔트로피](bit_generators/index.md#seeding-and-entropy)
- [PCG64를 PCG64DXSM으로 업그레이드](upgrading-pcg64.md)
- [호환성 정책](compatibility.md)

## 기능

- [병렬 애플리케이션](parallel.md)
  - [`SeedSequence` 스폰](parallel.md#seedsequence-spawning)
  - [정수 시드의 시퀀스](parallel.md#sequence-of-integer-seeds)
  - [독립적인 스트림](parallel.md#independent-streams)
  - [BitGenerator 상태 점프](parallel.md#jumping-the-bitgenerator-state)
- [멀티스레드 생성](multithreading.md)
- [새로운 점과 달라진 점](new-or-different.md)
- [성능 비교](performance.md)
  - [권장 사항](performance.md#recommendation)
  - [시간 측정](performance.md#timings)
  - [운영 체제별 성능](performance.md#performance-on-different-operating-systems)
- [C API](c-api.md)
  - [`bitgen_t`](c-api.md#c.bitgen_t)
  - [`random_standard_uniform`](c-api.md#c.random_standard_uniform)
  - [`random_standard_uniform_fill`](c-api.md#c.random_standard_uniform_fill)
  - [`random_standard_exponential`](c-api.md#c.random_standard_exponential)
  - [`random_standard_exponential_fill`](c-api.md#c.random_standard_exponential_fill)
  - [`random_standard_exponential_inv_fill`](c-api.md#c.random_standard_exponential_inv_fill)
  - [`random_standard_normal`](c-api.md#c.random_standard_normal)
  - [`random_standard_normal_fill`](c-api.md#c.random_standard_normal_fill)
  - [`random_standard_normal_fill_f`](c-api.md#c.random_standard_normal_fill_f)
  - [`random_standard_gamma`](c-api.md#c.random_standard_gamma)
  - [`random_standard_uniform_f`](c-api.md#c.random_standard_uniform_f)
  - [`random_standard_uniform_fill_f`](c-api.md#c.random_standard_uniform_fill_f)
  - [`random_standard_exponential_f`](c-api.md#c.random_standard_exponential_f)
  - [`random_standard_exponential_fill_f`](c-api.md#c.random_standard_exponential_fill_f)
  - [`random_standard_exponential_inv_fill_f`](c-api.md#c.random_standard_exponential_inv_fill_f)
  - [`random_standard_normal_f`](c-api.md#c.random_standard_normal_f)
  - [`random_standard_gamma_f`](c-api.md#c.random_standard_gamma_f)
  - [`random_normal`](c-api.md#c.random_normal)
  - [`random_gamma`](c-api.md#c.random_gamma)
  - [`random_gamma_f`](c-api.md#c.random_gamma_f)
  - [`random_exponential`](c-api.md#c.random_exponential)
  - [`random_uniform`](c-api.md#c.random_uniform)
  - [`random_beta`](c-api.md#c.random_beta)
  - [`random_chisquare`](c-api.md#c.random_chisquare)
  - [`random_f`](c-api.md#c.random_f)
  - [`random_standard_cauchy`](c-api.md#c.random_standard_cauchy)
  - [`random_pareto`](c-api.md#c.random_pareto)
  - [`random_weibull`](c-api.md#c.random_weibull)
  - [`random_power`](c-api.md#c.random_power)
  - [`random_laplace`](c-api.md#c.random_laplace)
  - [`random_gumbel`](c-api.md#c.random_gumbel)
  - [`random_logistic`](c-api.md#c.random_logistic)
  - [`random_lognormal`](c-api.md#c.random_lognormal)
  - [`random_rayleigh`](c-api.md#c.random_rayleigh)
  - [`random_standard_t`](c-api.md#c.random_standard_t)
  - [`random_noncentral_chisquare`](c-api.md#c.random_noncentral_chisquare)
  - [`random_noncentral_f`](c-api.md#c.random_noncentral_f)
  - [`random_wald`](c-api.md#c.random_wald)
  - [`random_vonmises`](c-api.md#c.random_vonmises)
  - [`random_triangular`](c-api.md#c.random_triangular)
  - [`random_poisson`](c-api.md#c.random_poisson)
  - [`random_negative_binomial`](c-api.md#c.random_negative_binomial)
  - [`binomial_t`](c-api.md#c.binomial_t)
  - [`random_binomial`](c-api.md#c.random_binomial)
  - [`random_logseries`](c-api.md#c.random_logseries)
  - [`random_geometric_search`](c-api.md#c.random_geometric_search)
  - [`random_geometric_inversion`](c-api.md#c.random_geometric_inversion)
  - [`random_geometric`](c-api.md#c.random_geometric)
  - [`random_zipf`](c-api.md#c.random_zipf)
  - [`random_hypergeometric`](c-api.md#c.random_hypergeometric)
  - [`random_interval`](c-api.md#c.random_interval)
  - [`random_multinomial`](c-api.md#c.random_multinomial)
  - [`random_multivariate_hypergeometric_count`](c-api.md#c.random_multivariate_hypergeometric_count)
  - [`random_multivariate_hypergeometric_marginals`](c-api.md#c.random_multivariate_hypergeometric_marginals)
  - [`random_positive_int64`](c-api.md#c.random_positive_int64)
  - [`random_positive_int32`](c-api.md#c.random_positive_int32)
  - [`random_positive_int`](c-api.md#c.random_positive_int)
  - [`random_uint`](c-api.md#c.random_uint)
  - [`random_bounded_uint64`](c-api.md#c.random_bounded_uint64)
- [Numba, Cython, CFFI 사용 예제](extending.md)
  - [Numba](extending.md#numba)
  - [Cython](extending.md#cython)
  - [CFFI](extending.md#id2)
  - [새 BitGenerator](extending.md#new-bitgenerators)
  - [예제](extending.md#examples)

### Generator와 BitGenerator의 원래 출처

이 패키지는 NumPy와 독립적으로 개발되었으며 버전 1.17.0에서 통합되었습니다. 원래 저장소는 <https://github.com/bashtage/randomgen> 에 있습니다.
