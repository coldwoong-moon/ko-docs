<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nanprod.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nanprod

**numpy.nanprod(*a*, *axis=None*, *dtype=None*, *out=None*, *keepdims=<no value>*, *initial=<no value>*, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_nanfunctions_impl.py#L735-L809)**
  NaN(Not a Number)을 1로 취급하여 주어진 축에 대한 배열 요소의 곱을 반환합니다.

  모두 NaN이거나 비어 있는 슬라이스에는 1을 반환합니다.

  **매개변수:**
    **a : array_like**
      곱을 구할 숫자가 들어 있는 배열입니다. *a*가 배열이 아니면 변환을 시도합니다.

    **axis : {int, tuple of int, None}, optional**
      곱을 계산할 축입니다. 기본값은 평탄화한 배열의 곱을 계산하는 것입니다.

    **dtype : data-type, optional**
      반환되는 배열과 요소를 합하는 누산기의 타입입니다. 기본적으로 *a*의 dtype을 사용합니다. 예외는 *a*가 플랫폼 (u)intp보다 정밀도가 낮은 정수 타입인 경우입니다. 이 경우 기본값은 플랫폼이 32비트인지 64비트인지에 따라 (u)int32 또는 (u)int64입니다. 부정확한(inexact) 입력의 경우 dtype도 inexact여야 합니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. 기본값은 `None`입니다. 제공하는 경우 예상 출력과 형상이 같아야 하지만, 타입은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요. NaN을 정수로 캐스팅하면 예상하지 못한 결과가 나올 수 있습니다.

    **keepdims : bool, 선택 사항**
      True이면 축소된 축이 크기가 1인 차원으로 결과에 남습니다. 이 옵션을 사용하면 결과가 원래 *arr*에 대해 올바르게 브로드캐스트됩니다.

    **initial : scalar, optional**
      이 곱의 시작 값입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.22.0에 추가.

    **where : array_like of bool, optional**
      곱에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.22.0에 추가.

  **반환값:**
    **nanprod : ndarray**
      결과를 담은 새 배열을 반환합니다. 단, *out*을 지정하면 그 배열을 반환합니다.

  더 보기

  **[`numpy.prod`](numpy.prod.md#numpy.prod "numpy.prod")**
    NaN을 전파하면서 배열의 곱을 구합니다.

  **[`isnan`](numpy.isnan.md#numpy.isnan "numpy.isnan")**
    어떤 요소가 NaN인지 보여 줍니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.nanprod(1)
  1
  >>> np.nanprod([1])
  1
  >>> np.nanprod([1, np.nan])
  1.0
  >>> a = np.array([[1, 2], [3, np.nan]])
  >>> np.nanprod(a)
  6.0
  >>> np.nanprod(a, axis=0)
  array([3., 2.])
  ```
