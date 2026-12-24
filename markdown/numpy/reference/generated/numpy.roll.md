<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.roll.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.roll

**numpy.roll(*a*, *shift*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L1226-L1329)**
  주어진 축을 따라 배열 요소를 굴립니다.

  마지막 위치를 넘어가는 요소는 첫 번째 위치에 다시 나타납니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **shift : int or tuple of ints**
      요소를 이동할 자리 수입니다. 튜플이면 *axis*는 크기가 같은 튜플이어야 하며, 주어진 각 축은 대응하는 수만큼 이동합니다. *axis*가 정수의 튜플인데 이 값이 정수이면 주어진 모든 축에 같은 값을 사용합니다.

    **axis : int or tuple of ints, optional**
      요소를 이동할 축입니다. 기본적으로 이동하기 전에 배열을 평탄화하고, 이동한 뒤 원래 형상으로 복원합니다.

  **반환값:**
    **res : ndarray**
      *a*와 형상이 같은 출력 배열입니다.

  더 보기

  **[`rollaxis`](https://numpy.org/doc/2.5/reference/generated/numpy.rollaxis.html#numpy.rollaxis "(numpyref에서)")**
    지정한 축을 주어진 위치에 놓일 때까지 뒤로 굴립니다.

  참고 사항

  여러 차원에 대해 동시에 롤링하는 것을 지원합니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(10)
  >>> np.roll(x, 2)
  array([8, 9, 0, 1, 2, 3, 4, 5, 6, 7])
  >>> np.roll(x, -2)
  array([2, 3, 4, 5, 6, 7, 8, 9, 0, 1])
  ```

  ```python
  >>> x2 = np.reshape(x, (2, 5))
  >>> x2
  array([[0, 1, 2, 3, 4],
         [5, 6, 7, 8, 9]])
  >>> np.roll(x2, 1)
  array([[9, 0, 1, 2, 3],
         [4, 5, 6, 7, 8]])
  >>> np.roll(x2, -1)
  array([[1, 2, 3, 4, 5],
         [6, 7, 8, 9, 0]])
  >>> np.roll(x2, 1, axis=0)
  array([[5, 6, 7, 8, 9],
         [0, 1, 2, 3, 4]])
  >>> np.roll(x2, -1, axis=0)
  array([[5, 6, 7, 8, 9],
         [0, 1, 2, 3, 4]])
  >>> np.roll(x2, 1, axis=1)
  array([[4, 0, 1, 2, 3],
         [9, 5, 6, 7, 8]])
  >>> np.roll(x2, -1, axis=1)
  array([[1, 2, 3, 4, 0],
         [6, 7, 8, 9, 5]])
  >>> np.roll(x2, (1, 1), axis=(1, 0))
  array([[9, 5, 6, 7, 8],
         [4, 0, 1, 2, 3]])
  >>> np.roll(x2, (2, 1), axis=(1, 0))
  array([[8, 9, 5, 6, 7],
         [3, 4, 0, 1, 2]])
  ```
