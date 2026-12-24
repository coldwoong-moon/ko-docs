<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.result_type.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.result_type

**numpy.result_type(arrays_and_dtypes*)**
  NumPy [타입 승격](../arrays.promotion.md#arrays-promotion) 규칙을 인수에 적용한 결과 타입을 반환합니다.

  **매개변수:**
    **arrays_and_dtypes : 배열과 dtype의 리스트**
      결과 타입이 필요한 어떤 연산의 피연산자입니다.

  **반환값:**
    **out : dtype**
      결과 타입입니다.

  더 보기

  **[`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype"), [`promote_types`](https://numpy.org/doc/2.5/reference/generated/numpy.promote_types.html#numpy.promote_types "(numpyref에서)"), [`min_scalar_type`](https://numpy.org/doc/2.5/reference/generated/numpy.min_scalar_type.html#numpy.min_scalar_type "(numpyref에서)"), [`can_cast`](numpy.can_cast.md#numpy.can_cast "numpy.can_cast")**

  예제

  ```python
  >>> import numpy as np
  >>> np.result_type(3, np.arange(7, dtype=np.int8))
  dtype('int8')
  ```

  ```python
  >>> np.result_type(np.int32, np.complex64)
  dtype('complex128')
  ```

  ```python
  >>> np.result_type(3.0, -2)
  dtype('float64')
  ```
