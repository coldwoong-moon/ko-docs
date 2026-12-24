<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.max.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.max

**numpy.max(*a*, *axis=None*, *out=None*, *keepdims=<no value>*, *initial=<no value>*, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L3049-L3162)**
  배열의 최댓값 또는 축을 따른 최댓값을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

    **axis : None or int or tuple of ints, optional**
      연산을 수행할 축(들)입니다. 기본적으로 평탄화한 입력을 사용합니다. int의 튜플이면 이전처럼 단일 축이나 모든 축이 아니라 여러 축에 걸쳐 최댓값을 선택합니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상되는 출력과 형상 및 버퍼 길이가 같아야 합니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 `max` 메서드로 전달되지 않지만, 기본값이 아닌 값은 모두 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **initial : scalar, optional**
      출력 요소의 최솟값입니다. 빈 슬라이스에 대한 계산을 허용하려면 반드시 있어야 합니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

    **where : array_like of bool, optional**
      최댓값을 구하기 위해 비교할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

  **반환값:**
    **max : ndarray or scalar**
      *a*의 최댓값입니다. *axis*가 None이면 결과는 스칼라 값입니다. *axis*가 int이면 결과는 차원이 `a.ndim - 1`인 배열입니다. *axis*가 튜플이면 결과는 차원이 `a.ndim - len(axis)`인 배열입니다.

  더 보기

  **[`min`](numpy.min.md#numpy.min "numpy.min")**
    주어진 축을 따라 배열의 최솟값을 구하며, NaN을 전파합니다.

  **[`nanmax`](numpy.nanmax.md#numpy.nanmax "numpy.nanmax")**
    주어진 축을 따라 배열의 최댓값을 구하며, NaN을 무시합니다.

  **[`maximum`](numpy.maximum.md#numpy.maximum "numpy.maximum")**
    두 배열의 요소별 최댓값을 구하며, NaN을 전파합니다.

  **[`fmax`](https://numpy.org/doc/2.5/reference/generated/numpy.fmax.html#numpy.fmax "(numpyref에서)")**
    두 배열의 요소별 최댓값을 구하며, NaN을 무시합니다.

  **[`argmax`](numpy.argmax.md#numpy.argmax "numpy.argmax")**
    최댓값의 인덱스를 반환합니다.

  **[`nanmin`](numpy.nanmin.md#numpy.nanmin "numpy.nanmin"), [`minimum`](numpy.minimum.md#numpy.minimum "numpy.minimum"), [`fmin`](https://numpy.org/doc/2.5/reference/generated/numpy.fmin.html#numpy.fmin "(numpyref에서)")**

  참고 사항

  NaN 값은 전파됩니다. 즉 항목 중 하나라도 NaN이면 대응하는 최댓값도 NaN이 됩니다. NaN 값을 무시하려면(MATLAB의 동작) nanmax를 사용하세요.

  두 배열의 요소별 비교에 [`max`](#numpy.max "numpy.max")를 사용하지 마세요. `a.shape[0]`이 2이면 `maximum(a[0], a[1])`이 `max(a, axis=0)`보다 빠릅니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.arange(4).reshape((2,2))
  >>> a
  array([[0, 1],
         [2, 3]])
  >>> np.max(a)           # Maximum of the flattened array
  3
  >>> np.max(a, axis=0)   # Maxima along the first axis
  array([2, 3])
  >>> np.max(a, axis=1)   # Maxima along the second axis
  array([1, 3])
  >>> np.max(a, where=[False, True], initial=-1, axis=0)
  array([-1,  3])
  >>> b = np.arange(5, dtype=np.float64)
  >>> b[2] = np.nan
  >>> np.max(b)
  np.float64(nan)
  >>> np.max(b, where=~np.isnan(b), initial=-1)
  4.0
  >>> np.nanmax(b)
  4.0
  ```

  초깃값을 사용해 빈 슬라이스의 최댓값을 계산하거나 최댓값을 다른 값으로 초기화할 수 있습니다:

  ```python
  >>> np.max([[-50], [10]], axis=-1, initial=0)
  array([ 0, 10])
  ```

  초깃값은 최댓값을 결정하는 대상 요소 중 하나로 사용된다는 점에 유의하세요. 이는 빈 이터러블에만 사용되는 Python max 함수의 default 인수와 다릅니다.

  ```python
  >>> np.max([5], initial=6)
  6
  >>> max([5], default=6)
  5
  ```
