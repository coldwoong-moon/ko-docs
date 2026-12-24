<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.exponential.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.exponential

**Generator.exponential(*scale=1.0*, *size=None*)**
  지수 분포에서 표본을 추출합니다.

  확률 밀도 함수는 다음과 같습니다.

  \[f(x; \frac{1}{\beta}) = \frac{1}{\beta} \exp(-\frac{x}{\beta}),\]

  이는 `x > 0`일 때의 식이고, 그 밖의 곳에서는 0입니다. \(\beta\)는 척도 매개변수이며, 비율 매개변수 \(\lambda = 1/\beta\)의 역수입니다. 비율 매개변수를 사용하는 것은 지수 분포를 매개변수화하는 널리 쓰이는 또 다른 방법입니다 [[3]](#r0dbb9b01ef9c-3).

  지수 분포는 기하 분포의 연속형에 해당합니다. 여러 폭풍우에 걸쳐 측정한 빗방울의 크기 [[1]](#r0dbb9b01ef9c-1), 위키백과에 대한 페이지 요청 사이의 시간 [[2]](#r0dbb9b01ef9c-2) 등 흔히 볼 수 있는 많은 상황을 설명합니다.

  **매개변수:**
    **scale : float or array_like of floats**
      척도 매개변수 \(\beta = 1/\lambda\)입니다. 음이 아니어야 합니다.

    **size : int or tuple of ints, optional**
      출력 형상입니다. 예를 들어 주어진 형상이 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. size가 `None`(기본값)이면 `scale`이 스칼라일 때 단일 값을 반환합니다. 그렇지 않으면 `np.array(scale).size`개의 표본을 추출합니다.

  **반환값:**
    **out : ndarray or scalar**
      매개변수화된 지수 분포에서 추출한 표본입니다.

  참고 문헌

  [[1](#id2)]

  Peyton Z. Peebles Jr., “Probability, Random Variables and
  Random Signal Principles”, 4th ed, 2001, p. 57.

  [[2](#id3)]

  Wikipedia, “Poisson process”,
  <https://en.wikipedia.org/wiki/Poisson_process>

  [[3](#id1)]

  Wikipedia, “Exponential distribution”,
  <https://en.wikipedia.org/wiki/Exponential_distribution>

  예제

  어떤 회사에 고객 지원 상담원이 10000명 있고, 고객 전화 사이의 시간이 지수 분포를 따르며, 고객 전화 사이의 평균 시간이 4분이라고 가정합니다.

  ```python
  >>> scale, size = 4, 10000
  >>> rng = np.random.default_rng()
  >>> time_between_calls = rng.exponential(scale=scale, size=size)
  ```

  앞으로 4분에서 5분 사이에 고객이 전화할 확률은 얼마일까요?

  ```python
  >>> x = ((time_between_calls < 5).sum())/size
  >>> y = ((time_between_calls < 4).sum())/size
  >>> x - y
  0.08  # may vary
  ```

  대응하는 분포는 다음과 같이 시각화할 수 있습니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> scale, size = 4, 10000
  >>> rng = np.random.default_rng()
  >>> sample = rng.exponential(scale=scale, size=size)
  >>> count, bins, _ = plt.hist(sample, 30, density=True)
  >>> plt.plot(bins, scale**(-1)*np.exp(-scale**-1*bins), linewidth=2, color='r')
  >>> plt.show()
  ```

  ![../../../../../../numpy/_images/numpy-random-Generator-exponential-1.png](../../../../../numpy/_images/numpy-random-Generator-exponential-1.png)
