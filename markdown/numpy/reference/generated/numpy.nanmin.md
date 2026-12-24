<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nanmin.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nanmin

**numpy.nanmin(*a*, *axis=None*, *out=None*, *keepdims=<no value>*, *initial=<no value>*, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_nanfunctions_impl.py#L252-L374)**
  NaN을 무시하고 배열의 최솟값 또는 축을 따른 최솟값을 반환합니다. 모두 NaN인 슬라이스를 만나면 `RuntimeWarning`이 발생하고 그 슬라이스에 대해 Nan을 반환합니다.

  **매개변수:**
    **a : array_like**
      최솟값을 구할 수를 담은 배열입니다. *a*가 배열이 아니면 변환을 시도합니다.

    **axis : {int, tuple of int, None}, optional**
      최솟값을 계산할 축(들)입니다. 기본값은 평탄화한 배열의 최솟값을 계산하는 것입니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 기본값은 `None`입니다. 지정하면 예상 출력과 형상이 같아야 하지만, 형은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 원래 *a*에 대해 올바르게 브로드캐스트됩니다.

      값이 기본값이 아니면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`min`](numpy.min.md#numpy.min "numpy.min") 메서드로 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **initial : scalar, optional**
      출력 요소의 최댓값입니다. 빈 슬라이스에 대한 계산을 허용하려면 반드시 있어야 합니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.22.0에 추가.

    **where : array_like of bool, optional**
      최솟값을 구하기 위해 비교할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.22.0에 추가.

  **반환값:**
    **nanmin : ndarray**
      *a*와 형상이 같고 지정한 축이 제거된 배열입니다. *a*가 0차원 배열이거나 axis가 None이면 ndarray 스칼라를 반환합니다. *a*와 같은 dtype을 반환합니다.

  더 보기

  **[`nanmax`](numpy.nanmax.md#numpy.nanmax "numpy.nanmax")**
    주어진 축을 따라 배열의 최댓값을 구하며, NaN을 무시합니다.

  **[`amin`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)")**
    주어진 축을 따라 배열의 최솟값을 구하며, NaN을 전파합니다.

  **[`fmin`](https://numpy.org/doc/2.5/reference/generated/numpy.fmin.html#numpy.fmin "(numpyref에서)")**
    두 배열의 요소별 최솟값을 구하며, NaN을 무시합니다.

  **[`minimum`](numpy.minimum.md#numpy.minimum "numpy.minimum")**
    두 배열의 요소별 최솟값을 구하며, NaN을 전파합니다.

  **[`isnan`](numpy.isnan.md#numpy.isnan "numpy.isnan")**
    어느 요소가 숫자가 아닌지(NaN) 보여 줍니다.

  **[`isfinite`](numpy.isfinite.md#numpy.isfinite "numpy.isfinite")**
    어떤 요소가 NaN도 무한대도 아닌지 보여 줍니다.

  **[`amax`](https://numpy.org/doc/2.5/reference/generated/numpy.amax.html#numpy.amax "(numpyref에서)"), [`fmax`](https://numpy.org/doc/2.5/reference/generated/numpy.fmax.html#numpy.fmax "(numpyref에서)"), [`maximum`](numpy.maximum.md#numpy.maximum "numpy.maximum")**

  참고 사항

  NumPy는 IEEE 이진 부동소수점 산술 표준(IEEE 754)을 사용합니다. 이는 NaN(Not a Number)이 무한대와 동등하지 않다는 뜻입니다. 양의 무한대는 매우 큰 수로 취급하고, 음의 무한대는 매우 작은 수(즉 음수)로 취급합니다.

  입력이 정수형이면 이 함수는 np.min과 동등합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, np.nan]])
  >>> np.nanmin(a)
  1.0
  >>> np.nanmin(a, axis=0)
  array([1.,  2.])
  >>> np.nanmin(a, axis=1)
  array([1.,  3.])
  ```

  양의 무한대와 음의 무한대가 있을 때:

  ```python
  >>> np.nanmin([1, 2, np.nan, np.inf])
  1.0
  >>> np.nanmin([1, 2, np.nan, -np.inf])
  -inf
  ```
