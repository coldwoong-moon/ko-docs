<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.append.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.append

**numpy.append(*arr*, *values*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L5593-L5660)**
  배열 끝에 값을 덧붙입니다.

  **매개변수:**
    **arr : array_like**
      값은 이 배열의 복사본에 추가됩니다.

    **values : array_like**
      이 값들은 *arr*의 복사본에 추가됩니다. 올바른 형상(*axis*를 제외하고 *arr*과 같은 형상)이어야 합니다. *axis*를 지정하지 않으면 *values*는 어떤 형상이든 될 수 있으며 사용하기 전에 평탄화됩니다.

    **axis : int, optional**
      *values*를 추가할 축입니다. *axis*를 지정하지 않으면 *arr*과 *values*를 모두 사용하기 전에 평탄화합니다.

  **반환값:**
    **append : ndarray**
      *axis*에 *values*를 추가한 *arr*의 복사본입니다. [`append`](#numpy.append "numpy.append")는 제자리에서 수행되지 않으며, 새 배열을 할당하여 채운다는 점에 유의하세요. *axis*가 None이면 *out*은 평탄화된 배열입니다.

  더 보기

  **[`insert`](numpy.insert.md#numpy.insert "numpy.insert")**
    배열에 요소를 삽입합니다.

  **[`delete`](numpy.delete.md#numpy.delete "numpy.delete")**
    배열에서 요소를 삭제합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.append([1, 2, 3], [[4, 5, 6], [7, 8, 9]])
  array([1, 2, 3, ..., 7, 8, 9])
  ```

  *axis*를 지정하면 *values*의 형상이 올바라야 합니다.

  ```python
  >>> np.append([[1, 2, 3], [4, 5, 6]], [[7, 8, 9]], axis=0)
  array([[1, 2, 3],
         [4, 5, 6],
         [7, 8, 9]])
  ```

  ```python
  >>> np.append([[1, 2, 3], [4, 5, 6]], [7, 8, 9], axis=0)
  Traceback (most recent call last):
      ...
  ValueError: all the input arrays must have same number of dimensions, but
  the array at index 0 has 2 dimension(s) and the array at index 1 has 1
  dimension(s)
  ```

  ```python
  >>> a = np.array([1, 2], dtype=np.int_)
  >>> c = np.append(a, [])
  >>> c
  array([1., 2.])
  >>> c.dtype
  float64
  ```

  빈 ndarray의 기본 dtype은 [`float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")이므로, dtype이 [`int64`](../arrays.scalars.md#numpy.int64 "numpy.int64")인 값을 추가하면 출력의 dtype은 [`float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")가 됩니다.
