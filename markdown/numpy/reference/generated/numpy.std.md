<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.std.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.std

**numpy.std(*a*, *axis=None*, *dtype=None*, *out=None*, *ddof=0*, *keepdims=<no value>*, *, *where=<no value>*, *mean=<no value>*, *correction=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L3871-L4067)**
  지정한 축을 따라 표준 편차를 계산합니다.

  배열 요소의 분포가 퍼진 정도를 나타내는 척도인 표준 편차를 반환합니다. 표준 편차는 기본적으로 평탄화한 배열에 대해 계산하며, 그렇지 않으면 지정한 축을 따라 계산합니다.

  **매개변수:**
    **a : array_like**
      이 값들의 표준 편차를 계산합니다.

    **axis : None or int or tuple of ints, optional**
      표준 편차를 계산할 축입니다. 기본값은 평탄화한 배열의 표준 편차를 계산하는 것입니다. 정수의 튜플이면 이전처럼 단일 축이나 모든 축이 아니라 여러 축에 대해 표준 편차를 계산합니다.

    **dtype : dtype, 선택 사항**
      표준 편차 계산에 사용할 타입입니다. 정수 타입 배열의 경우 기본값은 float64이고, 부동소수점 타입 배열의 경우 배열의 타입과 같습니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. 예상 출력과 형상이 같아야 하지만, (계산된 값의) 타입은 필요하면 캐스팅됩니다. 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

    **ddof : {int, float}, optional**
      자유도 차감값(Delta Degrees of Freedom)을 뜻합니다. 계산에 사용하는 제수는 `N - ddof`이며, 여기서 `N`은 요소의 개수입니다. 기본적으로 *ddof*는 0입니다. *ddof* 사용에 대한 자세한 내용은 참고 사항을 보십시오.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`std`](#numpy.std "numpy.std") 메서드로 전달되지 않지만, 기본값이 아닌 값은 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **where : array_like of bool, optional**
      표준 편차에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.20.0에 추가.

    **mean : array_like, optional**
      평균을 다시 계산하지 않도록 평균을 제공합니다. 평균은 `keepdims=True`로 계산한 것과 같은 형상이어야 합니다. 평균을 계산한 축은 이 std 함수 호출에 사용하는 축과 같아야 합니다.

      버전 2.0.0에 추가.

    **correction : {int, float}, optional**
      `ddof` 매개변수의 Array API 호환 이름입니다. 둘 중 하나만 지정할 수 있습니다.

      버전 2.0.0에 추가.

  **반환값:**
    **standard_deviation : ndarray, 위의 dtype 매개변수를 참고하세요.**
      *out*이 None이면 표준 편차를 담은 새 배열을 반환하고, 그렇지 않으면 출력 배열에 대한 참조를 반환합니다.

  더 보기

  **[`var`](numpy.var.md#numpy.var "numpy.var"), [`mean`](numpy.mean.md#numpy.mean "numpy.mean"), [`nanmean`](numpy.nanmean.md#numpy.nanmean "numpy.nanmean"), [`nanstd`](numpy.nanstd.md#numpy.nanstd "numpy.nanstd"), [`nanvar`](https://numpy.org/doc/2.5/reference/generated/numpy.nanvar.html#numpy.nanvar "(numpyref에서)")**

  **[출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)**

  참고 사항

  배열의 표준 편차 계산에는 흔히 쓰이는 여러 변형이 있습니다. 입력 *a*가 1차원 NumPy 배열이고 `mean`을 인수로 제공했거나 `a.mean()`으로 계산했다고 하면, NumPy는 배열의 표준 편차를 다음과 같이 계산합니다:

  ```python
  N = len(a)
  d2 = abs(a - mean)**2  # abs is for complex `a`
  var = d2.sum() / (N - ddof)  # note use of `ddof`
  std = var**0.5
  ```

  인수 *ddof*의 값은 상황에 따라 서로 다른 값이 유용합니다. NumPy의 기본값 `ddof=0`은 다음 식에 해당합니다.

  \[\sqrt{\frac{\sum_i{|a_i - \bar{a}|^2 }}{N}}\]

  이는 통계학 분야에서 “모집단 표준 편차”라고 부르기도 합니다. *a*가 가능한 관측값의 완전한 모집단인 것처럼 표준 편차의 정의를 *a*에 적용하기 때문입니다.

  다른 많은 라이브러리는 배열의 표준 편차를 다르게 정의합니다. 예를 들면 다음과 같습니다.

  \[\sqrt{\frac{\sum_i{|a_i - \bar{a}|^2 }}{N - 1}}\]

  통계학에서는 이렇게 얻은 값을 “표본 표준 편차”라고 부르기도 합니다. *a*가 더 큰 모집단에서 뽑은 임의 표본이라면, 이 계산은 모집단 분산의 불편 추정값의 제곱근을 제공하기 때문입니다. 분모에 \(N-1\)을 사용하는 것을 흔히 “베셀 보정(Bessel’s correction)”이라고 합니다. 모집단의 실제 평균 대신 *a*의 표본 평균을 사용할 때 분산 추정값에 생기는 (더 낮은 값 쪽으로의) 편향을 보정하기 때문입니다. 이렇게 얻은 표준 편차 추정값은 여전히 편향되어 있지만, 보정하지 않았을 때보다는 편향이 작습니다. 이 값을 구하려면 `ddof=1`을 사용하십시오.

  복소수의 경우 [`std`](#numpy.std "numpy.std")는 제곱하기 전에 절댓값을 취하므로 결과는 항상 실수이고 음이 아니라는 점에 유의하십시오.

  부동소수점 입력의 경우 표준 편차는 입력과 같은 정밀도로 계산합니다. 입력 데이터에 따라서는 이 때문에 결과가 부정확할 수 있으며, 특히 float32에서 그렇습니다(아래 예제 참고). [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype") 키워드로 정확도가 더 높은 누산기를 지정하면 이 문제를 완화할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 4]])
  >>> np.std(a)
  1.1180339887498949 # may vary
  >>> np.std(a, axis=0)
  array([1.,  1.])
  >>> np.std(a, axis=1)
  array([0.5,  0.5])
  ```

  단정밀도에서는 std()가 부정확할 수 있습니다.

  ```python
  >>> a = np.zeros((2, 512*512), dtype=np.float32)
  >>> a[0, :] = 1.0
  >>> a[1, :] = 0.1
  >>> np.std(a)
  np.float32(0.45000005)
  ```

  float64로 표준 편차를 계산하면 더 정확합니다.

  ```python
  >>> np.std(a, dtype=np.float64)
  0.44999999925494177 # may vary
  ```

  where 인수를 지정하는 경우:

  ```python
  >>> a = np.array([[14, 8, 11, 10], [7, 9, 10, 11], [10, 15, 5, 10]])
  >>> np.std(a)
  2.614064523559687 # may vary
  >>> np.std(a, where=[[True], [True], [False]])
  2.0
  ```

  mean 키워드를 사용하여 계산 시간을 절약합니다.

  ```python
  >>> import numpy as np
  >>> from timeit import timeit
  >>> a = np.array([[14, 8, 11, 10], [7, 9, 10, 11], [10, 15, 5, 10]])
  >>> mean = np.mean(a, axis=1, keepdims=True)
  >>>
  >>> g = globals()
  >>> n = 10000
  >>> t1 = timeit("std = np.std(a, axis=1, mean=mean)", globals=g, number=n)
  >>> t2 = timeit("std = np.std(a, axis=1)", globals=g, number=n)
  >>> print(f'Percentage execution time saved {100*(t2-t1)/t2:.0f}%')

  Percentage execution time saved 30%
  ```
