<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nanstd.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nanstd

**numpy.nanstd(*a*, *axis=None*, *dtype=None*, *out=None*, *ddof=0*, *keepdims=<no value>*, *, *where=<no value>*, *mean=<no value>*, *correction=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_nanfunctions_impl.py#L1884-L2007)**
  NaN을 무시하면서 지정한 축을 따라 표준 편차를 계산합니다.

  NaN이 아닌 배열 요소의 표준 편차, 즉 분포가 퍼진 정도를 나타내는 척도를 반환합니다. 표준 편차는 기본적으로 평탄화한 배열에 대해 계산하고, 그렇지 않으면 지정한 축을 따라 계산합니다.

  모두 NaN인 슬라이스나 자유도가 0인 슬라이스의 경우 NaN을 반환하고 *RuntimeWarning*이 발생합니다.

  **매개변수:**
    **a : array_like**
      NaN이 아닌 값의 표준 편차를 계산합니다.

    **axis : {int, tuple of int, None}, optional**
      표준 편차를 계산할 축입니다. 기본값은 평탄화한 배열의 표준 편차를 계산하는 것입니다.

    **dtype : dtype, 선택 사항**
      표준 편차 계산에 사용할 타입입니다. 정수 타입 배열의 경우 기본값은 float64이고, 부동소수점 타입 배열의 경우 배열의 타입과 같습니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. 예상 출력과 형상이 같아야 하지만, (계산된 값의) 타입은 필요하면 캐스팅됩니다.

    **ddof : {int, float}, optional**
      델타 자유도(Delta Degrees of Freedom)를 뜻합니다. 계산에 사용하는 제수는 `N - ddof`이며, 여기서 `N`은 NaN이 아닌 요소의 개수를 나타냅니다. 기본적으로 *ddof*는 0입니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 원래 *a*에 대해 올바르게 브로드캐스트됩니다.

      기본값이 아닌 값이면 서브클래스의 관련 함수에 그대로 전달됩니다. 이 함수에 *keepdims* 키워드 인수가 없으면 RuntimeError가 발생합니다.

    **where : array_like of bool, optional**
      표준 편차에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.22.0에 추가.

    **mean : array_like, optional**
      평균을 다시 계산하지 않도록 평균을 제공합니다. 평균은 `keepdims=True`로 계산한 것과 같은 형상이어야 합니다. 평균을 계산한 축은 이 std 함수 호출에 사용하는 축과 같아야 합니다.

      버전 2.0.0에 추가.

    **correction : {int, float}, optional**
      `ddof` 매개변수의 Array API 호환 이름입니다. 둘 중 하나만 지정할 수 있습니다.

      버전 2.0.0에 추가.

  **반환값:**
    **standard_deviation : ndarray, 위의 dtype 매개변수를 참고하세요.**
      *out*이 None이면 표준 편차가 들어 있는 새 배열을 반환하고, 그렇지 않으면 출력 배열에 대한 참조를 반환합니다. ddof가 슬라이스에 있는 NaN이 아닌 요소의 개수 이상이거나 슬라이스에 NaN만 있으면 그 슬라이스의 결과는 NaN입니다.

  더 보기

  **[`var`](numpy.var.md#numpy.var "numpy.var"), [`mean`](numpy.mean.md#numpy.mean "numpy.mean"), [`std`](numpy.std.md#numpy.std "numpy.std")**

  **[`nanvar`](https://numpy.org/doc/2.5/reference/generated/numpy.nanvar.html#numpy.nanvar "(numpyref에서)"), [`nanmean`](numpy.nanmean.md#numpy.nanmean "numpy.nanmean")**

  **[출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)**

  참고 사항

  표준 편차는 평균과의 편차를 제곱한 값의 평균에 대한 제곱근입니다. `std = sqrt(mean(abs(x - x.mean())**2))`.

  편차 제곱의 평균은 보통 `x.sum() / N`으로 계산하며, 여기서 `N = len(x)`입니다. 그러나 *ddof*를 지정하면 제수로 `N - ddof`를 대신 사용합니다. 표준적인 통계 관행에서 `ddof=1`은 무한 모집단의 분산에 대한 불편 추정량을 제공합니다. `ddof=0`은 정규 분포를 따르는 변수의 분산에 대한 최대 우도 추정값을 제공합니다. 이 함수에서 계산하는 표준 편차는 추정된 분산의 제곱근이므로, `ddof=1`을 사용하더라도 그 자체로 표준 편차의 불편 추정값이 되지는 않습니다.

  복소수의 경우 [`std`](numpy.std.md#numpy.std "numpy.std")는 제곱하기 전에 절댓값을 취하므로 결과는 항상 실수이고 음이 아니라는 점에 유의하십시오.

  부동소수점 입력의 경우 *std* 는 입력과 같은 정밀도로 계산됩니다. 입력 데이터에 따라, 특히 float32의 경우(아래 예제 참고) 결과가 부정확해질 수 있습니다. [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype") 키워드로 정밀도가 더 높은 누산기를 지정하면 이 문제를 완화할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, np.nan], [3, 4]])
  >>> np.nanstd(a)
  1.247219128924647
  >>> np.nanstd(a, axis=0)
  array([1., 0.])
  >>> np.nanstd(a, axis=1)
  array([0.,  0.5]) # may vary
  ```
