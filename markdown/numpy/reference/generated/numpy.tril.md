<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.tril.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.tril

**numpy.tril(*m*, *k=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L481-L534)**
  배열의 하삼각 부분입니다.

  *k*번째 대각선 위의 요소를 0으로 만든 배열의 사본을 반환합니다. `ndim`이 2를 넘는 배열의 경우 [`tril`](#numpy.tril "numpy.tril")은 마지막 두 축에 적용됩니다.

  **매개변수:**
    **m : array_like, shape (…, M, N)**
      입력 배열.

    **k : int, optional**
      이 대각선 위의 요소를 0으로 만듭니다. *k = 0*(기본값)은 주대각선이고, *k < 0*은 그 아래, *k > 0*은 그 위입니다.

  **반환값:**
    **tril : ndarray, shape (…, M, N)**
      *m*의 하삼각 부분이며, *m*과 형상 및 데이터 타입이 같습니다.

  더 보기

  **[`triu`](numpy.triu.md#numpy.triu "numpy.triu")**
    같은 기능이며, 상삼각 부분에만 적용됩니다

  예제

  ```python
  >>> import numpy as np
  >>> np.tril([[1,2,3],[4,5,6],[7,8,9],[10,11,12]], -1)
  array([[ 0,  0,  0],
         [ 4,  0,  0],
         [ 7,  8,  0],
         [10, 11, 12]])
  ```

  ```python
  >>> np.tril(np.arange(3*4*5).reshape(3, 4, 5))
  array([[[ 0,  0,  0,  0,  0],
          [ 5,  6,  0,  0,  0],
          [10, 11, 12,  0,  0],
          [15, 16, 17, 18,  0]],
         [[20,  0,  0,  0,  0],
          [25, 26,  0,  0,  0],
          [30, 31, 32,  0,  0],
          [35, 36, 37, 38,  0]],
         [[40,  0,  0,  0,  0],
          [45, 46,  0,  0,  0],
          [50, 51, 52,  0,  0],
          [55, 56, 57, 58,  0]]])
  ```
