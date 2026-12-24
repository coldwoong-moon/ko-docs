<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.tolist.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.tolist

**ndarray.tolist()**
  배열을 Python 스칼라의 `a.ndim`단계 깊이 중첩 리스트로 반환합니다.

  배열 데이터의 사본을 (중첩된) Python 리스트로 반환합니다. 데이터 항목은 [`item`](numpy.ndarray.item.md#numpy.ndarray.item "numpy.ndarray.item") 메서드를 통해 가장 가까운 호환되는 내장 Python 타입으로 변환됩니다.

  `a.ndim`이 0이면 중첩 리스트의 깊이가 0이므로 리스트가 아니라 단순한 Python 스칼라가 됩니다.

  **매개변수:**
    **none**

  **반환값:**
    **y : object, object의 리스트, object의 리스트의 리스트, 또는 …**
      배열 요소의 리스트이며, 중첩될 수 있습니다.

  참고 사항

  `a = np.array(a.tolist())`로 배열을 다시 만들 수 있지만, 때로는 정밀도를 잃을 수 있습니다.

  예제

  1차원 배열의 경우 `a.tolist()`는 `list(a)`와 거의 같지만, `tolist`는 numpy 스칼라를 Python 스칼라로 바꾼다는 점이 다릅니다.

  ```python
  >>> import numpy as np
  >>> a = np.uint32([1, 2])
  >>> a_list = list(a)
  >>> a_list
  [np.uint32(1), np.uint32(2)]
  >>> type(a_list[0])
  <class 'numpy.uint32'>
  >>> a_tolist = a.tolist()
  >>> a_tolist
  [1, 2]
  >>> type(a_tolist[0])
  <class 'int'>
  ```

  또한 2차원 배열의 경우 `tolist`는 재귀적으로 적용됩니다.

  ```python
  >>> a = np.array([[1, 2], [3, 4]])
  >>> list(a)
  [array([1, 2]), array([3, 4])]
  >>> a.tolist()
  [[1, 2], [3, 4]]
  ```

  이 재귀의 기저 사례는 0차원 배열입니다.

  ```python
  >>> a = np.array(1)
  >>> list(a)
  Traceback (most recent call last):
    ...
  TypeError: iteration over a 0-d array
  >>> a.tolist()
  1
  ```
