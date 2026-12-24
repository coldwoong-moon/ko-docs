<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.triu.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.triu

**numpy.triu(*m*, *k=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L537-L579)**
  배열의 상삼각 부분입니다.

  *k*번째 대각선 아래의 요소를 0으로 만든 배열의 사본을 반환합니다. `ndim`이 2를 넘는 배열의 경우 [`triu`](#numpy.triu "numpy.triu")는 마지막 두 축에 적용됩니다.

  자세한 내용은 [`tril`](numpy.tril.md#numpy.tril "numpy.tril")의 문서를 참고하세요.

  더 보기

  **[`tril`](numpy.tril.md#numpy.tril "numpy.tril")**
    배열의 하삼각 부분

  예제

  ```python
  >>> import numpy as np
  >>> np.triu([[1,2,3],[4,5,6],[7,8,9],[10,11,12]], -1)
  array([[ 1,  2,  3],
         [ 4,  5,  6],
         [ 0,  8,  9],
         [ 0,  0, 12]])
  ```

  ```python
  >>> np.triu(np.arange(3*4*5).reshape(3, 4, 5))
  array([[[ 0,  1,  2,  3,  4],
          [ 0,  6,  7,  8,  9],
          [ 0,  0, 12, 13, 14],
          [ 0,  0,  0, 18, 19]],
         [[20, 21, 22, 23, 24],
          [ 0, 26, 27, 28, 29],
          [ 0,  0, 32, 33, 34],
          [ 0,  0,  0, 38, 39]],
         [[40, 41, 42, 43, 44],
          [ 0, 46, 47, 48, 49],
          [ 0,  0, 52, 53, 54],
          [ 0,  0,  0, 58, 59]]])
  ```
