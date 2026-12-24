<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.rot90.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.rot90

**numpy.rot90(*m*, *k=1*, *axes=(0, 1)*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L180-L277)**
  axes로 지정한 평면에서 배열을 90도 회전합니다.

  회전 방향은 첫 번째 축에서 두 번째 축을 향합니다. 즉, 기본 *k*와 *axes*를 사용하는 2차원 배열의 경우 시계 반대 방향으로 회전합니다.

  **매개변수:**
    **m : array_like**
      2차원 이상의 배열입니다.

    **k : 정수**
      배열을 90도 회전하는 횟수입니다.

    **axes : (2,) array_like**
      배열은 이 축들이 정의하는 평면에서 회전합니다. 축은 서로 달라야 합니다.

  **반환값:**
    **y : ndarray**
      *m*을 회전한 뷰입니다.

  더 보기

  **[`flip`](numpy.flip.md#numpy.flip "numpy.flip")**
    주어진 축을 따라 배열 요소의 순서를 뒤집습니다.

  **[`fliplr`](numpy.fliplr.md#numpy.fliplr "numpy.fliplr")**
    배열을 가로로 뒤집습니다.

  **[`flipud`](numpy.flipud.md#numpy.flipud "numpy.flipud")**
    배열을 세로로 뒤집습니다.

  참고 사항

  `rot90(m, k=1, axes=(1,0))`은 `rot90(m, k=1, axes=(0,1))`의 역방향 회전입니다.

  `rot90(m, k=1, axes=(1,0))`은 `rot90(m, k=-1, axes=(0,1))`과 동등합니다.

  예제

  ```python
  >>> import numpy as np
  >>> m = np.array([[1,2],[3,4]], int)
  >>> m
  array([[1, 2],
         [3, 4]])
  >>> np.rot90(m)
  array([[2, 4],
         [1, 3]])
  >>> np.rot90(m, 2)
  array([[4, 3],
         [2, 1]])
  >>> m = np.arange(8).reshape((2,2,2))
  >>> np.rot90(m, 1, (1,2))
  array([[[1, 3],
          [0, 2]],
         [[5, 7],
          [4, 6]]])
  ```
