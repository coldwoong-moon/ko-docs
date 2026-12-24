<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.shape.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.shape

**numpy.shape(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2122-L2168)**
  배열의 형상을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

  **반환값:**
    **shape : tuple of ints**
      형상 튜플의 요소는 대응하는 배열 차원의 길이를 나타냅니다.

  더 보기

  **[`len`](../../../python/builtins/functions.md#len "(in Python v3.15)")**
    `N>=1`인 N차원 배열의 경우 `len(a)`는 `np.shape(a)[0]`과 동등합니다.

  **[`ndarray.shape`](numpy.ndarray.shape.md#numpy.ndarray.shape "numpy.ndarray.shape")**
    동등한 배열 메서드입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.shape(np.eye(3))
  (3, 3)
  >>> np.shape([[1, 3]])
  (1, 2)
  >>> np.shape([0])
  (1,)
  >>> np.shape(0)
  ()
  ```

  ```python
  >>> a = np.array([(1, 2), (3, 4), (5, 6)],
  ...              dtype=[('x', 'i4'), ('y', 'i4')])
  >>> np.shape(a)
  (3,)
  >>> a.shape
  (3,)
  ```
