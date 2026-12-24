<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.percentile.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.percentile

**numpy.percentile(*a*, *q*, *axis=None*, *out=None*, *overwrite_input=False*, *method='linear'*, *keepdims=False*, *, *weights=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L4065-L4260)**
  지정한 축을 따라 데이터의 q번째 백분위수를 계산합니다.

  배열 요소의 q번째 백분위수를 반환합니다.

  **매개변수:**
    **a : 실수의 array_like**
      입력 배열 또는 배열로 변환할 수 있는 객체입니다.

    **q : array_like of float**
      계산할 백분위수의 백분율 또는 백분율의 시퀀스입니다. 값은 0 이상 100 이하여야 합니다.

    **axis : {int, tuple of int, None}, optional**
      백분위수를 계산할 축입니다. 기본값은 배열을 평탄화한 버전을 따라 백분위수를 계산하는 것입니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상 및 버퍼 길이가 같아야 하지만, (출력의) 형은 필요하면 캐스팅됩니다.

    **overwrite_input : bool, 선택 사항**
      True이면 메모리를 절약하기 위해 중간 계산에서 입력 배열 *a*를 수정할 수 있게 합니다. 이 경우 함수가 끝난 뒤 입력 *a*의 내용은 정의되지 않습니다.

    **method : str, optional**
      이 매개변수는 백분위수를 추정하는 데 사용할 방법을 지정합니다. 여러 가지 방법이 있으며, 일부는 NumPy에만 있습니다. 설명은 참고 절을 보세요. H&F 논문 [[1]](#r08bde0ebf37b-1) 에 요약된 R 타입 순으로 정렬한 옵션은 다음과 같습니다.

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

    **weights : array_like, optional**
      *a*의 값에 연결된 가중치의 배열입니다. *a*의 각 값은 연결된 가중치에 따라 백분위수에 기여합니다. 가중치 배열은 1차원이거나(이 경우 길이가 주어진 축을 따른 *a*의 크기와 같아야 합니다) *a*와 같은 형상일 수 있습니다. *weights=None*이면 *a*의 모든 데이터의 가중치가 1이라고 가정합니다. *method=”inverted_cdf”*만 가중치를 지원합니다. 자세한 내용은 참고 절을 보세요.

      버전 2.0.0에 추가.

  **반환값:**
    **percentile : scalar or ndarray**
      *q*가 단일 백분위수이고 *axis=None*이면 결과는 스칼라입니다. 여러 백분위수가 주어지면 결과의 첫 번째 축이 백분위수에 대응합니다. 나머지 축은 *a*를 축소한 뒤 남은 축입니다. 입력에 정수나 `float64`보다 작은 부동소수점이 있으면 출력 데이터 타입은 `float64`입니다. 그렇지 않으면 출력 데이터 타입은 입력의 데이터 타입과 같습니다. *out*을 지정하면 그 배열을 대신 반환합니다.

  더 보기

  **[`mean`](numpy.mean.md#numpy.mean "numpy.mean")**

  **[`median`](numpy.median.md#numpy.median "numpy.median")**
    `percentile(..., 50)`과 동등합니다.

  **[`nanpercentile`](numpy.nanpercentile.md#numpy.nanpercentile "numpy.nanpercentile")**

  **[`quantile`](numpy.quantile.md#numpy.quantile "numpy.quantile")**
    q가 [0, 1] 범위라는 점을 제외하면 percentile과 동등합니다.

  참고 사항

  백분율 *q*를 사용한 [`numpy.percentile`](#numpy.percentile "numpy.percentile")의 동작은 인수 `q/100`을 사용한 [`numpy.quantile`](numpy.quantile.md#numpy.quantile "numpy.quantile")의 동작과 같습니다. 자세한 내용은 [`numpy.quantile`](numpy.quantile.md#numpy.quantile "numpy.quantile")을 참고하세요.

  참고 문헌

  [[1](#id1)]

  R. J. Hyndman and Y. Fan,
  “Sample quantiles in statistical packages,”
  The American Statistician, 50(4), pp. 361-365, 1996

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[10, 7, 4], [3, 2, 1]])
  >>> a
  array([[10,  7,  4],
         [ 3,  2,  1]])
  >>> np.percentile(a, 50)
  3.5
  >>> np.percentile(a, 50, axis=0)
  array([6.5, 4.5, 2.5])
  >>> np.percentile(a, 50, axis=1)
  array([7.,  2.])
  >>> np.percentile(a, 50, axis=1, keepdims=True)
  array([[7.],
         [2.]])
  ```

  ```python
  >>> m = np.percentile(a, 50, axis=0)
  >>> out = np.zeros_like(m)
  >>> np.percentile(a, 50, axis=0, out=out)
  array([6.5, 4.5, 2.5])
  >>> m
  array([6.5, 4.5, 2.5])
  ```

  ```python
  >>> b = a.copy()
  >>> np.percentile(b, 50, axis=1, overwrite_input=True)
  array([7.,  2.])
  >>> assert not np.all(a == b)
  ```

  여러 방법을 그래프로 시각화할 수 있습니다.

  ```python
  import matplotlib.pyplot as plt

  a = np.arange(4)
  p = np.linspace(0, 100, 6001)
  ax = plt.gca()
  lines = [
      ('linear', '-', 'C0'),
      ('inverted_cdf', ':', 'C1'),
      # Almost the same as `inverted_cdf`:
      ('averaged_inverted_cdf', '-.', 'C1'),
      ('closest_observation', ':', 'C2'),
      ('interpolated_inverted_cdf', '--', 'C1'),
      ('hazen', '--', 'C3'),
      ('weibull', '-.', 'C4'),
      ('median_unbiased', '--', 'C5'),
      ('normal_unbiased', '-.', 'C6'),
      ]
  for method, style, color in lines:
      ax.plot(
          p, np.percentile(a, p, method=method),
          label=method, linestyle=style, color=color)
  ax.set(
      title='Percentiles for different methods and data: ' + str(a),
      xlabel='Percentile',
      ylabel='Estimated percentile value',
      yticks=a)
  ax.legend(bbox_to_anchor=(1.03, 1))
  plt.tight_layout()
  plt.show()
  ```

  ![../../../../../numpy/_images/numpy-percentile-1.png.webp](../../../../numpy/_images/numpy-percentile-1.png.webp)
