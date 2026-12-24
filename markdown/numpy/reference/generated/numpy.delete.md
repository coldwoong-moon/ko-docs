<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.delete.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.delete

**numpy.delete(*arr*, *obj*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L5221-L5398)**
  축을 따라 부분 배열을 삭제한 새 배열을 반환합니다. 1차원 배열의 경우 *arr[obj]*가 반환하지 않는 항목을 반환합니다.

  **매개변수:**
    **arr : array_like**
      입력 배열.

    **obj : slice, int, array-like of ints or bools**
      지정한 축을 따라 제거할 부분 배열의 인덱스를 나타냅니다.

      버전 1.19.0에서 변경: 이제 불리언 인덱스는 정수 0과 1로 캐스팅되지 않고 제거할 요소의 마스크로 취급됩니다.

    **axis : int, optional**
      *obj*로 정의한 부분 배열을 삭제할 축입니다. *axis*가 None이면 *obj*를 평탄화된 배열에 적용합니다.

  **반환값:**
    **out : ndarray**
      *obj*로 지정한 요소를 제거한 *arr*의 복사본입니다. [`delete`](#numpy.delete "numpy.delete")는 제자리에서 수행되지 않는다는 점에 유의하세요. *axis*가 None이면 *out*은 평탄화된 배열입니다.

  더 보기

  **[`insert`](numpy.insert.md#numpy.insert "numpy.insert")**
    배열에 요소를 삽입합니다.

  **[`append`](numpy.append.md#numpy.append "numpy.append")**
    배열의 끝에 요소를 덧붙입니다.

  참고 사항

  불리언 마스크를 사용하는 편이 더 나은 경우가 많습니다. 예를 들면 다음과 같습니다.

  ```python
  >>> arr = np.arange(12) + 1
  >>> mask = np.ones(len(arr), dtype=np.bool)
  >>> mask[[0,2,4]] = False
  >>> result = arr[mask,...]
  ```

  이는 `np.delete(arr, [0,2,4], axis=0)`과 동등하지만 *mask*를 계속 사용할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> arr = np.array([[1,2,3,4], [5,6,7,8], [9,10,11,12]])
  >>> arr
  array([[ 1,  2,  3,  4],
         [ 5,  6,  7,  8],
         [ 9, 10, 11, 12]])
  >>> np.delete(arr, 1, 0)
  array([[ 1,  2,  3,  4],
         [ 9, 10, 11, 12]])
  ```

  ```python
  >>> np.delete(arr, np.s_[::2], 1)
  array([[ 2,  4],
         [ 6,  8],
         [10, 12]])
  >>> np.delete(arr, [1,3,5], None)
  array([ 1,  3,  5,  7,  8,  9, 10, 11, 12])
  ```
