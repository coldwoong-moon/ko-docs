<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.shape.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.shape

**ndarray.shape**
  배열 차원의 튜플입니다.

  shape 프로퍼티는 보통 배열의 현재 형상을 얻는 데 사용하지만, 배열 차원의 튜플을 대입하여 배열의 형상을 제자리에서 바꾸는 데도 사용할 수 있습니다. [`numpy.reshape`](numpy.reshape.md#numpy.reshape "numpy.reshape")와 마찬가지로 새 형상의 차원 중 하나는 -1일 수 있으며, 이 경우 그 값은 배열의 크기와 나머지 차원에서 추론됩니다. 사본이 필요한 경우 배열의 형상을 제자리에서 바꾸는 작업은 실패합니다.

  경고

  `arr.shape`를 설정하는 것은 사용 중단되었으며 앞으로 제거될 수 있습니다. [`ndarray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.reshape.html)를 사용하는 방법을 권장합니다.

  더 보기

  **[`numpy.shape`](numpy.shape.md#numpy.shape "numpy.shape")**
    동등한 getter 함수입니다.

  **[`numpy.reshape`](numpy.reshape.md#numpy.reshape "numpy.reshape")**
    `shape`를 설정하는 것과 비슷한 함수입니다.

  **[`ndarray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.reshape.html)**
    `shape`를 설정하는 것과 비슷한 메서드입니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([1, 2, 3, 4])
  >>> x.shape
  (4,)
  >>> y = np.zeros((2, 3, 4))
  >>> y.shape
  (2, 3, 4)
  ```
