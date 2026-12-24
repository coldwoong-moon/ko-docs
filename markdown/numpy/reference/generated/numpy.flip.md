<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.flip.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.flip

**numpy.flip(*m*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L284-L372)**
  주어진 축을 따라 배열 요소의 순서를 뒤집습니다.

  배열의 형상은 유지되지만 요소의 순서가 바뀝니다.

  **매개변수:**
    **m : array_like**
      입력 배열.

    **axis : None or int or tuple of ints, optional**
      뒤집을 축 또는 축들입니다. 기본값인 axis=None은 입력 배열의 모든 축을 뒤집습니다. axis가 음수이면 마지막 축부터 첫 번째 축 방향으로 셉니다.

      axis가 int의 튜플이면 튜플에 지정된 모든 축에 대해 뒤집기를 수행합니다.

  **반환값:**
    **out : array_like**
      axis의 항목 순서가 뒤집힌 *m*의 뷰입니다. 뷰가 반환되므로 이 연산은 상수 시간에 수행됩니다.

  더 보기

  **[`flipud`](numpy.flipud.md#numpy.flipud "numpy.flipud")**
    배열을 수직으로 뒤집습니다(axis=0).

  **[`fliplr`](numpy.fliplr.md#numpy.fliplr "numpy.fliplr")**
    배열을 수평으로 뒤집습니다(axis=1).

  참고 사항

  flip(m, 0)은 flipud(m)과 동등합니다.

  flip(m, 1)은 fliplr(m)과 동등합니다.

  flip(m, n)은 위치 n에 `::-1`이 있는 `m[...,::-1,...]`에 해당합니다.

  flip(m)은 모든 위치에 `::-1`이 있는 `m[::-1,::-1,...,::-1]`에 해당합니다.

  flip(m, (0, 1))은 위치 0과 위치 1에 `::-1`이 있는 `m[::-1,::-1,...]`에 해당합니다.

  예제

  ```python
  >>> import numpy as np
  >>> A = np.arange(8).reshape((2,2,2))
  >>> A
  array([[[0, 1],
          [2, 3]],
         [[4, 5],
          [6, 7]]])
  >>> np.flip(A, 0)
  array([[[4, 5],
          [6, 7]],
         [[0, 1],
          [2, 3]]])
  >>> np.flip(A, 1)
  array([[[2, 3],
          [0, 1]],
         [[6, 7],
          [4, 5]]])
  >>> np.flip(A)
  array([[[7, 6],
          [5, 4]],
         [[3, 2],
          [1, 0]]])
  >>> np.flip(A, (0, 2))
  array([[[5, 4],
          [7, 6]],
         [[1, 0],
          [3, 2]]])
  >>> rng = np.random.default_rng()
  >>> A = rng.normal(size=(3,4,5))
  >>> np.all(np.flip(A,2) == A[:,:,::-1,...])
  True
  ```
