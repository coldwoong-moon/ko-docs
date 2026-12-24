<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.T.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.T

**ndarray.T**
  전치된 배열의 뷰입니다.

  `self.transpose()`와 같습니다.

  더 보기

  **[`transpose`](numpy.transpose.md#numpy.transpose "numpy.transpose")**

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 4]])
  >>> a
  array([[1, 2],
         [3, 4]])
  >>> a.T
  array([[1, 3],
         [2, 4]])
  ```

  ```python
  >>> a = np.array([1, 2, 3, 4])
  >>> a
  array([1, 2, 3, 4])
  >>> a.T
  array([1, 2, 3, 4])
  ```
