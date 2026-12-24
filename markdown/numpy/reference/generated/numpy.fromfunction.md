<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.fromfunction.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.fromfunction

**numpy.fromfunction(*function*, *shape*, *, *dtype=<class 'float'>*, *like=None*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L1828-L1898)**
  각 좌표에 대해 함수를 실행하여 배열을 구성합니다.

  따라서 결과 배열은 좌표 `(x, y, z)`에서 값 `fn(x, y, z)`를 가집니다.

  **매개변수:**
    **function : callable**
      이 함수는 N개의 매개변수로 호출되며, N은 [`shape`](numpy.shape.md#numpy.shape "numpy.shape")의 랭크입니다. 각 매개변수는 특정 축을 따라 변하는 배열의 좌표를 나타냅니다. 예를 들어 [`shape`](numpy.shape.md#numpy.shape "numpy.shape")가 `(2, 2)`이면 매개변수는 `array([[0, 0], [1, 1]])`과 `array([[0, 1], [0, 1]])`이 됩니다

    **shape : (N,) tuple of ints**
      출력 배열의 형상이며, *function*에 전달되는 좌표 배열의 형상도 결정합니다.

    **dtype : data-type, optional**
      *function*에 전달되는 좌표 배열의 데이터 타입입니다. 기본적으로 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")은 float입니다.

    **like : array_like, optional**
      > NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **fromfunction : any**
      *function* 호출의 결과가 그대로 반환됩니다. 따라서 [`fromfunction`](#numpy.fromfunction "numpy.fromfunction")의 형상은 전적으로 *function*이 결정합니다. *function*이 스칼라 값을 반환하면 [`fromfunction`](#numpy.fromfunction "numpy.fromfunction")의 형상은 [`shape`](numpy.shape.md#numpy.shape "numpy.shape") 매개변수와 일치하지 않습니다.

  더 보기

  **[`indices`](numpy.indices.md#numpy.indices "numpy.indices"), [`meshgrid`](numpy.meshgrid.md#numpy.meshgrid "numpy.meshgrid")**

  참고 사항

  [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")과 *like* 이외의 키워드는 *function*에 전달됩니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.fromfunction(lambda i, j: i, (2, 2), dtype=np.float64)
  array([[0., 0.],
         [1., 1.]])
  ```

  ```python
  >>> np.fromfunction(lambda i, j: j, (2, 2), dtype=np.float64)
  array([[0., 1.],
         [0., 1.]])
  ```

  ```python
  >>> np.fromfunction(lambda i, j: i == j, (3, 3), dtype=np.int_)
  array([[ True, False, False],
         [False,  True, False],
         [False, False,  True]])
  ```

  ```python
  >>> np.fromfunction(lambda i, j: i + j, (3, 3), dtype=np.int_)
  array([[0, 1, 2],
         [1, 2, 3],
         [2, 3, 4]])
  ```
