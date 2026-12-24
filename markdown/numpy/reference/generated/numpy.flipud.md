<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.flipud.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.flipud

**numpy.flipud(*m*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L120-L175)**
  축 0을 따라 요소의 순서를 뒤집습니다(위/아래).

  2차원 배열의 경우 각 열의 항목을 상하 방향으로 뒤집습니다. 행은 유지되지만 이전과 다른 순서로 나타납니다.

  **매개변수:**
    **m : array_like**
      입력 배열.

  **반환값:**
    **out : array_like**
      행의 순서가 뒤집힌 *m*의 뷰입니다. 뷰가 반환되므로 이 연산은 \(\mathcal O(1)\)입니다.

  더 보기

  **[`fliplr`](numpy.fliplr.md#numpy.fliplr "numpy.fliplr")**
    배열을 좌우 방향으로 뒤집습니다.

  **[`flip`](numpy.flip.md#numpy.flip "numpy.flip")**
    배열을 하나 이상의 차원에서 뒤집습니다.

  **[`rot90`](numpy.rot90.md#numpy.rot90 "numpy.rot90")**
    배열을 시계 반대 방향으로 회전합니다.

  참고 사항

  `m[::-1, ...]` 또는 `np.flip(m, axis=0)`과 동등합니다. 배열이 1차원 이상이어야 합니다.

  예제

  ```python
  >>> import numpy as np
  >>> A = np.diag([1.0, 2, 3])
  >>> A
  array([[1.,  0.,  0.],
         [0.,  2.,  0.],
         [0.,  0.,  3.]])
  >>> np.flipud(A)
  array([[0.,  0.,  3.],
         [0.,  2.,  0.],
         [1.,  0.,  0.]])
  ```

  ```python
  >>> rng = np.random.default_rng()
  >>> A = rng.normal(size=(2,3,5))
  >>> np.all(np.flipud(A) == A[::-1,...])
  True
  ```

  ```python
  >>> np.flipud([1,2])
  array([2, 1])
  ```
