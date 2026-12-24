<!-- 원문: https://numpy.org/doc/stable/reference/routines.ctypeslib.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# ctypes 외부 함수 인터페이스([`numpy.ctypeslib`](#module-numpy.ctypeslib "numpy.ctypeslib"))

**numpy.ctypeslib.as_array(*obj*, *shape=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/ctypeslib/_ctypeslib.py#L520-L559)**
  ctypes 배열이나 POINTER에서 numpy 배열을 생성합니다.

  numpy 배열은 ctypes 객체와 메모리를 공유합니다.

  ctypes POINTER에서 변환할 때는 shape 매개변수를 반드시 지정해야 합니다. ctypes 배열에서 변환할 때는 shape 매개변수가 무시됩니다

  예제

  ctypes 정수 배열 변환하기:

  ```python
  >>> import ctypes
  >>> ctypes_array = (ctypes.c_int * 5)(0, 1, 2, 3, 4)
  >>> np_array = np.ctypeslib.as_array(ctypes_array)
  >>> np_array
  array([0, 1, 2, 3, 4], dtype=int32)
  ```

  ctypes POINTER 변환하기:

  ```python
  >>> import ctypes
  >>> buffer = (ctypes.c_int * 5)(0, 1, 2, 3, 4)
  >>> pointer = ctypes.cast(buffer, ctypes.POINTER(ctypes.c_int))
  >>> np_array = np.ctypeslib.as_array(pointer, (5,))
  >>> np_array
  array([0, 1, 2, 3, 4], dtype=int32)
  ```

**numpy.ctypeslib.as_ctypes(*obj*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/ctypeslib/_ctypeslib.py#L561-L603)**
  numpy 배열에서 ctypes 객체를 생성해 반환합니다. 실제로는 __array_interface__를 노출하는 것이면 무엇이든 받습니다.

  예제

  추론된 int `np.array`에서 ctypes 객체 생성하기:

  ```python
  >>> inferred_int_array = np.array([1, 2, 3])
  >>> c_int_array = np.ctypeslib.as_ctypes(inferred_int_array)
  >>> type(c_int_array)
  <class 'c_long_Array_3'>
  >>> c_int_array[:]
  [1, 2, 3]
  ```

  명시적인 8비트 부호 없는 int `np.array`에서 ctypes 객체 생성하기:

  ```python
  >>> exp_int_array = np.array([1, 2, 3], dtype=np.uint8)
  >>> c_int_array = np.ctypeslib.as_ctypes(exp_int_array)
  >>> type(c_int_array)
  <class 'c_ubyte_Array_3'>
  >>> c_int_array[:]
  [1, 2, 3]
  ```

**numpy.ctypeslib.as_ctypes_type(*dtype*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/ctypeslib/_ctypeslib.py#L463-L518)**
  dtype을 ctypes 타입으로 변환합니다.

  **매개변수:**
    **dtype : dtype**
      변환할 dtype입니다

  **반환값:**
    **ctype**
      ctype 스칼라, 공용체(union), 배열 또는 구조체입니다

  **발생하는 예외:**
    **NotImplementedError**
      변환이 불가능한 경우

  참고 사항

  이 함수는 어느 방향으로도 손실 없이 왕복 변환되지 않습니다.

  `np.dtype(as_ctypes_type(dt))`는 다음을 수행합니다.

  - 패딩 필드를 삽입합니다
  - 필드를 오프셋순으로 정렬되도록 재배열합니다
  - 필드 제목을 버립니다

  `as_ctypes_type(np.dtype(ctype))`은 다음을 수행합니다.

  - [`ctypes.Structure`](../../python/library/ctypes.md#ctypes.Structure "(in Python v3.15)")와 [`ctypes.Union`](../../python/library/ctypes.md#ctypes.Union "(in Python v3.15)")의 클래스 이름을 버립니다
  - 요소가 하나인 [`ctypes.Union`](../../python/library/ctypes.md#ctypes.Union "(in Python v3.15)")을 요소가 하나인 [`ctypes.Structure`](../../python/library/ctypes.md#ctypes.Structure "(in Python v3.15)")로 변환합니다
  - 패딩 필드를 삽입합니다

  예제

  단순한 dtype 변환하기:

  ```python
  >>> dt = np.dtype(np.int8)
  >>> ctype = np.ctypeslib.as_ctypes_type(dt)
  >>> ctype
  <class 'ctypes.c_byte'>
  ```

  구조화된 dtype 변환하기:

  ```python
  >>> dt = np.dtype([('x', 'i4'), ('y', 'f4')])
  >>> ctype = np.ctypeslib.as_ctypes_type(dt)
  >>> ctype
  <class 'struct'>
  ```

**numpy.ctypeslib.load_library(*libname*, *loader_path*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/ctypeslib/_ctypeslib.py#L93-L165)**
  라이브러리는 다음과 같이 불러올 수 있습니다

  ```python
  >>> lib = ctypes.cdll[<full_path_name>]
  ```

  그러나 라이브러리 파일 확장자 같은 크로스 플랫폼 고려 사항이 있고, 게다가 Windows는 그 이름으로 찾은 첫 번째 라이브러리를 그냥 불러옵니다. NumPy는 편의를 위해 load_library 함수를 제공합니다.

  버전 1.20.0에서 변경: libname과 loader_path에 경로류 객체를 쓸 수 있습니다.

  **매개변수:**
    **libname : path-like**
      라이브러리의 이름입니다. 접두어로 ‘lib’가 있을 수 있지만 확장자는 없어야 합니다.

    **loader_path : path-like**
      라이브러리를 찾을 수 있는 위치입니다.

  **반환값:**
    **ctypes.cdll[libpath] : library object**
      ctypes 라이브러리 객체입니다

  **발생하는 예외:**
    **OSError**
      예상한 확장자를 가진 라이브러리가 없거나, 라이브러리에 결함이 있어 불러올 수 없는 경우입니다.

**numpy.ctypeslib.ndpointer(*dtype=None*, *ndim=None*, *shape=None*, *flags=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/ctypeslib/_ctypeslib.py#L238-L353)**
  배열을 검사하는 restype/argtypes입니다.

  ndpointer 인스턴스는 restypes와 argtypes 명세에서 ndarray를 기술하는 데 사용됩니다. 이 접근 방식은 예를 들어 `POINTER(c_double)`을 사용하는 것보다 유연합니다. 여러 제약을 지정할 수 있고, ctypes 함수를 호출할 때 이를 검증하기 때문입니다. 이러한 제약에는 데이터 타입, 차원 수, 형상, 플래그가 포함됩니다. 주어진 배열이 지정된 제약을 충족하지 않으면 `TypeError`가 발생합니다.

  **매개변수:**
    **dtype : data-type, optional**
      배열의 데이터 타입입니다.

    **ndim : int, optional**
      배열의 차원 수입니다.

    **shape : tuple of ints, optional**
      배열의 형상입니다.

    **flags : str or tuple of str**
      배열 플래그입니다. 다음 중 하나 이상일 수 있습니다.

      - C_CONTIGUOUS / C / CONTIGUOUS
      - F_CONTIGUOUS / F / FORTRAN
      - OWNDATA / O
      - WRITEABLE / W
      - ALIGNED / A
      - WRITEBACKIFCOPY / X

  **반환값:**
    **klass : ndpointer type object**
      타입 객체로, dtype, ndim, shape, flags 정보를 담은 `_ndtpr` 인스턴스입니다.

  **발생하는 예외:**
    **TypeError**
      주어진 배열이 지정된 제약을 충족하지 않는 경우입니다.

  예제

  ```python
  >>> clib.somefunc.argtypes = [np.ctypeslib.ndpointer(dtype=np.float64,
  ...                                                  ndim=1,
  ...                                                  flags='C_CONTIGUOUS')]
  ...
  >>> clib.somefunc(np.array([1, 2, 3], dtype=np.float64))
  ...
  ```

**class numpy.ctypeslib.c_intp**
  [`numpy.intp`](arrays.scalars.md#numpy.intp "numpy.intp")와 크기가 같은 [`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)") 부호 있는 정수 타입입니다.

  플랫폼에 따라 [`c_int`](../../python/library/ctypes.md#ctypes.c_int "(in Python v3.15)"), [`c_long`](../../python/library/ctypes.md#ctypes.c_long "(in Python v3.15)"), [`c_longlong`](../../python/library/ctypes.md#ctypes.c_longlong "(in Python v3.15)") 중 하나의 별칭일 수 있습니다.
