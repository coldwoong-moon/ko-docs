<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ix_.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ix_

**numpy.ix_(args*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_index_tricks_impl.py#L31-L104)**
  여러 시퀀스에서 열린 메시(open mesh)를 구성합니다.

  이 함수는 N개의 1차원 시퀀스를 받아 각각 N차원인 N개의 출력을 반환합니다. 각 출력의 형상은 한 차원을 제외한 모든 차원에서 1이며, 형상 값이 1이 아닌 차원은 N개 차원을 차례로 순환합니다.

  [`ix_`](#numpy.ix_ "numpy.ix_")를 사용하면 외적(cross product)을 인덱싱하는 인덱스 배열을 빠르게 만들 수 있습니다. `a[np.ix_([1,3],[2,5])]`는 배열 `[[a[1,2] a[1,5]], [a[3,2] a[3,5]]]`를 반환합니다.

  **매개변수:**
    **args : 1차원 시퀀스**
      각 시퀀스는 정수 타입이거나 불리언 타입이어야 합니다. 불리언 시퀀스는 해당 차원의 불리언 마스크로 해석됩니다(`np.nonzero(boolean_sequence)`를 전달하는 것과 동등합니다).

  **반환값:**
    **out : ndarray의 튜플**
      각각 N차원인 N개의 배열이며, N은 입력 시퀀스의 수입니다. 이 배열들은 함께 열린 메시(open mesh)를 이룹니다.

  더 보기

  **[`ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)"), [`mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)"), [`meshgrid`](numpy.meshgrid.md#numpy.meshgrid "numpy.meshgrid")**

  예제

  ```python
  >>> import numpy as np
  >>> a = np.arange(10).reshape(2, 5)
  >>> a
  array([[0, 1, 2, 3, 4],
         [5, 6, 7, 8, 9]])
  >>> ixgrid = np.ix_([0, 1], [2, 4])
  >>> ixgrid
  (array([[0],
         [1]]), array([[2, 4]]))
  >>> ixgrid[0].shape, ixgrid[1].shape
  ((2, 1), (1, 2))
  >>> a[ixgrid]
  array([[2, 4],
         [7, 9]])
  ```

  ```python
  >>> ixgrid = np.ix_([True, True], [2, 4])
  >>> a[ixgrid]
  array([[2, 4],
         [7, 9]])
  >>> ixgrid = np.ix_([True, True], [False, False, True, False, True])
  >>> a[ixgrid]
  array([[2, 4],
         [7, 9]])
  ```
