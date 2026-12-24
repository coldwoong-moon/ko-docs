<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.permutation.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.permutation

**Generator.permutation(*x*, *axis=0*)**
  시퀀스를 무작위로 섞거나, 섞인 범위를 반환합니다.

  **매개변수:**
    **x : int or array_like**
      *x*가 정수이면 `np.arange(x)`를 임의로 치환합니다. *x*가 배열이면 사본을 만들어 요소를 임의로 섞습니다.

    **axis : int, optional**
      *x*를 섞을 축입니다. 기본값은 0입니다.

  **반환값:**
    **out : ndarray**
      치환된 시퀀스 또는 배열 범위입니다.

  예제

  ```python
  >>> rng = np.random.default_rng()
  >>> rng.permutation(10)
  array([1, 7, 4, 3, 0, 9, 2, 5, 8, 6]) # random
  ```

  ```python
  >>> rng.permutation([1, 4, 9, 12, 15])
  array([15,  1,  9,  4, 12]) # random
  ```

  ```python
  >>> arr = np.arange(9).reshape((3, 3))
  >>> rng.permutation(arr)
  array([[6, 7, 8], # random
         [0, 1, 2],
         [3, 4, 5]])
  ```

  ```python
  >>> rng.permutation("abc")
  Traceback (most recent call last):
      ...
  numpy.exceptions.AxisError: axis 0 is out of bounds for array of dimension 0
  ```

  ```python
  >>> arr = np.arange(9).reshape((3, 3))
  >>> rng.permutation(arr, axis=1)
  array([[0, 2, 1], # random
         [3, 5, 4],
         [6, 8, 7]])
  ```
