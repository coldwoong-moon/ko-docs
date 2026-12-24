<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.diff.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.diff

**numpy.diff(*a*, *n=1*, *axis=-1*, *prepend=<no value>*, *append=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L1414-L1543)**
  주어진 축을 따라 n차 이산 차분을 계산합니다.

  1차 차분은 주어진 축을 따라 `out[i] = a[i+1] - a[i]`로 주어지며, 더 높은 차수의 차분은 [`diff`](#numpy.diff "numpy.diff")를 재귀적으로 사용하여 계산합니다.

  **매개변수:**
    **a : array_like**
      입력 배열

    **n : int, optional**
      값의 차분을 구하는 횟수입니다. 0이면 입력을 그대로 반환합니다.

    **axis : int, optional**
      차분을 구할 축입니다. 기본값은 마지막 축입니다.

    **prepend, append : array_like, optional**
      차분을 수행하기 전에 축을 따라 *a*의 앞이나 뒤에 추가할 값입니다. 스칼라 값은 axis 방향으로는 길이가 1이고 다른 모든 축으로는 입력 배열의 형상을 갖는 배열로 확장됩니다. 그 밖의 경우에는 axis를 제외하고 차원과 형상이 *a*와 일치해야 합니다.

  **반환값:**
    **diff : ndarray**
      n차 차분입니다. 출력의 형상은 *a*와 같지만, *axis*에서는 차원이 *n*만큼 작습니다. 출력의 형은 *a*의 임의의 두 요소 사이의 차의 형과 같습니다. 대부분의 경우 이는 *a*의 형과 같습니다. 주목할 만한 예외는 [`datetime64`](../arrays.scalars.md#numpy.datetime64 "numpy.datetime64")이며, 이 경우 출력은 [`timedelta64`](../arrays.scalars.md#numpy.timedelta64 "numpy.timedelta64") 배열입니다.

  더 보기

  **[`gradient`](numpy.gradient.md#numpy.gradient "numpy.gradient"), [`ediff1d`](https://numpy.org/doc/2.5/reference/generated/numpy.ediff1d.html#numpy.ediff1d "(numpyref에서)"), [`cumsum`](numpy.cumsum.md#numpy.cumsum "numpy.cumsum")**

  참고 사항

  불리언 배열에서는 형이 유지되므로, 연속한 요소가 같으면 결과에 *False*가, 다르면 *True*가 담깁니다.

  부호 없는 정수 배열의 경우 결과도 부호 없는 정수입니다. 차를 직접 계산한 결과와 일치하므로 놀라운 일은 아닙니다.

  ```python
  >>> u8_arr = np.array([1, 0], dtype=np.uint8)
  >>> np.diff(u8_arr)
  array([255], dtype=uint8)
  >>> u8_arr[1,...] - u8_arr[0,...]
  np.uint8(255)
  ```

  이를 원하지 않으면 먼저 배열을 더 큰 정수 형으로 캐스팅해야 합니다.

  ```python
  >>> i16_arr = u8_arr.astype(np.int16)
  >>> np.diff(i16_arr)
  array([-1], dtype=int16)
  ```

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([1, 2, 4, 7, 0])
  >>> np.diff(x)
  array([ 1,  2,  3, -7])
  >>> np.diff(x, n=2)
  array([  1,   1, -10])
  ```

  ```python
  >>> x = np.array([[1, 3, 6, 10], [0, 5, 6, 8]])
  >>> np.diff(x)
  array([[2, 3, 4],
         [5, 1, 2]])
  >>> np.diff(x, axis=0)
  array([[-1,  2,  0, -2]])
  ```

  ```python
  >>> x = np.arange('1066-10-13', '1066-10-16', dtype=np.datetime64)
  >>> np.diff(x)
  array([1, 1], dtype='timedelta64[D]')
  ```
