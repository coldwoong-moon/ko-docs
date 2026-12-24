<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.count_nonzero.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.count_nonzero

**numpy.count_nonzero(*a*, *axis=None*, *, *keepdims=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L483-L546)**
  배열 `a`에서 0이 아닌 값의 수를 셉니다.

  0이 아닌 값이란 불리언 문맥에서 참으로 평가되는 값이며, 0이 아닌 모든 숫자와 비어 있지 않은 모든 문자열이 포함됩니다. 이 함수는 `a`(및 그 부분 배열)에서 0이 아닌 값인 요소의 수를 재귀적으로 셉니다.

  **매개변수:**
    **a : array_like**
      0이 아닌 값을 셀 배열입니다.

    **axis : int or tuple, optional**
      0이 아닌 값을 셀 축 또는 축의 튜플입니다. 기본값은 None이며, 이 경우 `a`를 평탄화한 배열을 따라 0이 아닌 값을 셉니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 세는 대상이 되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

  **반환값:**
    **count : int or array of int**
      주어진 축을 따른 배열의 0이 아닌 값의 수입니다. 축을 지정하지 않으면 배열에 있는 0이 아닌 값의 총수를 반환합니다.

  더 보기

  **[`nonzero`](numpy.nonzero.md#numpy.nonzero "numpy.nonzero")**
    0이 아닌 모든 값의 좌표를 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.count_nonzero(np.eye(4))
  np.int64(4)
  >>> a = np.array([[0, 1, 7, 0],
  ...               [3, 0, 2, 19]])
  >>> np.count_nonzero(a)
  np.int64(5)
  >>> np.count_nonzero(a, axis=0)
  array([1, 1, 2, 1])
  >>> np.count_nonzero(a, axis=1)
  array([2, 3])
  >>> np.count_nonzero(a, axis=1, keepdims=True)
  array([[2],
         [3]])
  ```
