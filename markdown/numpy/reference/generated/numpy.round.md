<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.round.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.round

**numpy.round(*a*, *decimals=0*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L3620-L3712)**
  주어진 소수 자릿수로 균등하게(짝수 쪽으로) 반올림합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

    **decimals : int, optional**
      반올림할 소수 자릿수입니다(기본값: 0). decimals가 음수이면 소수점 왼쪽의 자릿수를 지정합니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. 예상 출력과 형상이 같아야 하지만, 출력값의 타입은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

  **반환값:**
    **rounded_array : ndarray**
      반올림한 값을 담은, *a*와 타입이 같은 배열입니다. *out*을 지정하지 않으면 새 배열을 만듭니다. 결과에 대한 참조를 반환합니다.

      복소수의 실수부와 허수부는 따로 반올림합니다. 부동소수점을 반올림한 결과는 부동소수점입니다.

  더 보기

  **[`ndarray.round`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.round.html#numpy.ndarray.round "(numpyref에서)")**
    동등한 메서드

  **[`around`](https://numpy.org/doc/2.5/reference/generated/numpy.around.html#numpy.around "(numpyref에서)")**
    이 함수의 별칭입니다.

  **[`ceil`](numpy.ceil.md#numpy.ceil "numpy.ceil"), [`fix`](https://numpy.org/doc/2.5/reference/generated/numpy.fix.html#numpy.fix "(numpyref에서)"), [`floor`](numpy.floor.md#numpy.floor "numpy.floor"), [`rint`](https://numpy.org/doc/2.5/reference/generated/numpy.rint.html#numpy.rint "(numpyref에서)"), [`trunc`](https://numpy.org/doc/2.5/reference/generated/numpy.trunc.html#numpy.trunc "(numpyref에서)")**

  참고 사항

  반올림한 십진 값 사이의 정확히 중간에 있는 값의 경우 NumPy는 가장 가까운 짝수 값으로 반올림합니다. 따라서 1.5와 2.5는 2.0으로, -0.5와 0.5는 0.0으로 반올림되는 식입니다.

  `np.round`는 빠르지만 때로는 부정확한 알고리즘을 사용해 부동소수점 데이터 타입을 반올림합니다. 양의 *decimals*에 대해서는 `np.true_divide(np.rint(a * 10**decimals), 10**decimals)`와 동등하며, IEEE 부동소수점 표준 [[1]](#r25ee6110317b-1) 에서 십진 소수를 부정확하게 표현하는 데 따른 오차와 10의 거듭제곱으로 스케일링할 때 생기는 오차가 있습니다. 예를 들어 다음에서 추가된 “1”을 눈여겨보세요.

  ```python
  >>> np.round(56294995342131.5, 3)
  56294995342131.51
  ```

  이러한 값을 고정된 소수 자릿수로 출력하는 것이 목적이라면 numpy의 부동소수점 출력 루틴을 사용해 출력되는 소수 자릿수를 제한하는 편이 좋습니다.

  ```python
  >>> np.format_float_positional(56294995342131.5, precision=3)
  '56294995342131.5'
  ```

  부동소수점 출력 루틴은 소수점 뒤의 자릿수를 계산하기 위해 정확하지만 계산 비용이 훨씬 더 큰 알고리즘을 사용합니다.

  또는 Python의 내장 [`round`](#numpy.round "numpy.round") 함수는 64비트 부동소수점 값에 대해 더 정확하지만 더 느린 알고리즘을 사용합니다.

  ```python
  >>> round(56294995342131.5, 3)
  56294995342131.5
  >>> np.round(16.055, 2), round(16.055, 2)  # equals 16.0549999999999997
  (16.06, 16.05)
  ```

  참고 문헌

  [[1](#id1)]

  “Lecture Notes on the Status of IEEE 754”, William Kahan,
  <https://people.eecs.berkeley.edu/~wkahan/ieee754status/IEEE754.PDF>

  예제

  ```python
  >>> import numpy as np
  >>> np.round([0.37, 1.64])
  array([0., 2.])
  >>> np.round([0.37, 1.64], decimals=1)
  array([0.4, 1.6])
  >>> np.round([.5, 1.5, 2.5, 3.5, 4.5]) # rounds to nearest even value
  array([0., 2., 2., 4., 4.])
  >>> np.round([1,2,3,11], decimals=1) # ndarray of ints is returned
  array([ 1,  2,  3, 11])
  >>> np.round([1,2,3,11], decimals=-1)
  array([ 0,  0,  0, 10])
  ```
