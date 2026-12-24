<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.normal.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.normal

**Generator.normal(*loc=0.0*, *scale=1.0*, *size=None*)**
  정규(가우시안) 분포에서 무작위 표본을 추출합니다.

  드무아브르가 처음 유도하고 200년 뒤 가우스와 라플라스가 각각 독립적으로 유도한 [[2]](#r1536f9c044a3-2) 정규 분포의 확률 밀도 함수는 특유의 모양 때문에 흔히 종형 곡선이라고 부릅니다(아래 예제 참고).

  정규 분포는 자연에서 자주 나타납니다. 예를 들어 각각 고유한 분포를 가진 수많은 작은 임의 교란의 영향을 받는 표본에서 흔히 나타나는 분포를 설명합니다 [[2]](#r1536f9c044a3-2).

  **매개변수:**
    **loc : float or array_like of floats**
      분포의 평균(“중심”)입니다.

    **scale : float or array_like of floats**
      분포의 표준 편차(퍼진 정도 또는 “너비”)입니다. 음이 아니어야 합니다.

    **size : int or tuple of ints, optional**
      출력 형상입니다. 예를 들어 주어진 형상이 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. size가 `None`(기본값)이면 `loc`과 `scale`이 모두 스칼라일 때 단일 값을 반환합니다. 그렇지 않으면 `np.broadcast(loc, scale).size`개의 표본을 추출합니다.

  **반환값:**
    **out : ndarray or scalar**
      매개변수화된 정규 분포에서 추출한 표본입니다.

  더 보기

  **[`scipy.stats.norm`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.norm.html)**
    확률 밀도 함수, 분포 또는 누적 밀도 함수 등입니다.

  참고 사항

  가우스 분포의 확률 밀도는 다음과 같습니다.

  \[p(x) = \frac{1}{\sqrt{ 2 \pi \sigma^2 }} e^{ - \frac{ (x - \mu)^2 } {2 \sigma^2} },\]

  여기서 \(\mu\)는 평균이고 \(\sigma\)는 표준 편차입니다. 표준 편차의 제곱 \(\sigma^2\)을 분산이라고 합니다.

  이 함수는 평균에서 정점에 이르며, 표준 편차가 커질수록 “퍼진 정도”가 커집니다(함수는 \(x + \sigma\)와 \(x - \sigma\)에서 최댓값의 0.607배에 이릅니다 [[2]](#r1536f9c044a3-2)). 이는 [`normal`](#numpy.random.Generator.normal "numpy.random.Generator.normal")이 평균에서 멀리 떨어진 표본보다 평균에 가까운 표본을 반환할 가능성이 더 높다는 뜻입니다.

  참고 문헌

  [1]

  Wikipedia, “Normal distribution”,
  <https://en.wikipedia.org/wiki/Normal_distribution>

  [2]
  ([1](#id1),[2](#id2),[3](#id3))

  P. R. Peebles Jr., “Central Limit Theorem” in “Probability,
  Random Variables and Random Signal Principles”, 4th ed., 2001,
  pp. 51, 51, 125.

  예제

  분포에서 표본을 추출합니다.

  ```python
  >>> mu, sigma = 0, 0.1 # mean and standard deviation
  >>> rng = np.random.default_rng()
  >>> s = rng.normal(mu, sigma, 1000)
  ```

  평균과 표준 편차를 확인합니다.

  ```python
  >>> abs(mu - np.mean(s))
  0.0  # may vary
  ```

  ```python
  >>> abs(sigma - np.std(s, ddof=1))
  0.0  # may vary
  ```

  표본의 히스토그램을 확률 밀도 함수와 함께 표시합니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> count, bins, _ = plt.hist(s, 30, density=True)
  >>> plt.plot(bins, 1/(sigma * np.sqrt(2 * np.pi)) *
  ...                np.exp( - (bins - mu)**2 / (2 * sigma**2) ),
  ...          linewidth=2, color='r')
  >>> plt.show()
  ```

  ![../../../../../../numpy/_images/numpy-random-Generator-normal-1_00_00.png.webp](../../../../../numpy/_images/numpy-random-Generator-normal-1_00_00.png.webp)

  평균이 3이고 표준 편차가 2.5인 정규 분포에서 추출한 표본의 2 x 4 배열입니다.

  ```python
  >>> rng = np.random.default_rng()
  >>> rng.normal(3, 2.5, size=(2, 4))
  array([[-4.49401501,  4.00950034, -1.81814867,  7.29718677],   # random
         [ 0.39924804,  4.68456316,  4.99394529,  4.84057254]])  # random
  ```
