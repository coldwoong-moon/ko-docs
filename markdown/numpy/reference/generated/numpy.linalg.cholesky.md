<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.cholesky.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.cholesky

**numpy.linalg.cholesky(*a*, */*, *, *upper=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L789-L888)**
  촐레스키 분해입니다.

  정사각 행렬 `a`의 하삼각 또는 상삼각 촐레스키 분해 `L * L.H` 또는 `U.H * U`를 반환합니다. 여기서 `L`은 하삼각 행렬, `U`는 상삼각 행렬이고, `.H`는 켤레 전치 연산자입니다(`a`가 실수 값이면 일반적인 전치입니다). `a`는 에르미트 행렬(실수 값이면 대칭 행렬)이고 양의 정부호여야 합니다. `a`가 에르미트 행렬인지 여부는 검사하지 않습니다. 또한 `a`의 하삼각 또는 상삼각 요소와 대각 요소만 사용합니다. 실제로는 `L` 또는 `U`만 반환됩니다.

  **매개변수:**
    **a : (…, M, M) array_like**
      에르미트(모든 요소가 실수이면 대칭)이며 양의 정부호인 입력 행렬입니다.

    **upper : bool**
      `True`이면 결과는 상삼각 촐레스키 인자여야 합니다. `False`이면 결과는 하삼각 촐레스키 인자여야 합니다. 기본값: `False`.

  **반환값:**
    **L : (…, M, M) array_like**
      *a*의 하삼각 또는 상삼각 촐레스키 인자입니다. *a*가 행렬 객체이면 행렬 객체를 반환합니다.

  **발생하는 예외:**
    **LinAlgError**
      분해에 실패한 경우. 예를 들어 *a*가 양의 정부호가 아닌 경우.

  더 보기

  **[`scipy.linalg.cholesky`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.cholesky.html)**
    SciPy의 비슷한 함수입니다.

  **[`scipy.linalg.cholesky_banded`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.cholesky_banded.html)**
    에르미트이며 양의 정부호인 띠 행렬을 촐레스키 분해합니다.

  **[`scipy.linalg.cho_factor`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.cho_factor.html)**
    [`scipy.linalg.cho_solve`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.cho_solve.html)에서 사용하기 위한 행렬의 촐레스키 분해입니다.

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  촐레스키 분해는 다음 식을 빠르게 푸는 방법으로 자주 사용됩니다

  \[A \mathbf{x} = \mathbf{b}\]

  (*A*가 에르미트/대칭이면서 양의 정부호일 때).

  먼저 다음 식에서 \(\mathbf{y}\)를 구합니다

  \[L \mathbf{y} = \mathbf{b},\]

  그런 다음 아래 식에서 \(\mathbf{x}\)를 구합니다

  \[L^{H} \mathbf{x} = \mathbf{y}.\]

  예제

  ```python
  >>> import numpy as np
  >>> A = np.array([[1,-2j],[2j,5]])
  >>> A
  array([[ 1.+0.j, -0.-2.j],
         [ 0.+2.j,  5.+0.j]])
  >>> L = np.linalg.cholesky(A)
  >>> L
  array([[1.+0.j, 0.+0.j],
         [0.+2.j, 1.+0.j]])
  >>> np.dot(L, L.T.conj()) # verify that L * L.H = A
  array([[1.+0.j, 0.-2.j],
         [0.+2.j, 5.+0.j]])
  >>> A = [[1,-2j],[2j,5]] # what happens if A is only array_like?
  >>> np.linalg.cholesky(A) # an ndarray object is returned
  array([[1.+0.j, 0.+0.j],
         [0.+2.j, 1.+0.j]])
  >>> # But a matrix object is returned if A is a matrix object
  >>> np.linalg.cholesky(np.matrix(A))
  matrix([[ 1.+0.j,  0.+0.j],
          [ 0.+2.j,  1.+0.j]])
  >>> # The upper-triangular Cholesky factor can also be obtained.
  >>> np.linalg.cholesky(A, upper=True)
  array([[1.-0.j, 0.-2.j],
         [0.-0.j, 1.-0.j]])
  ```
