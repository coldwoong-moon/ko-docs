<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.dtype.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.dtype

**ndarray.dtype**
  배열 요소의 데이터 타입입니다.

  경고

  `arr.dtype`을 설정하는 것은 권장하지 않으며 앞으로 사용이 중단될 수 있습니다. 설정하면 메모리를 수정하지 않고 `dtype`을 바꿉니다([`ndarray.view`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html)와 [`ndarray.astype`](numpy.ndarray.astype.md#numpy.ndarray.astype "numpy.ndarray.astype")도 참고하세요).

  **매개변수:**
    **None**

  **반환값:**
    **d : numpy dtype object**

  더 보기

  **[`ndarray.astype`](numpy.ndarray.astype.md#numpy.ndarray.astype "numpy.ndarray.astype")**
    배열에 들어 있는 값을 새 데이터 타입으로 캐스팅합니다.

  **[`ndarray.view`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html)**
    같은 데이터에 대해 데이터 타입이 다른 뷰를 만듭니다.

  **[`numpy.dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")**

  예제

  ```python
  >>> import numpy as np
  >>> x = np.arange(4).reshape((2, 2))
  >>> x
  array([[0, 1],
         [2, 3]])
  >>> x.dtype
  dtype('int64')   # may vary (OS, bitness)
  >>> isinstance(x.dtype, np.dtype)
  True
  ```
