<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.swapaxes.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.swapaxes

**numpy.swapaxes(*a*, *axis1*, *axis2*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L552-L597)**
  배열의 두 축을 서로 바꿉니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **axis1 : int**
      첫 번째 축입니다.

    **axis2 : int**
      두 번째 축입니다.

  **반환값:**
    **a_swapped : ndarray**
      NumPy >= 1.10.0에서는 *a*가 ndarray이면 *a*의 뷰를 반환하고, 그렇지 않으면 새 배열을 생성합니다. 이전 NumPy 버전에서는 축의 순서가 바뀔 때만 *a*의 뷰를 반환하고, 그렇지 않으면 입력 배열을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([[1,2,3]])
  >>> np.swapaxes(x,0,1)
  array([[1],
         [2],
         [3]])
  ```

  ```python
  >>> x = np.array([[[0,1],[2,3]],[[4,5],[6,7]]])
  >>> x
  array([[[0, 1],
          [2, 3]],
         [[4, 5],
          [6, 7]]])
  ```

  ```python
  >>> np.swapaxes(x,0,2)
  array([[[0, 4],
          [2, 6]],
         [[1, 5],
          [3, 7]]])
  ```
