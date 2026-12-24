<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.uniform.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.uniform

**Generator.uniform(*low=0.0*, *high=1.0*, *size=None*)**
  균등 분포에서 표본을 추출합니다.

  표본은 반열린 구간 `[low, high)`(low는 포함하지만 high는 제외)에 균등하게 분포합니다. 다시 말해 주어진 구간 안의 어떤 값이든 [`uniform`](#numpy.random.Generator.uniform "numpy.random.Generator.uniform")으로 추출될 가능성이 같습니다.

  **매개변수:**
    **low : float or array_like of floats, optional**
      출력 구간의 하한입니다. 생성되는 모든 값은 low보다 크거나 같습니다. 기본값은 0입니다.

    **high : float or array_like of floats**
      출력 구간의 상한입니다. 생성되는 모든 값은 high보다 작습니다. 식 `low + (high-low) * random_sample()`의 부동소수점 반올림 때문에 반환되는 부동소수점 배열에 상한 high가 포함될 수 있습니다. high - low는 음이 아니어야 합니다. 기본값은 1.0입니다.

    **size : int or tuple of ints, optional**
      출력 형상입니다. 예를 들어 주어진 형상이 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. size가 `None`(기본값)이면 `low`와 `high`가 모두 스칼라일 때 단일 값을 반환합니다. 그렇지 않으면 `np.broadcast(low, high).size`개의 표본을 추출합니다.

  **반환값:**
    **out : ndarray or scalar**
      매개변수화된 균등 분포에서 추출한 표본입니다.

  더 보기

  **[`integers`](numpy.random.Generator.integers.md#numpy.random.Generator.integers "numpy.random.Generator.integers")**
    정수를 내는 이산 균등 분포입니다.

  **[`random`](numpy.random.Generator.random.md#numpy.random.Generator.random "numpy.random.Generator.random")**
    `[0, 1)`에 균등하게 분포하는 부동소수점 수입니다.

  참고 사항

  균등 분포의 확률 밀도 함수는 다음과 같습니다.

  \[p(x) = \frac{1}{b - a}\]

  이는 구간 `[a, b)` 안의 모든 곳에서의 식이고, 그 밖의 곳에서는 0입니다.

  `high` == `low`이면 `low` 값을 반환합니다.

  예제

  분포에서 표본을 추출합니다.

  ```python
  >>> rng = np.random.default_rng()
  >>> s = rng.uniform(-1,0,1000)
  ```

  모든 값이 주어진 구간 안에 있습니다.

  ```python
  >>> np.all(s >= -1)
  True
  >>> np.all(s < 0)
  True
  ```

  표본의 히스토그램을 확률 밀도 함수와 함께 표시합니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> count, bins, _ = plt.hist(s, 15, density=True)
  >>> plt.plot(bins, np.ones_like(bins), linewidth=2, color='r')
  >>> plt.show()
  ```

  ![../../../../../../numpy/_images/numpy-random-Generator-uniform-1.png](../../../../../numpy/_images/numpy-random-Generator-uniform-1.png)
