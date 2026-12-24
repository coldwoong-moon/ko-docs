<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linalg.eigvals.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linalg.eigvals

**numpy.linalg.eigvals(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/linalg/_linalg.py#L1181-L1262)**
  일반 행렬의 고윳값을 계산합니다.

  [`eigvals`](#numpy.linalg.eigvals "numpy.linalg.eigvals")와 [`eig`](numpy.linalg.eig.md#numpy.linalg.eig "numpy.linalg.eig")의 주된 차이는 고유벡터를 반환하지 않는다는 점입니다.

  **매개변수:**
    **a : (…, M, M) array_like**
      고윳값을 계산할 복소수 또는 실수 값 행렬입니다.

  **반환값:**
    **w : (…, M,) ndarray**
      고윳값이며, 각각 중복도만큼 반복됩니다. 반드시 정렬되어 있지는 않으며, 실수 행렬이라고 해서 반드시 실수인 것도 아닙니다.

  **발생하는 예외:**
    **LinAlgError**
      고윳값 계산이 수렴하지 않는 경우.

  더 보기

  **[`eig`](numpy.linalg.eig.md#numpy.linalg.eig "numpy.linalg.eig")**
    일반 배열의 고윳값과 오른쪽 고유벡터입니다

  **[`eigvalsh`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.eigvalsh.html#numpy.linalg.eigvalsh "(numpyref에서)")**
    실수 대칭 또는 복소 에르미트(켤레 대칭) 배열의 고윳값입니다.

  **[`eigh`](numpy.linalg.eigh.md#numpy.linalg.eigh "numpy.linalg.eigh")**
    실수 대칭 또는 복소 에르미트(켤레 대칭) 배열의 고윳값과 고유벡터입니다.

  **[`scipy.linalg.eigvals`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.eigvals.html)**
    SciPy의 비슷한 함수입니다.

  참고 사항

  브로드캐스팅 규칙이 적용됩니다. 자세한 내용은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg") 문서를 참고하세요.

  일반 정사각 배열의 고윳값과 고유벡터를 계산하는 `_geev` LAPACK 루틴을 사용해 구현되었습니다.

  예제

  대각 행렬의 고윳값이 그 대각 요소라는 사실을 이용해, 행렬의 왼쪽에 직교 행렬 *Q*를 곱하고 오른쪽에 *Q.T*(*Q*의 전치)를 곱해도 “가운데” 행렬의 고윳값이 보존됨을 보여 주는 예입니다. 다시 말해 *Q*가 직교 행렬이면 `Q * A * Q.T`는 `A`와 같은 고윳값을 갖습니다:

  ```python
  >>> import numpy as np
  >>> from numpy import linalg as LA
  >>> x = np.random.random()
  >>> Q = np.array([[np.cos(x), -np.sin(x)], [np.sin(x), np.cos(x)]])
  >>> LA.norm(Q[0, :]), LA.norm(Q[1, :]), np.dot(Q[0, :],Q[1, :])
  (1.0, 1.0, 0.0)
  ```

  이제 대각 행렬의 한쪽에 `Q`를, 다른 쪽에 `Q.T`를 곱합니다:

  ```python
  >>> D = np.diag((-1,1))
  >>> LA.eigvals(D)
  array([-1. + 0.j,  1. + 0.j])
  >>> A = np.dot(Q, D)
  >>> A = np.dot(A, Q.T)
  >>> LA.eigvals(A)
  array([ 1., -1.])  # random
  ```
