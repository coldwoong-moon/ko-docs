<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.repeat.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.repeat

**numpy.repeat(*a*, *repeats*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L437-L481)**
  배열의 각 요소를 자기 자신 뒤에 반복합니다

  **매개변수:**
    **a : array_like**
      입력 배열.

    **repeats : int or array of ints**
      각 요소의 반복 횟수입니다. *repeats*는 주어진 축의 형상에 맞게 브로드캐스트됩니다.

    **axis : int, optional**
      값을 반복할 축입니다. 기본적으로 평탄화한 입력 배열을 사용하고 평탄한 출력 배열을 반환합니다.

  **반환값:**
    **repeated_array : ndarray**
      주어진 축을 제외하고 *a*와 형상이 같은 출력 배열입니다.

  더 보기

  **[`tile`](numpy.tile.md#numpy.tile "numpy.tile")**
    배열을 타일처럼 반복합니다.

  **[`unique`](numpy.unique.md#numpy.unique "numpy.unique")**
    배열의 고유한 요소를 찾습니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.repeat(3, 4)
  array([3, 3, 3, 3])
  >>> x = np.array([[1,2],[3,4]])
  >>> np.repeat(x, 2)
  array([1, 1, 2, 2, 3, 3, 4, 4])
  >>> np.repeat(x, 3, axis=1)
  array([[1, 1, 1, 2, 2, 2],
         [3, 3, 3, 4, 4, 4]])
  >>> np.repeat(x, [1, 2], axis=0)
  array([[1, 2],
         [3, 4],
         [3, 4]])
  ```
