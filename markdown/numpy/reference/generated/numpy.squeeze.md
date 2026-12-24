<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.squeeze.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.squeeze

**numpy.squeeze(*a*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1634-L1701)**
  *a*에서 길이가 1인 축을 제거합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

    **axis : None or int or tuple of ints, optional**
      형상에서 길이가 1인 항목 중 일부를 선택합니다. 형상 항목이 1보다 큰 축을 선택하면 오류가 발생합니다.

  **반환값:**
    **squeezed : ndarray**
      입력 배열에서 길이가 1인 차원의 전부 또는 일부를 제거한 것입니다. 항상 *a* 자체이거나 *a*에 대한 뷰입니다. 모든 축을 제거하면 결과는 스칼라가 아니라 0차원 배열이라는 점에 유의하십시오.

  **발생하는 예외:**
    **ValueError**
      *axis*가 None이 아니고, 제거하려는 축의 길이가 1이 아닌 경우

  더 보기

  **[`expand_dims`](numpy.expand_dims.md#numpy.expand_dims "numpy.expand_dims")**
    길이가 1인 항목을 추가하는 역연산입니다

  **[`reshape`](numpy.reshape.md#numpy.reshape "numpy.reshape")**
    차원을 삽입, 제거, 결합하고 기존 차원의 크기를 조정합니다

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([[[0], [1], [2]]])
  >>> x.shape
  (1, 3, 1)
  >>> np.squeeze(x).shape
  (3,)
  >>> np.squeeze(x, axis=0).shape
  (3, 1)
  >>> np.squeeze(x, axis=1).shape
  Traceback (most recent call last):
  ...
  ValueError: cannot select an axis to squeeze out which has size
  not equal to one
  >>> np.squeeze(x, axis=2).shape
  (1, 3)
  >>> x = np.array([[1234]])
  >>> x.shape
  (1, 1)
  >>> np.squeeze(x)
  array(1234)  # 0d array
  >>> np.squeeze(x).shape
  ()
  >>> np.squeeze(x)[()]
  1234
  ```
