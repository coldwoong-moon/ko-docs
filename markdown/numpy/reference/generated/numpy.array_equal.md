<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.array_equal.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.array_equal

**numpy.array_equal(*a1*, *a2*, *equal_nan=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L2471-L2554)**
  두 배열의 형상과 요소가 같으면 True, 그렇지 않으면 False입니다.

  **매개변수:**
    **a1, a2 : array_like**
      입력 배열입니다.

    **equal_nan : bool**
      NaN끼리 같은 것으로 비교할지 여부입니다. a1과 a2의 dtype이 복소수이면, 주어진 값의 실수부나 허수부 중 하나가 `nan`일 때 값이 같은 것으로 간주합니다.

  **반환값:**
    **b : bool**
      배열이 같으면 True를 반환합니다.

  더 보기

  **[`allclose`](numpy.allclose.md#numpy.allclose "numpy.allclose")**
    두 배열이 허용 오차 안에서 요소별로 같으면 True를 반환합니다.

  **[`array_equiv`](https://numpy.org/doc/2.5/reference/generated/numpy.array_equiv.html#numpy.array_equiv "(numpyref에서)")**
    입력 배열들의 형상이 일관되고 모든 요소가 같으면 True를 반환합니다.

  예제

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> np.array_equal([1, 2], [1, 2])
  True
  ```

  ```python
  >>> np.array_equal(np.array([1, 2]), np.array([1, 2]))
  True
  ```

  ```python
  >>> np.array_equal([1, 2], [1, 2, 3])
  False
  ```

  ```python
  >>> np.array_equal([1, 2], [1, 4])
  False
  ```

  ```python
  >>> a = np.array([1, np.nan])
  >>> np.array_equal(a, a)
  False
  ```

  ```python
  >>> np.array_equal(a, a, equal_nan=True)
  True
  ```

  `equal_nan`이 True일 때, nan 성분이 있는 복소수 값은 실수 *또는* 허수 성분 중 하나가 nan이면 같은 것으로 간주합니다.

  ```python
  >>> a = np.array([1 + 1j])
  >>> b = a.copy()
  >>> a.real = np.nan
  >>> b.imag = np.nan
  >>> np.array_equal(a, b, equal_nan=True)
  True
  ```
