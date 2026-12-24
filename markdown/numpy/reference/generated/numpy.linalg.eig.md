<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.eig.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.eig

**numpy.linalg.eig(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L1366-L1510)**
  정사각 배열의 고윳값과 우고유벡터를 계산합니다.

  **매개변수:**
    **a : (…, M, M) array**
      고윳값과 우고유벡터를 계산할 행렬입니다

  **반환값:**
    **다음 어트리뷰트를 가진 namedtuple입니다.**

    **eigenvalues : (…, M) array**
      고윳값이며, 각각 중복도만큼 반복됩니다. 고윳값이 반드시 정렬되어 있는 것은 아닙니다. 결과 배열은 복소수 타입이며, 허수부가 0인 경우에는 실수 타입으로 캐스팅됩니다. *a*가 실수이면 결과 고윳값은 실수(허수부 0)이거나 켤레 쌍으로 나타납니다

    **eigenvectors : (…, M, M) array**
      정규화된(단위 “길이”) 고유벡터입니다. 열 `eigenvectors[:,i]`가 고윳값 `eigenvalues[i]`에 대응하는 고유벡터입니다.

  **발생하는 예외:**
    **LinAlgError**
      고윳값 계산이 수렴하지 않는 경우.

  더 보기

  **[`eigvals`](numpy.linalg.eigvals.md#numpy.linalg.eigvals "numpy.linalg.eigvals")**
    비대칭 배열의 고윳값입니다.

  **[`eigh`](numpy.linalg.eigh.md#numpy.linalg.eigh "numpy.linalg.eigh")**
    실수 대칭 배열 또는 복소 에르미트(켤레 대칭) 배열의 고윳값과 고유벡터입니다.

  **[`eigvalsh`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eigvalsh.html#numpy.linalg.eigvalsh "(numpyref에서)")**
    실수 대칭 배열 또는 복소 에르미트(켤레 대칭) 배열의 고윳값입니다.

  **[`scipy.linalg.eig`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eig.html)**
    일반화된 고윳값 문제도 푸는 SciPy의 비슷한 함수입니다.

  **[`scipy.linalg.schur`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.schur.html)**
    유니터리 행렬과 그 밖의 에르미트가 아닌 정규 행렬에 가장 좋은 선택입니다.

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  일반 정사각 배열의 고윳값과 고유벡터를 계산하는 `_geev` LAPACK 루틴을 사용해 구현되었습니다.

  `a @ v = w * v`를 만족하는 벡터 *v*가 존재하면 수 *w*는 *a*의 고윳값입니다. 따라서 배열 *a*, *eigenvalues*, *eigenvectors*는 \(i \in \{0,...,M-1\}\)에 대해 식 `a @ eigenvectors[:,i] = eigenvalues[i] * eigenvectors[:,i]`를 만족합니다.

  배열 *eigenvectors*는 최대 랭크가 아닐 수 있습니다. 즉 일부 열이 선형 종속일 수 있지만, 반올림 오차 때문에 그 사실이 가려질 수 있습니다. 고윳값이 모두 다르면 이론적으로 고유벡터는 선형 독립이고 *a*는 *eigenvectors*를 사용한 닮음 변환으로 대각화할 수 있습니다. 즉 `inv(eigenvectors) @ a @ eigenvectors`는 대각 행렬입니다.

  에르미트가 아닌 정규 행렬에는 SciPy 함수 [`scipy.linalg.schur`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.schur.html)가 권장됩니다. 행렬 *eigenvectors*가 유니터리임이 보장되기 때문이며, [`eig`](#numpy.linalg.eig "numpy.linalg.eig")를 사용할 때는 그렇지 않습니다. 슈어 분해는 대각 행렬이 아니라 상삼각 행렬을 만들지만, 정규 행렬의 경우 상삼각 행렬의 대각 성분만 필요하고 나머지는 반올림 오차입니다.

  마지막으로, *eigenvectors*는 *a*의 (오른쪽을 뜻하는) *우*고유벡터로 이루어진다는 점을 강조합니다. 어떤 수 *z*에 대해 `y.T @ a = z * y.T`를 만족하는 벡터 *y*를 *a*의 *좌*고유벡터라고 하며, 일반적으로 행렬의 좌고유벡터와 우고유벡터가 반드시 서로의 (경우에 따라 켤레) 전치인 것은 아닙니다.

  참고 문헌

  G. Strang, *Linear Algebra and Its Applications*, 2nd Ed., Orlando, FL,
  Academic Press, Inc., 1980, Various pp.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy import linalg as LA
  ```

  고윳값과 고유벡터가 실수인 (거의) 자명한 예제입니다.

  ```python
  >>> eigenvalues, eigenvectors = LA.eig(np.diag((1, 2, 3)))
  >>> eigenvalues
  array([1. + 0j, 2. + 0j, 3. + 0j])
  >>> eigenvectors.real
  array([[1., 0., 0.],
         [0., 1., 0.],
         [0., 0., 1.]])
  ```

  고윳값과 고유벡터가 복소수인 실수 행렬입니다. 고윳값들이 서로 켤레 복소수라는 점에 유의하십시오.

  ```python
  >>> eigenvalues, eigenvectors = LA.eig(np.array([[1, -1], [1, 1]]))
  >>> eigenvalues
  array([1.+1.j, 1.-1.j])
  >>> eigenvectors
  array([[0.70710678+0.j        , 0.70710678-0.j        ],
         [0.        -0.70710678j, 0.        +0.70710678j]])
  ```

  고윳값이 실수인(그러나 고유벡터는 복소수 값인) 복소수 값 행렬입니다. `a.conj().T == a`, 즉 *a*가 에르미트 행렬이라는 점에 유의하십시오.

  ```python
  >>> a = np.array([[1, 1j], [-1j, 1]])
  >>> eigenvalues, eigenvectors = LA.eig(a)
  >>> eigenvalues
  array([2.+0.j, 0.+0.j])
  >>> eigenvectors
  array([[ 0.        +0.70710678j,  0.70710678+0.j        ], # may vary
         [ 0.70710678+0.j        , -0.        +0.70710678j]])
  ```

  반올림 오차에 주의하십시오!

  ```python
  >>> a = np.array([[1 + 1e-9, 0], [0, 1 - 1e-9]])
  >>> # Theor. eigenvalues are 1 +/- 1e-9
  >>> eigenvalues, eigenvectors = LA.eig(a)
  >>> eigenvalues
  array([1.+0j, 1.+0j])
  >>> eigenvectors.real
  array([[1., 0.],
         [0., 1.]])
  ```
