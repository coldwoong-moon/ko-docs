<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.poisson.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.poisson

**Generator.poisson(*lam=1.0*, *size=None*)**
  푸아송 분포에서 표본을 추출합니다.

  푸아송 분포는 N이 클 때 이항 분포의 극한입니다.

  **매개변수:**
    **lam : float or array_like of floats**
      고정된 시간 간격에서 발생하는 사건의 기대 횟수이며, >= 0이어야 합니다. 시퀀스는 요청한 크기로 브로드캐스트할 수 있어야 합니다.

    **size : int or tuple of ints, optional**
      출력 형상입니다. 예를 들어 주어진 형상이 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. size가 `None`(기본값)이면 `lam`이 스칼라일 때 단일 값을 반환합니다. 그렇지 않으면 `np.array(lam).size`개의 표본을 추출합니다.

  **반환값:**
    **out : ndarray or scalar**
      매개변수화된 푸아송 분포에서 추출한 표본입니다.

  참고 사항

  푸아송 분포의 확률 질량 함수(PMF)는 다음과 같습니다.

  \[f(k; \lambda)=\frac{\lambda^k e^{-\lambda}}{k!}\]

  기대 간격이 \(\lambda\)인 사건에 대해 푸아송 분포 \(f(k; \lambda)\)는 관측 구간 \(\lambda\) 안에서 \(k\)개의 사건이 발생할 확률을 나타냅니다.

  출력은 C int64 타입의 범위로 제한되므로, *lam*이 표현 가능한 최댓값에서 10 시그마 이내이면 ValueError가 발생합니다.

  참고 문헌

  [1]

  Weisstein, Eric W. “Poisson Distribution.”
  From MathWorld–A Wolfram Web Resource.
  <https://mathworld.wolfram.com/PoissonDistribution.html>

  [2]

  Wikipedia, “Poisson distribution”,
  <https://en.wikipedia.org/wiki/Poisson_distribution>

  예제

  분포에서 표본을 추출합니다.

  ```python
  >>> rng = np.random.default_rng()
  >>> lam, size = 5, 10000
  >>> s = rng.poisson(lam=lam, size=size)
  ```

  평균과 분산을 확인합니다. 둘 다 대략 `lam`이어야 합니다.

  ```python
  >>> s.mean(), s.var()
  (4.9917 5.1088311)  # may vary
  ```

  히스토그램과 확률 질량 함수를 표시합니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> from scipy import stats
  >>> x = np.arange(0, 21)
  >>> pmf = stats.poisson.pmf(x, mu=lam)
  >>> plt.hist(s, bins=x, density=True, width=0.5)
  >>> plt.stem(x, pmf, 'C1-')
  >>> plt.show()
  ```

  ![../../../../../../numpy/_images/numpy-random-Generator-poisson-1_00_00.png.webp](../../../../../numpy/_images/numpy-random-Generator-poisson-1_00_00.png.webp)

  람다가 100과 500일 때 각각 100개의 값을 추출합니다.

  ```python
  >>> s = rng.poisson(lam=(100., 500.), size=(100, 2))
  ```
