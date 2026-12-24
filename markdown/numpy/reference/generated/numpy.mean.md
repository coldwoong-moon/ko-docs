<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.mean.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.mean

**numpy.mean(*a*, *axis=None*, *dtype=None*, *out=None*, *keepdims=<no value>*, *, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L3737-L3863)**
  지정한 축을 따라 산술 평균을 계산합니다.

  배열 요소의 평균을 반환합니다. 기본적으로 평탄화한 배열에 대해 평균을 구하고, 그렇지 않으면 지정한 축을 따라 구합니다. 정수 입력의 경우 중간값과 반환값에 [`float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")를 사용합니다.

  **매개변수:**
    **a : array_like**
      평균을 구할 수를 담은 배열입니다. *a*가 배열이 아니면 변환을 시도합니다.

    **axis : None or int or tuple of ints, optional**
      평균을 계산할 축(들)입니다. 기본값은 평탄화한 배열의 평균을 계산하는 것입니다.

      int의 튜플이면 이전처럼 단일 축이나 모든 축이 아니라 여러 축에 걸쳐 평균을 구합니다.

    **dtype : data-type, optional**
      평균을 계산하는 데 사용할 형입니다. 정수 입력의 기본값은 [`float64`](../arrays.scalars.md#numpy.float64 "numpy.float64")이고, 부동소수점 입력의 경우 입력 dtype과 같습니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 기본값은 `None`입니다. 제공하는 경우 예상되는 출력과 형상이 같아야 하지만, 형은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`mean`](#numpy.mean "numpy.mean") 메서드로 전달되지 않지만, 기본값이 아닌 값은 모두 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **where : array_like of bool, optional**
      평균에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.20.0에 추가.

  **반환값:**
    **m : ndarray, 위의 dtype 매개변수 참고**
      *out=None*이면 평균값을 담은 새 배열을 반환하고, 그렇지 않으면 출력 배열에 대한 참조를 반환합니다.

  더 보기

  **[`average`](numpy.average.md#numpy.average "numpy.average")**
    가중 평균입니다

  **[`std`](numpy.std.md#numpy.std "numpy.std"), [`var`](numpy.var.md#numpy.var "numpy.var"), [`nanmean`](numpy.nanmean.md#numpy.nanmean "numpy.nanmean"), [`nanstd`](numpy.nanstd.md#numpy.nanstd "numpy.nanstd"), [`nanvar`](https://numpy.org/doc/2.5/reference/generated/numpy.nanvar.html#numpy.nanvar "(numpyref에서)")**

  참고 사항

  산술 평균은 축을 따라 구한 요소의 합을 요소의 개수로 나눈 값입니다.

  부동소수점 입력의 경우 평균은 입력과 같은 정밀도로 계산된다는 점에 유의하세요. 입력 데이터에 따라 이 때문에 결과가 부정확할 수 있으며, [`float32`](../arrays.scalars.md#numpy.float32 "numpy.float32")에서 특히 그렇습니다(아래 예를 참고하세요). [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype") 키워드로 정밀도가 더 높은 누산기를 지정하면 이 문제를 완화할 수 있습니다.

  기본적으로 [`float16`](../arrays.scalars.md#numpy.float16 "numpy.float16") 결과는 정밀도를 높이기 위해 [`float32`](../arrays.scalars.md#numpy.float32 "numpy.float32") 중간값을 사용해 계산합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 4]])
  >>> np.mean(a)
  2.5
  >>> np.mean(a, axis=0)
  array([2., 3.])
  >>> np.mean(a, axis=1)
  array([1.5, 3.5])
  ```

  단정밀도에서는 [`mean`](#numpy.mean "numpy.mean")이 부정확할 수 있습니다:

  ```python
  >>> a = np.zeros((2, 512*512), dtype=np.float32)
  >>> a[0, :] = 1.0
  >>> a[1, :] = 0.1
  >>> np.mean(a)
  np.float32(0.54999924)
  ```

  float64로 평균을 계산하면 더 정확합니다:

  ```python
  >>> np.mean(a, dtype=np.float64)
  0.55000000074505806 # may vary
  ```

  timedelta64로 평균을 계산할 수도 있습니다:

  ```python
  >>> b = np.array([1, 3], dtype="timedelta64[D]")
  >>> np.mean(b)
  np.timedelta64(2,'D')
  ```

  where 인수를 지정하는 경우:

  ```python
  >>> a = np.array([[5, 9, 13], [14, 10, 12], [11, 15, 19]])
  >>> np.mean(a)
  12.0
  >>> np.mean(a, where=[[True], [False], [False]])
  9.0
  ```
