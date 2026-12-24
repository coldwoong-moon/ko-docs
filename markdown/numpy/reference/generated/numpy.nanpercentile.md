<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.nanpercentile.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.nanpercentile

**numpy.nanpercentile(*a*, *q*, *axis=None*, *out=None*, *overwrite_input=False*, *method='linear'*, *keepdims=<no value>*, *, *weights=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_nanfunctions_impl.py#L1226-L1397)**
  nan 값을 무시하면서 지정한 축을 따라 데이터의 q번째 백분위수를 계산합니다.

  배열 요소의 q번째 백분위수를 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 배열 또는 배열로 변환할 수 있는 객체이며, 무시할 nan 값을 포함합니다.

    **q : array_like of float**
      계산할 백분위수 또는 백분위수의 시퀀스이며, 0 이상 100 이하여야 합니다.

    **axis : {int, tuple of int, None}, optional**
      백분위수를 계산할 축입니다. 기본값은 배열을 평탄화한 버전을 따라 백분위수를 계산하는 것입니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상 및 버퍼 길이가 같아야 하지만, (출력의) 형은 필요하면 캐스팅됩니다.

    **overwrite_input : bool, 선택 사항**
      True이면 메모리를 절약하기 위해 중간 계산에서 입력 배열 *a*를 수정할 수 있게 합니다. 이 경우 함수가 끝난 뒤 입력 *a*의 내용은 정의되지 않습니다.

    **method : str, optional**
      이 매개변수는 백분위수를 추정하는 데 사용할 방법을 지정합니다. 여러 가지 방법이 있으며, 일부는 NumPy에만 있습니다. 설명은 참고 절을 보세요. H&F 논문 [[1]](#re21b1d0b0470-1) 에 요약된 R 타입 순으로 정렬한 옵션은 다음과 같습니다.

      1. ‘inverted_cdf’
      2. ‘averaged_inverted_cdf’
      3. ‘closest_observation’
      4. ‘interpolated_inverted_cdf’
      5. ‘hazen’
      6. ‘weibull’
      7. ‘linear’ (default)
      8. ‘median_unbiased’
      9. ‘normal_unbiased’

      처음 세 방법은 불연속입니다. NumPy는 기본값인 ‘linear’ (7.) 옵션의 다음과 같은 불연속 변형도 정의합니다.

      - ‘lower’
      - ‘higher’,
      - ‘midpoint’
      - ‘nearest’

      버전 1.22.0에서 변경: 이 인수의 이전 이름은 “interpolation”이었으며 “linear” 기본값과 마지막 네 가지 옵션만 제공했습니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 원래 배열 *a*에 대해 올바르게 브로드캐스트됩니다.

      기본값이 아닌 값이면 (빈 배열이라는 특수한 경우에) 기반 배열의 [`mean`](numpy.mean.md#numpy.mean "numpy.mean") 함수로 전달됩니다. 배열이 서브클래스이고 [`mean`](numpy.mean.md#numpy.mean "numpy.mean")에 *keepdims* 키워드 인수가 없으면 RuntimeError가 발생합니다.

    **weights : array_like, optional**
      *a*의 값에 연결된 가중치의 배열입니다. *a*의 각 값은 연결된 가중치에 따라 백분위수에 기여합니다. 가중치 배열은 1차원이거나(이 경우 길이가 주어진 축을 따른 *a*의 크기와 같아야 합니다) *a*와 같은 형상일 수 있습니다. *weights=None*이면 *a*의 모든 데이터의 가중치가 1이라고 가정합니다. *method=”inverted_cdf”*만 가중치를 지원합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **percentile : scalar or ndarray**
      *q*가 단일 백분위수이고 *axis=None*이면 결과는 스칼라입니다. 여러 백분위수가 주어지면 결과의 첫 번째 축이 백분위수에 대응합니다. 나머지 축은 *a*를 축소한 뒤 남은 축입니다. 입력에 정수나 `float64`보다 작은 부동소수점이 있으면 출력 데이터 타입은 `float64`입니다. 그렇지 않으면 출력 데이터 타입은 입력의 데이터 타입과 같습니다. *out*을 지정하면 그 배열을 대신 반환합니다.

  더 보기

  **[`nanmean`](numpy.nanmean.md#numpy.nanmean "numpy.nanmean")**

  **[`nanmedian`](https://numpy.org/doc/2.5/reference/generated/numpy.nanmedian.html#numpy.nanmedian "(numpyref에서)")**
    `nanpercentile(..., 50)`과 동등합니다.

  **[`percentile`](numpy.percentile.md#numpy.percentile "numpy.percentile"), [`median`](numpy.median.md#numpy.median "numpy.median"), [`mean`](numpy.mean.md#numpy.mean "numpy.mean")**

  **[`nanquantile`](https://numpy.org/doc/2.5/reference/generated/numpy.nanquantile.html#numpy.nanquantile "(numpyref에서)")**
    q가 [0, 1] 범위라는 점을 제외하면 nanpercentile과 동등합니다.

  참고 사항

  백분율 *q*를 사용한 [`numpy.nanpercentile`](#numpy.nanpercentile "numpy.nanpercentile")의 동작은 인수 `q/100`을 사용한 [`numpy.quantile`](numpy.quantile.md#numpy.quantile "numpy.quantile")의 동작과 같습니다(nan 값은 무시). 자세한 내용은 [`numpy.quantile`](numpy.quantile.md#numpy.quantile "numpy.quantile")을 참고하세요.

  참고 문헌

  [[1](#id1)]

  R. J. Hyndman and Y. Fan,
  “Sample quantiles in statistical packages,”
  The American Statistician, 50(4), pp. 361-365, 1996

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[10., 7., 4.], [3., 2., 1.]])
  >>> a[0][1] = np.nan
  >>> a
  array([[10.,  nan,   4.],
        [ 3.,   2.,   1.]])
  >>> np.percentile(a, 50)
  np.float64(nan)
  >>> np.nanpercentile(a, 50)
  3.0
  >>> np.nanpercentile(a, 50, axis=0)
  array([6.5, 2. , 2.5])
  >>> np.nanpercentile(a, 50, axis=1, keepdims=True)
  array([[7.],
         [2.]])
  >>> m = np.nanpercentile(a, 50, axis=0)
  >>> out = np.zeros_like(m)
  >>> np.nanpercentile(a, 50, axis=0, out=out)
  array([6.5, 2. , 2.5])
  >>> m
  array([6.5,  2. ,  2.5])
  ```

  ```python
  >>> b = a.copy()
  >>> np.nanpercentile(b, 50, axis=1, overwrite_input=True)
  array([7., 2.])
  >>> assert not np.all(a==b)
  ```
