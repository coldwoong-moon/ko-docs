<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.eigh.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.eigh

**numpy.linalg.eigh(*a*, *UPLO='L'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L1513-L1657)**
  복소 에르미트(켤레 대칭) 행렬 또는 실수 대칭 행렬의 고윳값과 고유벡터를 반환합니다.

  두 개의 객체를 반환합니다. 하나는 *a*의 고윳값을 담은 1차원 배열이고, 다른 하나는 대응하는 고유벡터를 (열로) 담은 2차원 정사각 배열 또는 행렬(입력 타입에 따라 다름)입니다.

  **매개변수:**
    **a : (…, M, M) array**
      고윳값과 고유벡터를 계산할 에르미트 행렬 또는 실수 대칭 행렬입니다.

    **UPLO : {‘L’, ‘U’}, optional**
      계산을 *a*의 하삼각 부분(‘L’, 기본값)으로 할지 상삼각 부분(‘U’)으로 할지를 지정합니다. 이 값과 관계없이 에르미트 행렬의 개념을 유지하기 위해 계산에서는 대각 성분의 실수부만 고려합니다. 따라서 대각 성분의 허수부는 항상 0으로 취급됩니다.

  **반환값:**
    **다음 어트리뷰트를 가진 namedtuple입니다.**

    **eigenvalues : (…, M) ndarray**
      오름차순으로 정렬된 고윳값이며, 각각 중복도만큼 반복됩니다.

    **eigenvectors : {(…, M, M) ndarray, (…, M, M) matrix}**
      열 `eigenvectors[:, i]`는 고윳값 `eigenvalues[i]`에 대응하는 정규화된 고유벡터입니다. *a*가 행렬 객체이면 행렬 객체를 반환합니다.

  **발생하는 예외:**
    **LinAlgError**
      고윳값 계산이 수렴하지 않는 경우.

  더 보기

  **[`eigvalsh`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eigvalsh.html#numpy.linalg.eigvalsh "(numpyref에서)")**
    실수 대칭 또는 복소 에르미트(켤레 대칭) 배열의 고윳값입니다.

  **[`eig`](numpy.linalg.eig.md#numpy.linalg.eig "numpy.linalg.eig")**
    비대칭 배열의 고윳값과 우고유벡터입니다.

  **[`eigvals`](numpy.linalg.eigvals.md#numpy.linalg.eigvals "numpy.linalg.eigvals")**
    비대칭 배열의 고윳값입니다.

  **[`scipy.linalg.eigh`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigh.html)**
    SciPy의 비슷한 함수입니다(다만 일반화된 고윳값 문제도 풉니다).

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  고윳값/고유벡터는 LAPACK 루틴 `_syevd`, `_heevd`를 사용하여 계산합니다.

  실수 대칭 행렬 또는 복소 에르미트 행렬의 고윳값은 항상 실수입니다. [[1]](#rc702e98a756a-1) (열) 고유벡터의 배열 *eigenvalues*는 유니터리이며, *a*, *eigenvalues*, *eigenvectors*는 식 `dot(a, eigenvectors[:, i]) = eigenvalues[i] * eigenvectors[:, i]`를 만족합니다.

  참고 문헌

  [[1](#id1)]

  G. Strang, *Linear Algebra and Its Applications*, 2nd Ed., Orlando,
  FL, Academic Press, Inc., 1980, pg. 222.

  예제

  ```python
  >>> import numpy as np
  >>> from numpy import linalg as LA
  >>> a = np.array([[1, -2j], [2j, 5]])
  >>> a
  array([[ 1.+0.j, -0.-2.j],
         [ 0.+2.j,  5.+0.j]])
  >>> eigenvalues, eigenvectors = LA.eigh(a)
  >>> eigenvalues
  array([0.17157288, 5.82842712])
  >>> eigenvectors
  array([[-0.92387953+0.j        , -0.38268343+0.j        ], # may vary
         [ 0.        +0.38268343j,  0.        -0.92387953j]])
  ```

  ```python
  >>> (np.dot(a, eigenvectors[:, 0]) -
  ... eigenvalues[0] * eigenvectors[:, 0])  # verify 1st eigenval/vec pair
  array([5.55111512e-17+0.0000000e+00j, 0.00000000e+00+1.2490009e-16j])
  >>> (np.dot(a, eigenvectors[:, 1]) -
  ... eigenvalues[1] * eigenvectors[:, 1])  # verify 2nd eigenval/vec pair
  array([0.+0.j, 0.+0.j])
  ```

  ```python
  >>> A = np.matrix(a) # what happens if input is a matrix object
  >>> A
  matrix([[ 1.+0.j, -0.-2.j],
          [ 0.+2.j,  5.+0.j]])
  >>> eigenvalues, eigenvectors = LA.eigh(A)
  >>> eigenvalues
  array([0.17157288, 5.82842712])
  >>> eigenvectors
  matrix([[-0.92387953+0.j        , -0.38268343+0.j        ], # may vary
          [ 0.        +0.38268343j,  0.        -0.92387953j]])
  ```

  ```python
  >>> # demonstrate the treatment of the imaginary part of the diagonal
  >>> a = np.array([[5+2j, 9-2j], [0+2j, 2-1j]])
  >>> a
  array([[5.+2.j, 9.-2.j],
         [0.+2.j, 2.-1.j]])
  >>> # with UPLO='L' this is numerically equivalent to using LA.eig() with:
  >>> b = np.array([[5.+0.j, 0.-2.j], [0.+2.j, 2.-0.j]])
  >>> b
  array([[5.+0.j, 0.-2.j],
         [0.+2.j, 2.+0.j]])
  >>> wa, va = LA.eigh(a)
  >>> wb, vb = LA.eig(b)
  >>> wa
  array([1., 6.])
  >>> wb
  array([6.+0.j, 1.+0.j])
  >>> va
  array([[-0.4472136 +0.j        , -0.89442719+0.j        ], # may vary
         [ 0.        +0.89442719j,  0.        -0.4472136j ]])
  >>> vb
  array([[ 0.89442719+0.j       , -0.        +0.4472136j],
         [-0.        +0.4472136j,  0.89442719+0.j       ]])
  ```
