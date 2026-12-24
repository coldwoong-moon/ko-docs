<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray

**class numpy.ndarray(*shape*, *dtype=np.float64*, *buffer=None*, *offset=0*, *strides=None*, *order=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/src/multiarray/arrayobject.c)**
  배열 객체는 고정 크기 항목으로 이루어진 다차원 동종 배열을 나타냅니다. 연결된 데이터 타입 객체는 배열의 각 요소의 형식(바이트 순서, 메모리에서 차지하는 바이트 수, 정수인지 부동소수점 수인지 아니면 다른 것인지 등)을 설명합니다.

  배열은 [`array`](numpy.array.md#numpy.array "numpy.array"), [`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros") 또는 [`empty`](numpy.empty.md#numpy.empty "numpy.empty")를 사용해 만들어야 합니다(아래의 함께 보기 절을 참고하세요). 여기에 나온 매개변수는 배열을 인스턴스화하는 저수준 메서드(*ndarray(…)*)에 대한 것입니다.

  자세한 내용은 [`numpy`](../index.md#module-numpy "numpy") 모듈을 참고하고 배열의 메서드와 어트리뷰트를 살펴보세요.

  **매개변수:**
    **(__new__ 메서드용. 아래 참고 사항을 보세요)**

    **shape : tuple of ints**
      만들 배열의 형상입니다.

    **dtype : data-type, optional**
      numpy 데이터 타입으로 해석할 수 있는 모든 객체입니다. 기본값은 [`numpy.float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")입니다.

    **buffer : 버퍼 인터페이스를 노출하는 객체, optional**
      배열을 데이터로 채우는 데 사용합니다.

    **offset : int, optional**
      버퍼에서 배열 데이터의 오프셋입니다.

    **strides : tuple of ints, optional**
      메모리에서 데이터의 스트라이드입니다.

    **order : {‘C’, ‘F’}, optional**
      행 우선(C 스타일) 또는 열 우선(Fortran 스타일) 순서입니다.

  **어트리뷰트:**
    **[`T`](numpy.ndarray.T.md#numpy.ndarray.T "numpy.ndarray.T") : ndarray**
      전치된 배열의 뷰입니다.

    **[`data`](../maskedarray.baseclass.md#numpy.ma.MaskedArray.data "numpy.ma.MaskedArray.data") : buffer**
      배열 데이터의 시작을 가리키는 Python 버퍼 객체입니다.

    **[`dtype`](numpy.ndarray.dtype.md#numpy.ndarray.dtype "numpy.ndarray.dtype") : dtype object**
      배열 요소의 데이터 타입입니다.

    **[`flags`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flags.html#numpy.ndarray.flags "(numpyref에서)") : dict**
      배열의 메모리 레이아웃에 관한 정보입니다.

    **[`flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flat.html#numpy.ndarray.flat "(numpyref에서)") : numpy.flatiter object**
      배열에 대한 1차원 이터레이터입니다.

    **[`imag`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.imag.html#numpy.ndarray.imag "(numpyref에서)") : ndarray**
      배열의 허수부입니다.

    **[`real`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.real.html#numpy.ndarray.real "(numpyref에서)") : ndarray**
      배열의 실수부입니다.

    **[`size`](numpy.ndarray.size.md#numpy.ndarray.size "numpy.ndarray.size") : int**
      배열의 요소 수입니다.

    **[`itemsize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.itemsize.html#numpy.ndarray.itemsize "(numpyref에서)") : int**
      배열 요소 하나의 바이트 단위 길이입니다.

    **[`nbytes`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.nbytes.html#numpy.ndarray.nbytes "(numpyref에서)") : int**
      배열의 요소가 차지하는 총 바이트 수입니다.

    **[`ndim`](numpy.ndarray.ndim.md#numpy.ndarray.ndim "numpy.ndarray.ndim") : int**
      배열의 차원 수입니다.

    **[`shape`](numpy.ndarray.shape.md#numpy.ndarray.shape "numpy.ndarray.shape") : tuple of ints**
      배열 차원의 튜플입니다.

    **[`strides`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.strides.html#numpy.ndarray.strides "(numpyref에서)") : tuple of ints**
      배열을 순회할 때 각 차원에서 이동하는 바이트 수의 튜플입니다.

    **[`ctypes`](../../../python/library/ctypes.md#module-ctypes "(in Python v3.15)") : ctypes 객체**
      배열과 ctypes 모듈의 상호 작용을 단순하게 해 주는 객체입니다.

    **[`base`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.base.html#numpy.ndarray.base "(numpyref에서)") : ndarray**
      메모리가 다른 객체에서 온 경우의 기반 객체입니다.

  더 보기

  **[`array`](numpy.array.md#numpy.array "numpy.array")**
    배열을 만듭니다.

  **[`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros")**
    각 요소가 0인 배열을 만듭니다.

  **[`empty`](numpy.empty.md#numpy.empty "numpy.empty")**
    배열을 만들지만 할당된 메모리는 바꾸지 않고 그대로 둡니다(즉, “쓰레기 값”이 들어 있습니다).

  **[`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")**
    데이터 타입을 만듭니다.

  **[`numpy.typing.NDArray`](../typing.md#numpy.typing.NDArray "numpy.typing.NDArray")**
    [`dtype.type`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.type.html#numpy.dtype.type "(numpyref에서)")에 대해 제네릭인 ndarray 별칭입니다.

  참고 사항

  `__new__`를 사용해 배열을 만드는 모드는 두 가지입니다.

  1. *buffer*가 None이면 [`shape`](numpy.shape.md#numpy.shape "numpy.shape"), [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype"), *order*만 사용합니다.
  2. *buffer*가 버퍼 인터페이스를 노출하는 객체이면 모든 키워드를 해석합니다.

  `__new__` 메서드가 끝나면 배열이 완전히 초기화되므로 `__init__` 메서드는 필요하지 않습니다.

  예제

  이 예제는 저수준 [`ndarray`](#numpy.ndarray "numpy.ndarray") 생성자를 보여 줍니다. ndarray를 만드는 더 쉬운 방법은 위의 *See Also* 절을 참고하세요.

  첫 번째 모드, *buffer*가 None인 경우:

  ```python
  >>> import numpy as np
  >>> np.ndarray(shape=(2,2), dtype=np.float64, order='F')
  array([[0.0e+000, 0.0e+000], # random
         [     nan, 2.5e-323]])
  ```

  두 번째 모드:

  ```python
  >>> np.ndarray((2,), buffer=np.array([1,2,3]),
  ...            offset=np.int_().itemsize,
  ...            dtype=np.int_) # offset = 1*itemsize, i.e. skip first element
  array([2, 3])
  ```
