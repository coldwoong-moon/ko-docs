<!-- 원문: https://numpy.org/doc/stable/reference/random/legacy.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 레거시 난수 생성

[`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")는 레거시 제너레이터에 대한 접근을 제공합니다. 이 제너레이터는 동결된 것으로 간주되며 더 이상 개선되지 않습니다. NumPy v1.16의 최종 포인트 릴리스와 같은 값을 만드는 것이 보장됩니다. 이 값들은 모두 Box-Muller 정규 난수나 역 CDF 지수 난수 또는 감마 난수에 의존합니다. 이 클래스는 이전 버전의 NumPy가 만들었을 난수와 동일한 난수가 반드시 필요한 경우에만 사용해야 합니다.

[`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")는 Box-Muller 정규 난수를 사용할 때 필요한 추가 정보를 상태에 더합니다. 이 난수는 쌍으로 만들어지기 때문입니다. 상태에 접근할 때는 이러한 추가 값이 저장되도록 기반 비트 제너레이터의 *state*가 아니라 [`RandomState.get_state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.get_state.html#numpy.random.RandomState.get_state "(numpyref에서)")를 사용하는 것이 중요합니다.

[`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")와 별개로 사용할 수 있도록 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937") BitGenerator를 제공하지만, 기본 시드 설정에는 레거시 시드 설정 알고리즘이 아니라 [`SeedSequence`](https://numpy.org/doc/2.5/reference/generated/numpy.random.SeedSequence.html#numpy.random.SeedSequence "(numpyref에서)")를 사용한다는 점에 유의하세요. [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")는 레거시 시드 설정 알고리즘을 사용합니다. 레거시 시드 설정 알고리즘을 사용하는 메서드는 현재 비공개인데, 이를 사용하는 주된 이유가 단지 [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")를 구현하기 위해서이기 때문입니다. 그러나 [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")의 상태를 사용해 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")의 상태를 재설정할 수 있습니다.

```python
from numpy.random import MT19937
from numpy.random import RandomState

rs = RandomState(12345)
mt19937 = MT19937()
mt19937.state = rs.get_state()
rs2 = RandomState(mt19937)

# Same output
rs.standard_normal()
rs2.standard_normal()

rs.random()
rs2.random()

rs.standard_exponential()
rs2.standard_exponential()
```

**class numpy.random.RandomState(*seed=None*)**
  느린 메르센 트위스터 의사 난수 제너레이터의 컨테이너입니다. 대신 다른 BitGenerator를 Generator 컨테이너와 함께 사용하는 것을 고려하세요.

  [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")와 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")는 다양한 확률 분포에서 추출한 난수를 생성하는 여러 메서드를 제공합니다. 각 메서드는 분포별 인수 외에 기본값이 `None`인 키워드 인수 *size*를 받습니다. *size*가 `None`이면 값 하나가 생성되어 반환됩니다. *size*가 정수이면 생성된 값으로 채워진 1차원 배열이 반환됩니다. *size*가 튜플이면 그 형상을 가진 배열이 채워져 반환됩니다.

  **호환성 보장**

  고정된 비트 제너레이터에 고정된 시드를 사용하고 같은 매개변수로 고정된 순서의 ‘RandomState’ 메서드 호출을 수행하면, 값이 잘못되었던 경우를 제외하고 반올림 오차 범위 안에서 항상 같은 결과가 만들어집니다. [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")는 사실상 동결되었으며 Numpy 내부의 변경으로 필요한 업데이트만 받습니다. 알고리즘 개선을 포함한 더 실질적인 변경은 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")에서만 이루어집니다.

  **매개변수:**
    **seed : {None, int, array_like, BitGenerator}, 선택 사항**
      의사 난수 제너레이터를 초기화하는 데 사용하는 무작위 시드 또는 인스턴스화된 BitGenerator입니다. 정수나 배열이면 MT19937 BitGenerator의 시드로 사용됩니다. 값은 0 이상 2**32 - 1 이하의 정수, 그러한 정수의 배열(또는 다른 시퀀스), 또는 `None`(기본값)일 수 있습니다. [`seed`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.seed.html#numpy.random.RandomState.seed "(numpyref에서)")가 `None`이면 [`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937") BitGenerator는 사용할 수 있는 경우 `/dev/urandom`(또는 Windows의 해당 기능)에서 데이터를 읽어 초기화되고, 그렇지 않으면 시계로부터 시드가 설정됩니다.

  더 보기

  **[`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")**

  **[`MT19937`](bit_generators/mt19937.md#numpy.random.MT19937 "numpy.random.MT19937")**

  **[`numpy.random.BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")**

  참고 사항

  Python 표준 라이브러리 모듈 “random”에도 [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")에서 사용할 수 있는 것과 비슷한 여러 메서드를 가진 메르센 트위스터 의사 난수 제너레이터가 있습니다. [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")는 NumPy를 인식할 뿐만 아니라 선택할 수 있는 확률 분포를 훨씬 많이 제공한다는 장점이 있습니다.

## 시드 설정과 상태

|  |  |
| --- | --- |
| [`get_state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.get_state.html#numpy.random.RandomState.get_state "(numpyref에서)")([legacy]) | 제너레이터의 내부 상태를 나타내는 튜플을 반환합니다. |
| [`set_state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.set_state.html#numpy.random.RandomState.set_state "(numpyref에서)")(state) | 튜플로 제너레이터의 내부 상태를 설정합니다. |
| [`seed`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.seed.html#numpy.random.RandomState.seed "(numpyref에서)")([seed]) | 레거시 MT19937 BitGenerator의 시드를 다시 설정합니다 |

## 단순 무작위 데이터

|  |  |
| --- | --- |
| [`rand`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.rand.html#numpy.random.RandomState.rand "(numpyref에서)")(d0, d1, ..., dn) | 주어진 형상의 난수 값을 만듭니다. |
| [`randn`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.randn.html#numpy.random.RandomState.randn "(numpyref에서)")(d0, d1, ..., dn) | "표준 정규" 분포에서 추출한 표본 하나(또는 여러 개)를 반환합니다. |
| [`randint`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.randint.html#numpy.random.RandomState.randint "(numpyref에서)")(low[, high, size, dtype]) | *low*(포함)부터 *high*(제외)까지의 무작위 정수를 반환합니다. |
| [`random_integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.random_integers.html#numpy.random.RandomState.random_integers "(numpyref에서)")(low[, high, size]) | *low*와 *high* 사이(양 끝 포함)의 [`numpy.int_`](../arrays.scalars.md#numpy.int_ "numpy.int_") 타입 무작위 정수를 반환합니다. |
| [`random_sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.random_sample.html#numpy.random.RandomState.random_sample "(numpyref에서)")([size]) | 반열린 구간 [0.0, 1.0)의 무작위 부동소수점 수를 반환합니다. |
| [`choice`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.choice.html#numpy.random.RandomState.choice "(numpyref에서)")(a[, size, replace, p]) | 주어진 1차원 배열에서 무작위 표본을 생성합니다 |
| [`bytes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.bytes.html#numpy.random.RandomState.bytes "(numpyref에서)")(length) | 무작위 바이트를 반환합니다. |

## 순열

|  |  |
| --- | --- |
| [`shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.shuffle.html#numpy.random.RandomState.shuffle "(numpyref에서)")(x) | 시퀀스의 내용을 섞어 제자리에서 수정합니다. |
| [`permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.permutation.html#numpy.random.RandomState.permutation "(numpyref에서)")(x) | 시퀀스를 무작위로 섞거나, 섞인 범위를 반환합니다. |

## 분포

|  |  |
| --- | --- |
| [`beta`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.beta.html#numpy.random.RandomState.beta "(numpyref에서)")(a, b[, size]) | 베타 분포에서 표본을 추출합니다. |
| [`binomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.binomial.html#numpy.random.RandomState.binomial "(numpyref에서)")(n, p[, size]) | 이항 분포에서 표본을 추출합니다. |
| [`chisquare`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.chisquare.html#numpy.random.RandomState.chisquare "(numpyref에서)")(df[, size]) | 카이제곱 분포에서 표본을 추출합니다. |
| [`dirichlet`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.dirichlet.html#numpy.random.RandomState.dirichlet "(numpyref에서)")(alpha[, size]) | 디리클레 분포에서 표본을 추출합니다. |
| [`exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.exponential.html#numpy.random.RandomState.exponential "(numpyref에서)")([scale, size]) | 지수 분포에서 표본을 추출합니다. |
| [`f`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.f.html#numpy.random.RandomState.f "(numpyref에서)")(dfnum, dfden[, size]) | F 분포에서 표본을 추출합니다. |
| [`gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.gamma.html#numpy.random.RandomState.gamma "(numpyref에서)")(shape[, scale, size]) | 감마 분포에서 표본을 추출합니다. |
| [`geometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.geometric.html#numpy.random.RandomState.geometric "(numpyref에서)")(p[, size]) | 기하 분포에서 표본을 추출합니다. |
| [`gumbel`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.gumbel.html#numpy.random.RandomState.gumbel "(numpyref에서)")([loc, scale, size]) | 검벨(Gumbel) 분포에서 표본을 추출합니다. |
| [`hypergeometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.hypergeometric.html#numpy.random.RandomState.hypergeometric "(numpyref에서)")(ngood, nbad, nsample[, size]) | 초기하 분포에서 표본을 추출합니다. |
| [`laplace`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.laplace.html#numpy.random.RandomState.laplace "(numpyref에서)")([loc, scale, size]) | 지정한 위치(또는 평균)와 척도(감쇠)를 갖는 라플라스 분포(이중 지수 분포)에서 표본을 추출합니다. |
| [`logistic`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.logistic.html#numpy.random.RandomState.logistic "(numpyref에서)")([loc, scale, size]) | 로지스틱 분포에서 표본을 추출합니다. |
| [`lognormal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.lognormal.html#numpy.random.RandomState.lognormal "(numpyref에서)")([mean, sigma, size]) | 로그 정규 분포에서 표본을 추출합니다. |
| [`logseries`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.logseries.html#numpy.random.RandomState.logseries "(numpyref에서)")(p[, size]) | 로그 급수 분포에서 표본을 추출합니다. |
| [`multinomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.multinomial.html#numpy.random.RandomState.multinomial "(numpyref에서)")(n, pvals[, size]) | 다항 분포에서 표본을 추출합니다. |
| [`multivariate_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.multivariate_normal.html#numpy.random.RandomState.multivariate_normal "(numpyref에서)")(mean, cov[, size, ...]) | 다변량 정규 분포에서 무작위 표본을 추출합니다. |
| [`negative_binomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.negative_binomial.html#numpy.random.RandomState.negative_binomial "(numpyref에서)")(n, p[, size]) | 음이항 분포에서 표본을 추출합니다. |
| [`noncentral_chisquare`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.noncentral_chisquare.html#numpy.random.RandomState.noncentral_chisquare "(numpyref에서)")(df, nonc[, size]) | 비중심 카이제곱 분포에서 표본을 추출합니다. |
| [`noncentral_f`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.noncentral_f.html#numpy.random.RandomState.noncentral_f "(numpyref에서)")(dfnum, dfden, nonc[, size]) | 비중심 F 분포에서 표본을 추출합니다. |
| [`normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.normal.html#numpy.random.RandomState.normal "(numpyref에서)")([loc, scale, size]) | 정규(가우시안) 분포에서 무작위 표본을 추출합니다. |
| [`pareto`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.pareto.html#numpy.random.RandomState.pareto "(numpyref에서)")(a[, size]) | 지정한 형상을 갖는 파레토 II 또는 로맥스 분포에서 표본을 추출합니다. |
| [`poisson`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.poisson.html#numpy.random.RandomState.poisson "(numpyref에서)")([lam, size]) | 푸아송 분포에서 표본을 추출합니다. |
| [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.power.html#numpy.random.RandomState.power "(numpyref에서)")(a[, size]) | 양의 지수 a - 1을 갖는 거듭제곱 분포에서 [0, 1] 범위의 표본을 추출합니다. |
| [`rayleigh`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.rayleigh.html#numpy.random.RandomState.rayleigh "(numpyref에서)")([scale, size]) | 레일리 분포에서 표본을 추출합니다. |
| [`standard_cauchy`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.standard_cauchy.html#numpy.random.RandomState.standard_cauchy "(numpyref에서)")([size]) | 최빈값 = 0인 표준 코시 분포에서 표본을 추출합니다. |
| [`standard_exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.standard_exponential.html#numpy.random.RandomState.standard_exponential "(numpyref에서)")([size]) | 표준 지수 분포에서 표본을 추출합니다. |
| [`standard_gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.standard_gamma.html#numpy.random.RandomState.standard_gamma "(numpyref에서)")(shape[, size]) | 표준 감마 분포에서 표본을 추출합니다. |
| [`standard_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.standard_normal.html#numpy.random.RandomState.standard_normal "(numpyref에서)")([size]) | 표준 정규 분포(평균=0, 표준편차=1)에서 표본을 추출합니다. |
| [`standard_t`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.standard_t.html#numpy.random.RandomState.standard_t "(numpyref에서)")(df[, size]) | 자유도가 *df*인 표준 스튜던트 t 분포에서 표본을 추출합니다. |
| [`triangular`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.triangular.html#numpy.random.RandomState.triangular "(numpyref에서)")(left, mode, right[, size]) | 구간 `[left, right]`에 걸친 삼각 분포에서 표본을 추출합니다. |
| [`uniform`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.uniform.html#numpy.random.RandomState.uniform "(numpyref에서)")([low, high, size]) | 균등 분포에서 표본을 추출합니다. |
| [`vonmises`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.vonmises.html#numpy.random.RandomState.vonmises "(numpyref에서)")(mu, kappa[, size]) | 폰 미제스 분포에서 표본을 추출합니다. |
| [`wald`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.wald.html#numpy.random.RandomState.wald "(numpyref에서)")(mean, scale[, size]) | 발트(Wald) 분포(역가우시안 분포)에서 표본을 추출합니다. |
| [`weibull`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.weibull.html#numpy.random.RandomState.weibull "(numpyref에서)")(a[, size]) | 베이불 분포에서 표본을 추출합니다. |
| [`zipf`](https://numpy.org/doc/2.5/reference/generated/numpy.random.RandomState.zipf.html#numpy.random.RandomState.zipf "(numpyref에서)")(a[, size]) | 지프(Zipf) 분포에서 표본을 추출합니다. |

## [`numpy.random`](index.md#module-numpy.random "numpy.random")의 함수

위의 RandomState 메서드 중 상당수는 [`numpy.random`](index.md#module-numpy.random "numpy.random")의 함수로 내보내집니다. 이 방식은 전역 [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState") 인스턴스를 통해 구현되므로 권장하지 않으며, 그 이유는 두 가지입니다.

- 전역 상태를 사용하므로 코드가 바뀌면 결과도 바뀝니다
- 더 현대적인 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")가 아니라 [`RandomState`](#numpy.random.RandomState "numpy.random.RandomState")를 사용합니다.

하위 호환을 위한 레거시상의 이유로 이를 변경하지 않을 것입니다.

|  |  |
| --- | --- |
| [`beta`](https://numpy.org/doc/2.5/reference/generated/numpy.random.beta.html#numpy.random.beta "(numpyref에서)")(a, b[, size]) | 베타 분포에서 표본을 추출합니다. |
| [`binomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.binomial.html#numpy.random.binomial "(numpyref에서)")(n, p[, size]) | 이항 분포에서 표본을 추출합니다. |
| [`bytes`](https://numpy.org/doc/2.5/reference/generated/numpy.random.bytes.html#numpy.random.bytes "(numpyref에서)")(length) | 무작위 바이트를 반환합니다. |
| [`chisquare`](https://numpy.org/doc/2.5/reference/generated/numpy.random.chisquare.html#numpy.random.chisquare "(numpyref에서)")(df[, size]) | 카이제곱 분포에서 표본을 추출합니다. |
| [`choice`](https://numpy.org/doc/2.5/reference/generated/numpy.random.choice.html#numpy.random.choice "(numpyref에서)")(a[, size, replace, p]) | 주어진 1차원 배열에서 무작위 표본을 생성합니다 |
| [`dirichlet`](https://numpy.org/doc/2.5/reference/generated/numpy.random.dirichlet.html#numpy.random.dirichlet "(numpyref에서)")(alpha[, size]) | 디리클레 분포에서 표본을 추출합니다. |
| [`exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.exponential.html#numpy.random.exponential "(numpyref에서)")([scale, size]) | 지수 분포에서 표본을 추출합니다. |
| [`f`](https://numpy.org/doc/2.5/reference/generated/numpy.random.f.html#numpy.random.f "(numpyref에서)")(dfnum, dfden[, size]) | F 분포에서 표본을 추출합니다. |
| [`gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.gamma.html#numpy.random.gamma "(numpyref에서)")(shape[, scale, size]) | 감마 분포에서 표본을 추출합니다. |
| [`geometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.geometric.html#numpy.random.geometric "(numpyref에서)")(p[, size]) | 기하 분포에서 표본을 추출합니다. |
| [`get_state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.get_state.html#numpy.random.get_state "(numpyref에서)")([legacy]) | 제너레이터의 내부 상태를 나타내는 튜플을 반환합니다. |
| [`gumbel`](https://numpy.org/doc/2.5/reference/generated/numpy.random.gumbel.html#numpy.random.gumbel "(numpyref에서)")([loc, scale, size]) | 검벨(Gumbel) 분포에서 표본을 추출합니다. |
| [`hypergeometric`](https://numpy.org/doc/2.5/reference/generated/numpy.random.hypergeometric.html#numpy.random.hypergeometric "(numpyref에서)")(ngood, nbad, nsample[, size]) | 초기하 분포에서 표본을 추출합니다. |
| [`laplace`](https://numpy.org/doc/2.5/reference/generated/numpy.random.laplace.html#numpy.random.laplace "(numpyref에서)")([loc, scale, size]) | 지정한 위치(또는 평균)와 척도(감쇠)를 갖는 라플라스 분포(이중 지수 분포)에서 표본을 추출합니다. |
| [`logistic`](https://numpy.org/doc/2.5/reference/generated/numpy.random.logistic.html#numpy.random.logistic "(numpyref에서)")([loc, scale, size]) | 로지스틱 분포에서 표본을 추출합니다. |
| [`lognormal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.lognormal.html#numpy.random.lognormal "(numpyref에서)")([mean, sigma, size]) | 로그 정규 분포에서 표본을 추출합니다. |
| [`logseries`](https://numpy.org/doc/2.5/reference/generated/numpy.random.logseries.html#numpy.random.logseries "(numpyref에서)")(p[, size]) | 로그 급수 분포에서 표본을 추출합니다. |
| [`multinomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.multinomial.html#numpy.random.multinomial "(numpyref에서)")(n, pvals[, size]) | 다항 분포에서 표본을 추출합니다. |
| [`multivariate_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.multivariate_normal.html#numpy.random.multivariate_normal "(numpyref에서)")(mean, cov[, size, ...]) | 다변량 정규 분포에서 무작위 표본을 추출합니다. |
| [`negative_binomial`](https://numpy.org/doc/2.5/reference/generated/numpy.random.negative_binomial.html#numpy.random.negative_binomial "(numpyref에서)")(n, p[, size]) | 음이항 분포에서 표본을 추출합니다. |
| [`noncentral_chisquare`](https://numpy.org/doc/2.5/reference/generated/numpy.random.noncentral_chisquare.html#numpy.random.noncentral_chisquare "(numpyref에서)")(df, nonc[, size]) | 비중심 카이제곱 분포에서 표본을 추출합니다. |
| [`noncentral_f`](https://numpy.org/doc/2.5/reference/generated/numpy.random.noncentral_f.html#numpy.random.noncentral_f "(numpyref에서)")(dfnum, dfden, nonc[, size]) | 비중심 F 분포에서 표본을 추출합니다. |
| [`normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.normal.html#numpy.random.normal "(numpyref에서)")([loc, scale, size]) | 정규(가우시안) 분포에서 무작위 표본을 추출합니다. |
| [`pareto`](https://numpy.org/doc/2.5/reference/generated/numpy.random.pareto.html#numpy.random.pareto "(numpyref에서)")(a[, size]) | 지정한 형상을 갖는 파레토 II 또는 로맥스 분포에서 표본을 추출합니다. |
| [`permutation`](https://numpy.org/doc/2.5/reference/generated/numpy.random.permutation.html#numpy.random.permutation "(numpyref에서)")(x) | 시퀀스를 무작위로 섞거나, 섞인 범위를 반환합니다. |
| [`poisson`](https://numpy.org/doc/2.5/reference/generated/numpy.random.poisson.html#numpy.random.poisson "(numpyref에서)")([lam, size]) | 푸아송 분포에서 표본을 추출합니다. |
| [`power`](https://numpy.org/doc/2.5/reference/generated/numpy.random.power.html#numpy.random.power "(numpyref에서)")(a[, size]) | 양의 지수 a - 1을 갖는 거듭제곱 분포에서 [0, 1] 범위의 표본을 추출합니다. |
| [`rand`](https://numpy.org/doc/2.5/reference/generated/numpy.random.rand.html#numpy.random.rand "(numpyref에서)")(d0, d1, ..., dn) | 주어진 형상의 난수 값을 만듭니다. |
| [`randint`](https://numpy.org/doc/2.5/reference/generated/numpy.random.randint.html#numpy.random.randint "(numpyref에서)")(low[, high, size, dtype]) | *low*(포함)부터 *high*(제외)까지의 무작위 정수를 반환합니다. |
| [`randn`](https://numpy.org/doc/2.5/reference/generated/numpy.random.randn.html#numpy.random.randn "(numpyref에서)")(d0, d1, ..., dn) | "표준 정규" 분포에서 추출한 표본 하나(또는 여러 개)를 반환합니다. |
| [`random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random.html#numpy.random.random "(numpyref에서)")([size]) | 반열린 구간 [0.0, 1.0)의 무작위 부동소수점 수를 반환합니다. |
| [`random_integers`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_integers.html#numpy.random.random_integers "(numpyref에서)")(low[, high, size]) | *low*와 *high* 사이(양 끝 포함)의 [`numpy.int_`](../arrays.scalars.md#numpy.int_ "numpy.int_") 타입 무작위 정수를 반환합니다. |
| [`random_sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_sample.html#numpy.random.random_sample "(numpyref에서)")([size]) | 반열린 구간 [0.0, 1.0)의 무작위 부동소수점 수를 반환합니다. |
| [`ranf`](https://numpy.org/doc/2.5/reference/generated/numpy.random.ranf.html#numpy.random.ranf "(numpyref에서)")(*args, **kwargs) | [`random_sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_sample.html#numpy.random.random_sample "(numpyref에서)")의 별칭입니다. |
| [`rayleigh`](https://numpy.org/doc/2.5/reference/generated/numpy.random.rayleigh.html#numpy.random.rayleigh "(numpyref에서)")([scale, size]) | 레일리 분포에서 표본을 추출합니다. |
| [`sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.sample.html#numpy.random.sample "(numpyref에서)")(*args, **kwargs) | [`random_sample`](https://numpy.org/doc/2.5/reference/generated/numpy.random.random_sample.html#numpy.random.random_sample "(numpyref에서)")의 별칭입니다. |
| [`seed`](https://numpy.org/doc/2.5/reference/generated/numpy.random.seed.html#numpy.random.seed "(numpyref에서)")([seed]) | 싱글턴 RandomState 인스턴스의 시드를 다시 설정합니다. |
| [`set_state`](https://numpy.org/doc/2.5/reference/generated/numpy.random.set_state.html#numpy.random.set_state "(numpyref에서)")(state) | 튜플로 제너레이터의 내부 상태를 설정합니다. |
| [`shuffle`](https://numpy.org/doc/2.5/reference/generated/numpy.random.shuffle.html#numpy.random.shuffle "(numpyref에서)")(x) | 시퀀스의 내용을 섞어 제자리에서 수정합니다. |
| [`standard_cauchy`](https://numpy.org/doc/2.5/reference/generated/numpy.random.standard_cauchy.html#numpy.random.standard_cauchy "(numpyref에서)")([size]) | 최빈값 = 0인 표준 코시 분포에서 표본을 추출합니다. |
| [`standard_exponential`](https://numpy.org/doc/2.5/reference/generated/numpy.random.standard_exponential.html#numpy.random.standard_exponential "(numpyref에서)")([size]) | 표준 지수 분포에서 표본을 추출합니다. |
| [`standard_gamma`](https://numpy.org/doc/2.5/reference/generated/numpy.random.standard_gamma.html#numpy.random.standard_gamma "(numpyref에서)")(shape[, size]) | 표준 감마 분포에서 표본을 추출합니다. |
| [`standard_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.standard_normal.html#numpy.random.standard_normal "(numpyref에서)")([size]) | 표준 정규 분포(평균=0, 표준편차=1)에서 표본을 추출합니다. |
| [`standard_t`](https://numpy.org/doc/2.5/reference/generated/numpy.random.standard_t.html#numpy.random.standard_t "(numpyref에서)")(df[, size]) | 자유도가 *df*인 표준 스튜던트 t 분포에서 표본을 추출합니다. |
| [`triangular`](https://numpy.org/doc/2.5/reference/generated/numpy.random.triangular.html#numpy.random.triangular "(numpyref에서)")(left, mode, right[, size]) | 구간 `[left, right]`에 걸친 삼각 분포에서 표본을 추출합니다. |
| [`uniform`](https://numpy.org/doc/2.5/reference/generated/numpy.random.uniform.html#numpy.random.uniform "(numpyref에서)")([low, high, size]) | 균등 분포에서 표본을 추출합니다. |
| [`vonmises`](https://numpy.org/doc/2.5/reference/generated/numpy.random.vonmises.html#numpy.random.vonmises "(numpyref에서)")(mu, kappa[, size]) | 폰 미제스 분포에서 표본을 추출합니다. |
| [`wald`](https://numpy.org/doc/2.5/reference/generated/numpy.random.wald.html#numpy.random.wald "(numpyref에서)")(mean, scale[, size]) | 발트(Wald) 분포(역가우시안 분포)에서 표본을 추출합니다. |
| [`weibull`](https://numpy.org/doc/2.5/reference/generated/numpy.random.weibull.html#numpy.random.weibull "(numpyref에서)")(a[, size]) | 베이불 분포에서 표본을 추출합니다. |
| [`zipf`](https://numpy.org/doc/2.5/reference/generated/numpy.random.zipf.html#numpy.random.zipf "(numpyref에서)")(a[, size]) | 지프(Zipf) 분포에서 표본을 추출합니다. |
