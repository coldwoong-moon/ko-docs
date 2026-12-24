<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.where.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.where

**numpy.where(*condition*, [*x*, *y*, ]*/*)**
  *condition*에 따라 *x* 또는 *y*에서 선택한 요소를 반환합니다.

  참고

  *condition*만 제공하면 이 함수는 `np.asarray(condition).nonzero()`의 축약형입니다. 서브클래스에서도 올바르게 동작하므로 [`nonzero`](numpy.nonzero.md#numpy.nonzero "numpy.nonzero")를 직접 사용하는 것이 좋습니다. 이 문서의 나머지 부분은 세 인수를 모두 제공하는 경우만 다룹니다.

  **매개변수:**
    **condition : array_like, bool**
      True인 곳에서는 *x*를, 그렇지 않은 곳에서는 *y*를 내놓습니다.

    **x, y : array_like**
      선택할 값입니다. *x*, *y*, *condition*은 어떤 형상으로 브로드캐스트할 수 있어야 합니다.

  **반환값:**
    **out : ndarray**
      *condition*이 True인 곳에는 *x*의 요소를, 그 밖의 곳에는 *y*의 요소를 가진 배열입니다.

  더 보기

  **[`choose`](https://numpy.org/doc/2.5/reference/generated/numpy.choose.html#numpy.choose "(numpyref에서)")**

  **[`nonzero`](numpy.nonzero.md#numpy.nonzero "numpy.nonzero")**
    x와 y를 생략할 때 호출되는 함수입니다

  참고 사항

  모든 배열이 1차원이면 [`where`](#numpy.where "numpy.where")는 다음과 동등합니다:

  ```python
  [xv if c else yv
   for c, xv, yv in zip(condition, x, y)]
  ```

  예제

  ```python
  >>> import numpy as np
  >>> a = np.arange(10)
  >>> a
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  >>> np.where(a < 5, a, 10*a)
  array([ 0,  1,  2,  3,  4, 50, 60, 70, 80, 90])
  ```

  다차원 배열에도 사용할 수 있습니다.

  ```python
  >>> np.where([[True, False], [True, True]],
  ...          [[1, 2], [3, 4]],
  ...          [[9, 8], [7, 6]])
  array([[1, 8],
         [3, 4]])
  ```

  x, y, 조건의 형상은 함께 브로드캐스트됩니다.

  ```python
  >>> x, y = np.ogrid[:3, :4]
  >>> np.where(x < y, x, 10 + y)  # both x and 10+y are broadcast
  array([[10,  0,  0,  0],
         [10, 11,  1,  1],
         [10, 11, 12,  2]])
  ```

  ```python
  >>> a = np.array([[0, 1, 2],
  ...               [0, 2, 4],
  ...               [0, 3, 6]])
  >>> np.where(a < 4, a, -1)  # -1 is broadcast
  array([[ 0,  1,  2],
         [ 0,  2, -1],
         [ 0,  3, -1]])
  ```
