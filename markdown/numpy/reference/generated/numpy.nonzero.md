<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nonzero.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nonzero

**numpy.nonzero(*a*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2031-L2115)**
  0이 아닌 요소의 인덱스를 반환합니다.

  *a*의 각 차원마다 하나씩, 그 차원에서 0이 아닌 요소의 인덱스를 담은 배열의 튜플을 반환합니다. *a*의 값은 항상 행 우선 C 스타일 순서로 검사하고 반환합니다.

  차원이 아니라 요소별로 인덱스를 묶으려면 0이 아닌 각 요소에 대해 행 하나를 반환하는 [`argwhere`](numpy.argwhere.md#numpy.argwhere "numpy.argwhere")를 사용하세요.

  **매개변수:**
    **a : array_like**
      입력 배열.

  **반환값:**
    **tuple_of_arrays : tuple**
      0이 아닌 요소의 인덱스입니다.

  더 보기

  **[`flatnonzero`](numpy.flatnonzero.md#numpy.flatnonzero "numpy.flatnonzero")**
    입력 배열을 평탄화한 버전에서 0이 아닌 인덱스를 반환합니다.

  **[`ndarray.nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.nonzero.html#numpy.ndarray.nonzero "(numpyref에서)")**
    동등한 ndarray 메서드입니다.

  **[`count_nonzero`](numpy.count_nonzero.md#numpy.count_nonzero "numpy.count_nonzero")**
    입력 배열에서 0이 아닌 요소의 개수를 셉니다.

  참고 사항

  0이 아닌 값은 `a[nonzero(a)]`로 얻을 수 있지만, 0차원 배열을 올바르게 처리하는 `x[x.astype(np.bool)]` 또는 `x[x != 0]`를 대신 사용하는 것을 권장합니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([[3, 0, 0], [0, 4, 0], [5, 6, 0]])
  >>> x
  array([[3, 0, 0],
         [0, 4, 0],
         [5, 6, 0]])
  >>> np.nonzero(x)
  (array([0, 1, 2, 2]), array([0, 1, 0, 1]))
  ```

  ```python
  >>> x[np.nonzero(x)]
  array([3, 4, 5, 6])
  >>> np.transpose(np.nonzero(x))
  array([[0, 0],
         [1, 1],
         [2, 0],
         [2, 1]])
  ```

  `nonzero`의 일반적인 용도는 배열에서 조건이 True인 인덱스를 찾는 것입니다. 배열 *a*가 주어지면 조건 *a* > 3은 불리언 배열이고 False는 0으로 해석되므로, np.nonzero(a > 3)은 조건이 참인 *a*의 인덱스를 산출합니다.

  ```python
  >>> a = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
  >>> a > 3
  array([[False, False, False],
         [ True,  True,  True],
         [ True,  True,  True]])
  >>> np.nonzero(a > 3)
  (array([1, 1, 1, 2, 2, 2]), array([0, 1, 2, 0, 1, 2]))
  ```

  이 결과로 *a*를 인덱싱하는 것은 마스크를 직접 사용하는 것과 동등합니다.

  ```python
  >>> a[np.nonzero(a > 3)]
  array([4, 5, 6, 7, 8, 9])
  >>> a[a > 3]  # prefer this spelling
  array([4, 5, 6, 7, 8, 9])
  ```

  `nonzero`는 배열의 메서드로도 호출할 수 있습니다.

  ```python
  >>> (a > 3).nonzero()
  (array([1, 1, 1, 2, 2, 2]), array([0, 1, 2, 0, 1, 2]))
  ```
