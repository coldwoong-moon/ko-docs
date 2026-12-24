<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.resize.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.resize

**numpy.resize(*a*, *new_shape*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1546-L1627)**
  지정한 형상의 새 배열을 반환합니다.

  새 배열이 원래 배열보다 크면 새 배열은 *a*의 반복된 사본으로 채워집니다. 이 동작은 *a*의 반복된 사본 대신 0으로 채우는 a.resize(new_shape)와 다릅니다.

  **매개변수:**
    **a : array_like**
      크기를 바꿀 배열입니다.

    **new_shape : int or tuple of int**
      크기가 바뀐 배열의 형상입니다.

  **반환값:**
    **reshaped_array : ndarray**
      새 배열은 이전 배열의 데이터로 만들어지며, 필요한 요소 개수를 채우기 위해 필요하면 데이터를 반복합니다. 데이터는 C 순서로 배열을 순회하면서 반복됩니다.

  더 보기

  **[`numpy.reshape`](numpy.reshape.md#numpy.reshape "numpy.reshape")**
    전체 크기를 바꾸지 않고 배열의 형상을 바꿉니다.

  **[`numpy.pad`](numpy.pad.md#numpy.pad "numpy.pad")**
    배열을 확대하고 패딩합니다.

  **[`numpy.repeat`](numpy.repeat.md#numpy.repeat "numpy.repeat")**
    배열의 요소를 반복합니다.

  **[`ndarray.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.resize.html#numpy.ndarray.resize "(numpyref에서)")**
    배열의 크기를 제자리에서 바꿉니다.

  참고 사항

  배열의 전체 크기가 바뀌지 않는 경우에는 [`reshape`](numpy.reshape.md#numpy.reshape "numpy.reshape")를 사용해야 합니다. 그 밖의 대부분의 경우에는 인덱싱(크기를 줄일 때)이나 패딩(크기를 늘릴 때)이 더 적절한 해결책일 수 있습니다.

  경고: 이 기능은 축을 개별적으로 고려하지 **않습니다**. 즉, 보간이나 외삽을 적용하지 않습니다. 축을 무시하고 C 순서로 *a*를 순회하면서 필요한 개수의 요소로 반환 배열을 채웁니다(새 형상이 더 크면 처음부터 다시 순환합니다). 따라서 이 기능은 이미지나 각 축이 별개의 고유한 대상을 나타내는 데이터의 크기를 바꾸는 데 적합하지 않습니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[0,1],[2,3]])
  >>> np.resize(a,(2,3))
  array([[0, 1, 2],
         [3, 0, 1]])
  >>> np.resize(a,(1,4))
  array([[0, 1, 2, 3]])
  >>> np.resize(a,(2,4))
  array([[0, 1, 2, 3],
         [0, 1, 2, 3]])
  ```
