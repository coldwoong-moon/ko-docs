<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.shuffle.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.shuffle

**Generator.shuffle(*x*, *axis=0*)**
  배열이나 시퀀스의 내용을 섞어 제자리에서 수정합니다.

  하위 배열의 순서는 바뀌지만 내용은 그대로 유지됩니다.

  **매개변수:**
    **x : ndarray or MutableSequence**
      섞을 배열, 리스트 또는 가변 시퀀스입니다.

    **axis : int, optional**
      *x*를 섞을 축입니다. 기본값은 0입니다. *ndarray* 객체에서만 지원됩니다.

  **반환값:**
    **None**

  더 보기

  **[`permuted`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.permuted.html#numpy.random.Generator.permuted "(numpyref에서)")**

  **[`permutation`](numpy.random.Generator.permutation.md#numpy.random.Generator.permutation "numpy.random.Generator.permutation")**

  참고 사항

  `shuffle` 메서드와 `permuted` 메서드의 중요한 차이는 `axis` 매개변수를 처리하는 방식이며, 이는 [axis 매개변수 처리](../generator.md#generator-handling-axis-parameter)에서 확인할 수 있습니다.

  예제

  ```python
  >>> rng = np.random.default_rng()
  >>> arr = np.arange(10)
  >>> arr
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  >>> rng.shuffle(arr)
  >>> arr
  array([2, 0, 7, 5, 1, 4, 8, 9, 3, 6]) # random
  ```

  ```python
  >>> arr = np.arange(9).reshape((3, 3))
  >>> arr
  array([[0, 1, 2],
         [3, 4, 5],
         [6, 7, 8]])
  >>> rng.shuffle(arr)
  >>> arr
  array([[3, 4, 5], # random
         [6, 7, 8],
         [0, 1, 2]])
  ```

  ```python
  >>> arr = np.arange(9).reshape((3, 3))
  >>> arr
  array([[0, 1, 2],
         [3, 4, 5],
         [6, 7, 8]])
  >>> rng.shuffle(arr, axis=1)
  >>> arr
  array([[2, 0, 1], # random
         [5, 3, 4],
         [8, 6, 7]])
  ```
