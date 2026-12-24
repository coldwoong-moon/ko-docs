<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.expand_dims.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.expand_dims

**numpy.expand_dims(*a*, *axis*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L513-L600)**
  배열의 형상을 확장합니다.

  확장된 배열 형상의 *axis* 위치에 나타날 새 축을 삽입합니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **axis : int or tuple of ints**
      확장된 축들에서 새 축(또는 축들)이 놓이는 위치입니다.

      버전 1.13.0부터 폐지됨: `axis > a.ndim`인 축을 전달하면 `axis == a.ndim`으로 취급되고, `axis < -a.ndim - 1`을 전달하면 `axis == 0`으로 취급됩니다. 이 동작은 사용 중단되었습니다.

  **반환값:**
    **result : ndarray**
      차원 수가 늘어난 *a*의 뷰입니다.

  더 보기

  **[`squeeze`](numpy.squeeze.md#numpy.squeeze "numpy.squeeze")**
    크기가 1인 차원을 제거하는 역연산입니다

  **[`reshape`](numpy.reshape.md#numpy.reshape "numpy.reshape")**
    차원을 삽입, 제거, 결합하고 기존 차원의 크기를 조정합니다

  **[`atleast_1d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_1d.html#numpy.atleast_1d "(numpyref에서)"), [`atleast_2d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_2d.html#numpy.atleast_2d "(numpyref에서)"), [`atleast_3d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_3d.html#numpy.atleast_3d "(numpyref에서)")**

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([1, 2])
  >>> x.shape
  (2,)
  ```

  다음은 `x[np.newaxis, :]` 또는 `x[np.newaxis]`와 동등합니다.

  ```python
  >>> y = np.expand_dims(x, axis=0)
  >>> y
  array([[1, 2]])
  >>> y.shape
  (1, 2)
  ```

  다음은 `x[:, np.newaxis]`와 동등합니다.

  ```python
  >>> y = np.expand_dims(x, axis=1)
  >>> y
  array([[1],
         [2]])
  >>> y.shape
  (2, 1)
  ```

  `axis`는 튜플일 수도 있습니다.

  ```python
  >>> y = np.expand_dims(x, axis=(0, 1))
  >>> y
  array([[[1, 2]]])
  ```

  ```python
  >>> y = np.expand_dims(x, axis=(2, 0))
  >>> y
  array([[[1],
          [2]]])
  ```

  일부 예제에서는 `np.newaxis` 대신 `None`을 사용할 수 있습니다. 둘은 같은 객체입니다.

  ```python
  >>> np.newaxis is None
  True
  ```
