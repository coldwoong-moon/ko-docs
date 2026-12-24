<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nan_to_num.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nan_to_num

**numpy.nan_to_num(*x*, *copy=True*, *nan=0.0*, *posinf=None*, *neginf=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_type_check_impl.py#L368-L487)**
  NaN은 0으로, 무한대는 큰 유한한 숫자로 바꾸거나(기본 동작), 사용자가 [`nan`](../constants.md#numpy.nan "numpy.nan"), *posinf*, *neginf* 키워드로 정의한 숫자로 바꿉니다.

  *x*가 inexact 형이면 NaN은 0 또는 [`nan`](../constants.md#numpy.nan "numpy.nan") 키워드로 사용자가 정의한 값으로, 무한대는 `x.dtype`으로 표현할 수 있는 가장 큰 유한 부동소수점 값 또는 *posinf* 키워드로 사용자가 정의한 값으로, -무한대는 `x.dtype`으로 표현할 수 있는 가장 작은(음의 방향으로 가장 큰) 유한 부동소수점 값 또는 *neginf* 키워드로 사용자가 정의한 값으로 대체됩니다.

  복소수 dtype의 경우 위의 내용이 *x*의 실수 성분과 허수 성분에 각각 따로 적용됩니다.

  *x*가 inexact 형이 아니면 아무것도 대체하지 않습니다.

  **매개변수:**
    **x : scalar or array_like**
      입력 데이터입니다.

    **copy : bool, 선택 사항**
      *x*의 사본을 만들지(True) 또는 값을 제자리에서 대체할지(False) 여부입니다. 제자리 연산은 배열로 캐스팅할 때 사본이 필요하지 않은 경우에만 일어납니다. 기본값은 True입니다.

    **nan : int, float, or bool or array_like of int, float, or bool, optional**
      NaN 값을 채우는 데 사용할 값입니다. 값을 전달하지 않으면 NaN 값은 0.0으로 대체됩니다.

    **posinf : int, float, or bool or array_like of int, float, or bool, optional**
      양의 무한대 값을 채우는 데 사용할 값입니다. 값을 전달하지 않으면 양의 무한대 값은 매우 큰 수로 대체됩니다.

    **neginf : int, float, or bool or array_like of int, float, or bool, optional**
      음의 무한대 값을 채우는 데 사용할 값입니다. 값을 전달하지 않으면 음의 무한대 값은 매우 작은 수(또는 음수)로 대체됩니다.

  **반환값:**
    **out : ndarray**
      유한하지 않은 값이 대체된 *x*입니다. [`copy`](numpy.copy.md#numpy.copy "numpy.copy")가 False이면 *x* 자체일 수 있습니다.

  더 보기

  **[`isinf`](numpy.isinf.md#numpy.isinf "numpy.isinf")**
    어떤 요소가 양의 무한대 또는 음의 무한대인지 보여 줍니다.

  **[`isneginf`](https://numpy.org/doc/2.5/reference/generated/numpy.isneginf.html#numpy.isneginf "(numpyref에서)")**
    어떤 요소가 음의 무한대인지 보여 줍니다.

  **[`isposinf`](https://numpy.org/doc/2.5/reference/generated/numpy.isposinf.html#numpy.isposinf "(numpyref에서)")**
    어떤 요소가 양의 무한대인지 보여 줍니다.

  **[`isnan`](numpy.isnan.md#numpy.isnan "numpy.isnan")**
    어느 요소가 숫자가 아닌지(NaN) 보여 줍니다.

  **[`isfinite`](numpy.isfinite.md#numpy.isfinite "numpy.isfinite")**
    어떤 요소가 유한한지(NaN도 무한대도 아닌지) 보여 줍니다

  참고 사항

  NumPy는 이진 부동소수점 산술에 관한 IEEE 표준(IEEE 754)을 사용합니다. 이는 Not a Number가 무한대와 동등하지 않다는 뜻입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.nan_to_num(np.inf)
  1.7976931348623157e+308
  >>> np.nan_to_num(-np.inf)
  -1.7976931348623157e+308
  >>> np.nan_to_num(np.nan)
  0.0
  >>> x = np.array([np.inf, -np.inf, np.nan, -128, 128])
  >>> np.nan_to_num(x)
  array([ 1.79769313e+308, -1.79769313e+308,  0.00000000e+000, # may vary
         -1.28000000e+002,  1.28000000e+002])
  >>> np.nan_to_num(x, nan=-9999, posinf=33333333, neginf=33333333)
  array([ 3.3333333e+07,  3.3333333e+07, -9.9990000e+03,
         -1.2800000e+02,  1.2800000e+02])
  >>> nan = np.array([11, 12, -9999, 13, 14])
  >>> posinf = np.array([33333333, 11, 12, 13, 14])
  >>> neginf = np.array([11, 33333333, 12, 13, 14])
  >>> np.nan_to_num(x, nan=nan, posinf=posinf, neginf=neginf)
  array([ 3.3333333e+07,  3.3333333e+07, -9.9990000e+03, -1.2800000e+02,
          1.2800000e+02])
  >>> y = np.array([complex(np.inf, np.nan), np.nan, complex(np.nan, np.inf)])
  array([  1.79769313e+308,  -1.79769313e+308,   0.00000000e+000, # may vary
       -1.28000000e+002,   1.28000000e+002])
  >>> np.nan_to_num(y)
  array([  1.79769313e+308 +0.00000000e+000j, # may vary
           0.00000000e+000 +0.00000000e+000j,
           0.00000000e+000 +1.79769313e+308j])
  >>> np.nan_to_num(y, nan=111111, posinf=222222)
  array([222222.+111111.j, 111111.     +0.j, 111111.+222222.j])
  >>> nan = np.array([11, 12, 13])
  >>> posinf = np.array([21, 22, 23])
  >>> neginf = np.array([31, 32, 33])
  >>> np.nan_to_num(y, nan=nan, posinf=posinf, neginf=neginf)
  array([21.+11.j, 12. +0.j, 13.+23.j])
  ```
