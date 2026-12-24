<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.moveaxis.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.moveaxis

**numpy.moveaxis(*a*, *source*, *destination*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L1489-L1556)**
  배열의 축을 새 위치로 옮깁니다.

  다른 축은 원래 순서를 유지합니다.

  **매개변수:**
    **a : np.ndarray**
      축의 순서를 바꿀 배열입니다.

    **source : int or sequence of int**
      이동할 축의 원래 위치입니다. 서로 달라야 합니다.

    **destination : int or sequence of int**
      원래 축 각각의 목적지 위치입니다. 이 값들도 서로 달라야 합니다.

  **반환값:**
    **result : np.ndarray**
      축이 이동된 배열입니다. 이 배열은 입력 배열의 뷰입니다.

  더 보기

  **[`transpose`](numpy.transpose.md#numpy.transpose "numpy.transpose")**
    배열의 차원을 재배열합니다.

  **[`swapaxes`](numpy.swapaxes.md#numpy.swapaxes "numpy.swapaxes")**
    배열의 두 축을 서로 바꿉니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.zeros((3, 4, 5))
  >>> np.moveaxis(x, 0, -1).shape
  (4, 5, 3)
  >>> np.moveaxis(x, -1, 0).shape
  (5, 3, 4)
  ```

  다음은 모두 같은 결과를 냅니다:

  ```python
  >>> np.transpose(x).shape
  (5, 4, 3)
  >>> np.swapaxes(x, 0, -1).shape
  (5, 4, 3)
  >>> np.moveaxis(x, [0, 1], [-1, -2]).shape
  (5, 4, 3)
  >>> np.moveaxis(x, [0, 1, 2], [-1, -2, -3]).shape
  (5, 4, 3)
  ```
