<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.issubdtype.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.issubdtype

**numpy.issubdtype(*arg1*, *arg2*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numerictypes.py#L418-L481)**
  첫 번째 인수가 타입 계층에서 더 낮거나 같은 타입 코드이면 True를 반환합니다.

  내장 함수 [`issubclass`](../../../python/builtins/functions.md#issubclass "(in Python v3.15)")와 비슷하지만 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")을 대상으로 합니다.

  **매개변수:**
    **arg1, arg2 : dtype_like**
      [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype") 또는 dtype으로 강제 변환할 수 있는 객체

  **반환값:**
    **out : bool**

  더 보기

  **[스칼라](../arrays.scalars.md#arrays-scalars)**
    numpy 타입 계층 구조의 개요입니다.

  예제

  [`issubdtype`](#numpy.issubdtype "numpy.issubdtype")을 사용하여 배열의 타입을 검사할 수 있습니다.

  ```python
  >>> ints = np.array([1, 2, 3], dtype=np.int32)
  >>> np.issubdtype(ints.dtype, np.integer)
  True
  >>> np.issubdtype(ints.dtype, np.floating)
  False
  ```

  ```python
  >>> floats = np.array([1, 2, 3], dtype=np.float32)
  >>> np.issubdtype(floats.dtype, np.integer)
  False
  >>> np.issubdtype(floats.dtype, np.floating)
  True
  ```

  크기가 다른 비슷한 타입은 서로의 하위 dtype이 아닙니다.

  ```python
  >>> np.issubdtype(np.float64, np.float32)
  False
  >>> np.issubdtype(np.float32, np.float64)
  False
  ```

  그러나 둘 다 [`floating`](../arrays.scalars.md#numpy.floating "numpy.floating")의 하위 타입입니다.

  ```python
  >>> np.issubdtype(np.float64, np.floating)
  True
  >>> np.issubdtype(np.float32, np.floating)
  True
  ```

  편의를 위해 dtype과 유사한 객체도 허용됩니다.

  ```python
  >>> np.issubdtype('S1', np.bytes_)
  True
  >>> np.issubdtype('i4', np.signedinteger)
  True
  ```
