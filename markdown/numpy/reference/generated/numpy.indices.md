<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.indices.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.indices

**numpy.indices(*dimensions*, *dtype=<class 'int'>*, *sparse=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L1726-L1825)**
  격자의 인덱스를 나타내는 배열을 반환합니다.

  하위 배열이 해당 축을 따라서만 변하는 인덱스 값 0, 1, …을 담는 배열을 계산합니다.

  **매개변수:**
    **dimensions : sequence of ints**
      격자의 형상입니다.

    **dtype : dtype, 선택 사항**
      결과의 데이터 타입입니다.

    **sparse : 불리언, 선택 사항**
      밀집 표현 대신 격자의 희소 표현을 반환합니다. 기본값은 False입니다.

  **반환값:**
    **grid : ndarray 하나 또는 ndarray의 튜플**
      **sparse가 False인 경우:**
        격자 인덱스의 배열 하나를 반환하며, `grid.shape = (len(dimensions),) + tuple(dimensions)`입니다.

      **sparse가 True인 경우:**
        배열의 튜플을 반환하며, `grid[i].shape = (1, ..., 1, dimensions[i], 1, ..., 1)`이고 dimensions[i]는 i번째 자리에 있습니다

  더 보기

  **[`mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)"), [`ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)"), [`meshgrid`](numpy.meshgrid.md#numpy.meshgrid "numpy.meshgrid")**

  참고 사항

  밀집 표현인 경우의 출력 형상은 차원의 튜플 앞에 차원 수를 붙여 얻습니다. 즉 *dimensions*가 길이 `N`인 튜플 `(r0, ..., rN-1)`이면 출력 형상은 `(N, r0, ..., rN-1)`입니다.

  하위 배열 `grid[k]`는 `k-th` 축을 따른 인덱스의 N차원 배열을 담습니다. 명시적으로 쓰면 다음과 같습니다:

  ```python
  grid[k, i0, i1, ..., iN-1] = ik
  ```

  예제

  ```python
  >>> import numpy as np
  >>> grid = np.indices((2, 3))
  >>> grid.shape
  (2, 2, 3)
  >>> grid[0]        # row indices
  array([[0, 0, 0],
         [1, 1, 1]])
  >>> grid[1]        # column indices
  array([[0, 1, 2],
         [0, 1, 2]])
  ```

  이 인덱스는 배열의 인덱스로 사용할 수 있습니다.

  ```python
  >>> x = np.arange(20).reshape(5, 4)
  >>> row, col = np.indices((2, 3))
  >>> x[row, col]
  array([[0, 1, 2],
         [4, 5, 6]])
  ```

  위 예제에서는 `x[:2, :3]`으로 필요한 요소를 직접 추출하는 편이 더 간단하다는 점을 참고하십시오.

  sparse를 true로 설정하면 격자가 희소 표현으로 반환됩니다.

  ```python
  >>> i, j = np.indices((2, 3), sparse=True)
  >>> i.shape
  (2, 1)
  >>> j.shape
  (1, 3)
  >>> i        # row indices
  array([[0],
         [1]])
  >>> j        # column indices
  array([[0, 1, 2]])
  ```
