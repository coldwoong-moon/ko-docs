<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.binomial.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.binomial

**Generator.binomial(*n*, *p*, *size=None*)**
  이항 분포에서 표본을 추출합니다.

  지정한 매개변수, 즉 시행 횟수 n과 성공 확률 p를 가진 이항 분포에서 표본을 추출합니다. 여기서 n은 0 이상의 정수이고 p는 구간 [0,1]에 있습니다. (n은 float로 입력할 수 있지만 사용할 때 정수로 잘립니다)

  **매개변수:**
    **n : int or array_like of ints**
      분포의 매개변수이며, >= 0이어야 합니다. 부동소수점 수도 허용하지만 정수로 잘립니다.

    **p : float or array_like of floats**
      분포의 매개변수이며, >= 0이고 <=1이어야 합니다.

    **size : int or tuple of ints, optional**
      출력 형상입니다. 예를 들어 주어진 형상이 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. size가 `None`(기본값)이면 `n`과 `p`가 모두 스칼라일 때 단일 값을 반환합니다. 그렇지 않으면 `np.broadcast(n, p).size`개의 표본을 추출합니다.

  **반환값:**
    **out : ndarray or scalar**
      매개변수화된 이항 분포에서 추출한 표본이며, 각 표본은 n번의 시행에서 성공한 횟수와 같습니다.

  더 보기

  **[`scipy.stats.binom`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.binom.html)**
    확률 밀도 함수, 분포 또는 누적 밀도 함수 등입니다.

  참고 사항

  이항 분포의 확률 질량 함수(PMF)는 다음과 같습니다.

  \[P(N) = \binom{n}{N}p^N(1-p)^{n-N},\]

  여기서 \(n\)은 시행 횟수, \(p\)는 성공 확률, \(N\)은 성공 횟수입니다.

  임의 표본을 사용하여 모집단 비율의 표준 오차를 추정할 때, p = 모집단 비율 추정값이고 n = 표본의 개수라고 하면 곱 p*n <=5인 경우를 제외하고는 정규 분포가 잘 맞습니다. 그 경우에는 대신 이항 분포를 사용합니다. 예를 들어 15명의 표본에서 4명이 왼손잡이이고 11명이 오른손잡이라고 합시다. 그러면 p = 4/15 = 27%입니다. 0.27*15 = 4이므로 이 경우에는 이항 분포를 사용해야 합니다.

  참고 문헌

  [1]

  Dalgaard, Peter, “Introductory Statistics with R”,
  Springer-Verlag, 2002.

  [2]

  Glantz, Stanton A. “Primer of Biostatistics.”, McGraw-Hill,
  Fifth Edition, 2002.

  [3]

  Lentner, Marvin, “Elementary Applied Statistics”, Bogden
  and Quigley, 1972.

  [4]

  Weisstein, Eric W. “Binomial Distribution.” From MathWorld–A
  Wolfram Web Resource.
  <https://mathworld.wolfram.com/BinomialDistribution.html>

  [5]

  Wikipedia, “Binomial distribution”,
  <https://en.wikipedia.org/wiki/Binomial_distribution>

  예제

  분포에서 표본을 추출합니다.

  ```python
  >>> rng = np.random.default_rng()
  >>> n, p, size = 10, .5, 10000
  >>> s = rng.binomial(n, p, 10000)
  ```

  어떤 회사가 각각 추정 성공 확률이 `p=0.1`인 시험 유정 9개를 시추한다고 가정합니다. 아홉 개 유정이 모두 실패합니다. 이런 일이 일어날 확률은 얼마일까요?

  `size = 20,000`번의 시행에서 이런 일이 일어날 확률은 평균적으로 다음과 같습니다.

  ```python
  >>> n, p, size = 9, 0.1, 20000
  >>> np.sum(rng.binomial(n=n, p=p, size=size) == 0)/size
  0.39015  # may vary
  ```

  다음 코드로 `n=100`, `p=0.4`인 표본과 그에 대응하는 확률 밀도 함수를 시각화할 수 있습니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> from scipy.stats import binom
  >>> n, p, size = 100, 0.4, 10000
  >>> sample = rng.binomial(n, p, size=size)
  >>> count, bins, _ = plt.hist(sample, 30, density=True)
  >>> x = np.arange(n)
  >>> y = binom.pmf(x, n, p)
  >>> plt.plot(x, y, linewidth=2, color='r')
  ```

  ![../../../../../../numpy/_images/numpy-random-Generator-binomial-1.png](../../../../../numpy/_images/numpy-random-Generator-binomial-1.png)
