<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.argwhere.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.argwhere

**numpy.argwhere(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L620-L668)**
  0이 아닌 배열 요소의 인덱스를 요소별로 묶어 찾습니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

  **반환값:**
    **index_array : (N, a.ndim) ndarray**
      0이 아닌 요소의 인덱스입니다. 인덱스는 요소별로 묶입니다. 이 배열의 형상은 `(N, a.ndim)`이며, 여기서 `N`은 0이 아닌 항목의 수입니다.

  더 보기

  **[`where`](numpy.where.md#numpy.where "numpy.where"), [`nonzero`](numpy.nonzero.md#numpy.nonzero "numpy.nonzero")**

  참고 사항

  `np.argwhere(a)`는 `np.transpose(np.nonzero(a))`와 거의 같지만, 0차원 배열에 대해 올바른 형상의 결과를 만듭니다.

  `argwhere`의 출력은 배열을 인덱싱하는 데 적합하지 않습니다. 이 목적에는 대신 `nonzero(a)`를 사용하세요.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(6).reshape(2,3)
  >>> x
  array([[0, 1, 2],
         [3, 4, 5]])
  >>> np.argwhere(x>1)
  array([[0, 2],
         [1, 0],
         [1, 1],
         [1, 2]])
  ```
