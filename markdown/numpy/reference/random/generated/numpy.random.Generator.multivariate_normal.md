<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.multivariate_normal.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.multivariate_normal

**Generator.multivariate_normal(*mean*, *cov*, *size=None*, *check_valid='warn'*, *tol=1e-8*, *, *method='svd'*)**
  다변량 정규 분포에서 무작위 표본을 추출합니다.

  다변량 정규 분포(multivariate normal, multinormal) 또는 가우스 분포는 1차원 정규 분포를 더 높은 차원으로 일반화한 것입니다. 이러한 분포는 평균과 공분산 행렬로 지정합니다. 이 매개변수들은 1차원 정규 분포의 평균(average 또는 “중심”)과 분산(표준 편차의 제곱 또는 “너비”)에 해당합니다.

  **매개변수:**
    **mean : 길이가 N인 1-D array_like**
      N차원 분포의 평균입니다.

    **cov : 형상이 (N, N)인 2-D array_like**
      분포의 공분산 행렬입니다. 올바르게 표본을 추출하려면 대칭이고 양의 준정부호여야 합니다.

    **size : int or tuple of ints, optional**
      예를 들어 형상이 `(m,n,k)`로 주어지면 `m*n*k`개의 표본을 생성하여 *m* x *n* x *k* 배치로 담습니다. 각 표본은 *N*차원이므로 출력 형상은 `(m,n,k,N)`입니다. 형상을 지정하지 않으면 단일 (*N*차원) 표본을 반환합니다.

    **check_valid : { ‘warn’, ‘raise’, ‘ignore’ }, optional**
      공분산 행렬이 양의 준정부호가 아닐 때의 동작입니다.

    **tol : float, optional**
      공분산 행렬의 특잇값을 검사할 때의 허용 오차입니다. 검사하기 전에 cov를 double로 캐스팅합니다.

    **method : { ‘svd’, ‘eigh’, ‘cholesky’}, optional**
      cov 입력은 `A @ A.T = cov`인 인수 행렬 A를 계산하는 데 사용됩니다. 이 인수는 인수 행렬 A를 계산하는 데 사용할 방법을 선택합니다. 기본 방법인 ‘svd’는 가장 느리고, ‘cholesky’는 가장 빠르지만 가장 느린 방법보다 견고성이 떨어집니다. *eigh* 방법은 고유값 분해를 사용하여 A를 계산하며, svd보다 빠르지만 cholesky보다 느립니다.

  **반환값:**
    **out : ndarray**
      추출한 표본이며, *size* 매개변수를 제공했으면 그 형상을 갖습니다. 제공하지 않았으면 형상은 `(N,)`입니다.

      다시 말해 각 항목 `out[i,j,...,:]`은 분포에서 추출한 N차원 값입니다.

  참고 사항

  평균은 N차원 공간의 좌표이며, 표본이 생성될 가능성이 가장 높은 위치를 나타냅니다. 이는 1차원, 즉 일변량 정규 분포의 종형 곡선에서 정점에 해당합니다.

  공분산은 두 변수가 함께 변하는 정도를 나타냅니다. 다변량 정규 분포에서 N차원 표본 \(X = [x_1, x_2, ..., x_N]\)을 추출합니다. 공분산 행렬의 요소 \(C_{ij}\)는 \(x_i\)와 \(x_j\)의 공분산입니다. 요소 \(C_{ii}\)는 \(x_i\)의 분산(즉 “퍼진 정도”)입니다.

  전체 공분산 행렬을 지정하는 대신 널리 쓰이는 근사는 다음과 같습니다.

  - 구형 공분산(*cov*는 단위 행렬의 배수)
  - 대각 공분산(*cov*는 음이 아닌 요소를 대각선에만 가짐)

  이 기하학적 성질은 생성한 데이터 점을 그려 보면 2차원에서 확인할 수 있습니다.

  ```python
  >>> mean = [0, 0]
  >>> cov = [[1, 0], [0, 100]]  # diagonal covariance
  ```

  대각 공분산은 변수들이 서로 독립이며, 확률 밀도 등고선의 축이 좌표축과 나란하다는 뜻입니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> rng = np.random.default_rng()
  >>> x, y = rng.multivariate_normal(mean, cov, 5000).T
  >>> plt.plot(x, y, 'x')
  >>> plt.axis('equal')
  >>> plt.show()
  ```

  공분산 행렬은 양의 준정부호(positive semidefinite, 비음정부호라고도 함)여야 한다는 점에 유의하십시오. 그렇지 않으면 이 메서드의 동작은 정의되지 않으며 하위 호환성이 보장되지 않습니다.

  이 함수는 내부적으로 선형대수 루틴을 사용하므로, 아키텍처, OS, 심지어 빌드에 따라서도 결과가 (정밀도 수준에서조차) 동일하지 않을 수 있습니다. 예를 들어 `cov`에 같은 특잇값이 여러 개 있고 `method`가 `'svd'`(기본값)이면 이런 일이 일어날 가능성이 높습니다. 이 경우 `method='cholesky'`가 더 견고할 수 있습니다.

  참고 문헌

  [1]

  Papoulis, A., “Probability, Random Variables, and Stochastic
  Processes,” 3rd ed., New York: McGraw-Hill, 1991.

  [2]

  Duda, R. O., Hart, P. E., and Stork, D. G., “Pattern
  Classification,” 2nd ed., New York: Wiley, 2001.

  예제

  ```python
  >>> mean = (1, 2)
  >>> cov = [[1, 0], [0, 1]]
  >>> rng = np.random.default_rng()
  >>> x = rng.multivariate_normal(mean, cov, (3, 3))
  >>> x.shape
  (3, 3, 2)
  ```

  기본값이 아닌 다른 방법을 사용하여 cov를 분해할 수 있습니다.

  ```python
  >>> y = rng.multivariate_normal(mean, cov, (3, 3), method='cholesky')
  >>> y.shape
  (3, 3, 2)
  ```

  여기서는 평균이 [0, 0]이고 공분산 행렬이 [[6, -3], [-3, 3.5]]인 이변량 정규 분포에서 표본 800개를 생성합니다. 표본의 첫 번째와 두 번째 성분의 기대 분산은 각각 6과 3.5이고, 기대 상관 계수는 -3/sqrt(6*3.5) ≈ -0.65465입니다.

  ```python
  >>> cov = np.array([[6, -3], [-3, 3.5]])
  >>> pts = rng.multivariate_normal([0, 0], cov, size=800)
  ```

  표본의 평균, 공분산, 상관 계수가 기댓값에 가까운지 확인합니다.

  ```python
  >>> pts.mean(axis=0)
  array([ 0.0326911 , -0.01280782])  # may vary
  >>> np.cov(pts.T)
  array([[ 5.96202397, -2.85602287],
         [-2.85602287,  3.47613949]])  # may vary
  >>> np.corrcoef(pts.T)[0, 1]
  -0.6273591314603949  # may vary
  ```

  이 데이터를 산점도로 시각화할 수 있습니다. 점 구름의 방향은 이 표본의 성분들 사이의 음의 상관관계를 보여 줍니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> plt.plot(pts[:, 0], pts[:, 1], '.', alpha=0.5)
  >>> plt.axis('equal')
  >>> plt.grid()
  >>> plt.show()
  ```

  ![../../../../../../numpy/_images/numpy-random-Generator-multivariate_normal-1.png.webp](../../../../../numpy/_images/numpy-random-Generator-multivariate_normal-1.png.webp)
