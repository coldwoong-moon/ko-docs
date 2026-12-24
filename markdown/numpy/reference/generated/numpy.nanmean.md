<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nanmean.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nanmean

**numpy.nanmean(*a*, *axis=None*, *dtype=None*, *out=None*, *keepdims=<no value>*, *, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_nanfunctions_impl.py#L952-L1054)**
  NaN을 무시하고 지정한 축을 따라 산술 평균을 계산합니다.

  배열 요소의 평균을 반환합니다. 기본적으로 평탄화한 배열에 대해 평균을 구하고, 그렇지 않으면 지정한 축을 따라 구합니다. 정수 입력의 경우 중간값과 반환값에 [`float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")를 사용합니다.

  모두 NaN인 슬라이스에 대해서는 NaN을 반환하고 *RuntimeWarning*이 발생합니다.

  **매개변수:**
    **a : array_like**
      평균을 구할 수를 담은 배열입니다. *a*가 배열이 아니면 변환을 시도합니다.

    **axis : {int, tuple of int, None}, optional**
      평균을 계산할 축(들)입니다. 기본값은 평탄화한 배열의 평균을 계산하는 것입니다.

    **dtype : data-type, optional**
      평균을 계산하는 데 사용할 형입니다. 정수 입력의 기본값은 [`float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")이고, inexact 입력의 경우 입력 dtype과 같습니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 기본값은 `None`입니다. 지정하면 예상 출력과 형상이 같아야 하지만, 형은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 원래 *a*에 대해 올바르게 브로드캐스트됩니다.

      기본값이 아닌 값이면 *keepdims*가 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray")의 서브클래스에 있는 [`mean`](numpy.mean.md#numpy.mean "numpy.mean") 또는 [`sum`](numpy.sum.md#numpy.sum "numpy.sum") 메서드로 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **where : array_like of bool, optional**
      평균에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.22.0에 추가.

  **반환값:**
    **m : ndarray, 위의 dtype 매개변수 참고**
      *out=None*이면 평균값을 담은 새 배열을 반환하고, 그렇지 않으면 출력 배열에 대한 참조를 반환합니다. NaN만 들어 있는 슬라이스에 대해서는 Nan을 반환합니다.

  더 보기

  **[`average`](numpy.average.md#numpy.average "numpy.average")**
    가중 평균입니다

  **[`mean`](numpy.mean.md#numpy.mean "numpy.mean")**
    NaN을 무시하지 않고 구한 산술 평균입니다

  **[`var`](numpy.var.md#numpy.var "numpy.var"), [`nanvar`](https://numpy.org/doc/2.5/reference/generated/numpy.nanvar.html#numpy.nanvar "(numpyref에서)")**

  참고 사항

  산술 평균은 축을 따라 구한 NaN이 아닌 요소의 합을 NaN이 아닌 요소의 개수로 나눈 값입니다.

  부동소수점 입력의 경우 평균은 입력과 같은 정밀도로 계산된다는 점에 유의하세요. 입력 데이터에 따라 이 때문에 결과가 부정확할 수 있으며, [`float32`](../arrays.scalars.md#numpy.float32 "numpy.float32")에서 특히 그렇습니다. [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype") 키워드로 정밀도가 더 높은 누산기를 지정하면 이 문제를 완화할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, np.nan], [3, 4]])
  >>> np.nanmean(a)
  2.6666666666666665
  >>> np.nanmean(a, axis=0)
  array([2.,  4.])
  >>> np.nanmean(a, axis=1)
  array([1.,  3.5]) # may vary
  ```
