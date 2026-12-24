<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.quantile.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.quantile

**numpy.quantile(*a*, *q*, *axis=None*, *out=None*, *overwrite_input=False*, *method='linear'*, *keepdims=False*, *, *weights=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L4268-L4510)**
  지정한 축을 따라 데이터의 q번째 분위수를 계산합니다.

  **매개변수:**
    **a : 실수의 array_like**
      입력 배열 또는 배열로 변환할 수 있는 객체입니다.

    **q : array_like of float**
      계산할 분위수의 확률 또는 확률의 시퀀스입니다. 값은 0 이상 1 이하여야 합니다.

    **axis : {int, tuple of int, None}, optional**
      분위수를 계산할 축입니다. 기본값은 배열을 평탄화한 버전을 따라 분위수를 계산하는 것입니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상 및 버퍼 길이가 같아야 하지만, (출력의) 형은 필요하면 캐스팅됩니다.

    **overwrite_input : bool, 선택 사항**
      True이면 메모리를 절약하기 위해 중간 계산에서 입력 배열 *a*를 수정할 수 있게 합니다. 이 경우 함수가 끝난 뒤 입력 *a*의 내용은 정의되지 않습니다.

    **method : str, optional**
      이 매개변수는 분위수를 추정하는 데 사용할 방법을 지정합니다. 여러 가지 방법이 있으며, 일부는 NumPy에만 있습니다. 권장하는 옵션은 다음과 같으며, 번호는 [[1]](#re01cd3f3acfe-1) 에 나오는 번호입니다.

      1. ‘inverted_cdf’
      2. ‘averaged_inverted_cdf’
      3. ‘closest_observation’
      4. ‘interpolated_inverted_cdf’
      5. ‘hazen’
      6. ‘weibull’
      7. ‘linear’ (default)
      8. ‘median_unbiased’
      9. ‘normal_unbiased’

      처음 세 방법은 불연속입니다. 이전 버전의 NumPy와의 호환성을 위해 기본값인 ‘linear’ (7.) 옵션의 다음과 같은 불연속 변형을 사용할 수 있습니다.

      - ‘lower’
      - ‘higher’,
      - ‘midpoint’
      - ‘nearest’

      자세한 내용은 참고 절을 보세요.

      버전 1.22.0에서 변경: 이 인수의 이전 이름은 “interpolation”이었으며 “linear” 기본값과 마지막 네 가지 옵션만 제공했습니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 원래 배열 *a*에 대해 올바르게 브로드캐스트됩니다.

    **weights : array_like, optional**
      *a*의 값에 연결된 가중치의 배열입니다. *a*의 각 값은 연결된 가중치에 따라 분위수에 기여합니다. 가중치 배열은 1차원이거나(이 경우 길이가 주어진 축을 따른 *a*의 크기와 같아야 합니다) *a*와 같은 형상일 수 있습니다. *weights=None*이면 *a*의 모든 데이터의 가중치가 1이라고 가정합니다. *method=”inverted_cdf”*만 가중치를 지원합니다. 자세한 내용은 참고 절을 보세요.

      버전 2.0.0에 추가.

  **반환값:**
    **quantile : scalar or ndarray**
      *q*가 단일 확률이고 *axis=None*이면 결과는 스칼라입니다. 여러 확률 수준이 주어지면 결과의 첫 번째 축이 분위수에 대응합니다. 나머지 축은 *a*를 축소한 뒤 남은 축입니다. 입력에 정수나 `float64`보다 작은 부동소수점이 있으면 출력 데이터 타입은 `float64`입니다. 그렇지 않으면 출력 데이터 타입은 입력의 데이터 타입과 같습니다. *out*을 지정하면 그 배열을 대신 반환합니다.

  더 보기

  **[`mean`](numpy.mean.md#numpy.mean "numpy.mean")**

  **[`percentile`](numpy.percentile.md#numpy.percentile "numpy.percentile")**
    q가 [0, 100] 범위라는 점을 제외하면 quantile과 동등합니다.

  **[`median`](numpy.median.md#numpy.median "numpy.median")**
    `quantile(..., 0.5)`와 동등합니다.

  **[`nanquantile`](https://numpy.org/doc/2.5/reference/generated/numpy.nanquantile.html#numpy.nanquantile "(numpyref에서)")**

  참고 사항

  기저 분포에서 얻은 표본 *a*가 주어지면 [`quantile`](#numpy.quantile "numpy.quantile")은 역누적 분포 함수의 비모수 추정값을 제공합니다.

  기본적으로 이 추정은 *a*를 정렬한 사본인 `y`의 인접한 요소 사이를 보간하여 수행합니다:

  ```python
  (1-g)*y[j] + g*y[j+1]
  ```

  여기서 인덱스 `j`와 계수 `g`는 `q * (n-1)`의 정수 부분과 소수 부분이고, `n`은 표본의 요소 개수입니다.

  이는 H&F [[1]](#re01cd3f3acfe-1) 의 식 1의 특수한 경우입니다. 더 일반적으로는 다음과 같습니다.

  - `j = (q*n + m - 1) // 1`, and
  - `g = (q*n + m - 1) % 1`,

  여기서 `m`은 여러 가지 관례에 따라 정의될 수 있습니다. 원하는 관례는 `method` 매개변수로 선택할 수 있습니다.

  | `method` | H&F에서의 번호 | `m` |
  | --- | --- | --- |
  | `interpolated_inverted_cdf` | 4 | `0` |
  | `hazen` | 5 | `1/2` |
  | `weibull` | 6 | `q` |
  | `linear` (default) | 7 | `1 - q` |
  | `median_unbiased` | 8 | `q/3 + 1/3` |
  | `normal_unbiased` | 9 | `q/4 + 3/8` |

  공식의 결과가 음이 아닌 인덱스의 허용 범위를 벗어나는 경우 인덱스 `j`와 `j + 1`은 `0`부터 `n - 1`까지의 범위로 잘립니다. `j`와 `g`의 공식에 있는 `- 1`은 Python의 0부터 시작하는 인덱싱을 반영한 것입니다.

  위의 표에는 H&F의 추정량 중 확률 *q*의 연속 함수인 것(추정량 4-9)만 포함되어 있습니다. NumPy는 H&F의 세 가지 불연속 추정량(추정량 1-3)도 제공하며, 여기서 `j`는 위와 같이 정의되고, `m`은 다음과 같이 정의되며, `g`는 실숫값 `index = q*n + m - 1`과 `j`의 함수입니다.

  1. `inverted_cdf`: `m = 0` and `g = int(index - j > 0)`
  2. `averaged_inverted_cdf`: `m = 0` and
     `g = (1 + int(index - j > 0)) / 2`
  3. `closest_observation`: `m = -1/2` and
     `g = 1 - int((index == j) & (j%2 == 1))`

  이전 버전의 NumPy와의 호환성을 위해 [`quantile`](#numpy.quantile "numpy.quantile")은 네 가지 불연속 추정량을 추가로 제공합니다. `method='linear'`와 마찬가지로 모두 `m = 1 - q`이므로 `j = q*(n-1) // 1`이지만, `g`는 다음과 같이 정의됩니다.

  - `lower`: `g = 0`
  - `midpoint`: `g = 0.5`
  - `higher`: `g = 1`
  - `nearest`: `g = (q*(n-1) % 1) > 0.5`

  **가중 분위수:** 더 엄밀하게는, 확률 측도 \(P\)를 갖는 누적 분포 함수 \(F(y)=P(Y \leq y)\)의 확률 수준 \(q\)에서의 분위수는 다음 *포함 조건(coverage conditions)* 을 만족하는 임의의 수 \(x\)로 정의됩니다.

  \[P(Y < x) \leq q \quad\text{and}\quad P(Y \leq x) \geq q\]

  여기서 확률 변수는 \(Y\sim P\)입니다. [`quantile`](#numpy.quantile "numpy.quantile")의 결과인 표본 분위수는 길이가 `n`인 데이터 벡터 *a*가 주어졌을 때, 알려지지 않은 \(F\)로 표현되는 기저 모집단의 분위수에 대한 비모수 추정을 제공합니다.

  위의 추정량 중 일부는 \(F\)를 데이터의 경험적 분포 함수로 볼 때, 즉 \(F(y) = \frac{1}{n} \sum_i 1_{a_i \leq y}\)로 볼 때 나타납니다. 그러면 여러 방법은 위의 포함 조건을 만족하는 \(x\)를 서로 다르게 선택한 것에 해당합니다. 이 접근 방식을 따르는 방법은 `inverted_cdf`와 `averaged_inverted_cdf`입니다.

  가중 분위수에서도 포함 조건은 여전히 성립합니다. 경험적 누적 분포가 가중 버전, 즉 \(P(Y \leq t) = \frac{1}{\sum_i w_i} \sum_i w_i 1_{x_i \leq t}\)로 바뀔 뿐입니다. `method="inverted_cdf"`만 가중치를 지원합니다.

  참고 문헌

  [1]
  ([1](#id1),[2](#id2))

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
  >>> np.quantile(a, 0.5)
  3.5
  >>> np.quantile(a, 0.5, axis=0)
  array([6.5, 4.5, 2.5])
  >>> np.quantile(a, 0.5, axis=1)
  array([7.,  2.])
  >>> np.quantile(a, 0.5, axis=1, keepdims=True)
  array([[7.],
         [2.]])
  >>> m = np.quantile(a, 0.5, axis=0)
  >>> out = np.zeros_like(m)
  >>> np.quantile(a, 0.5, axis=0, out=out)
  array([6.5, 4.5, 2.5])
  >>> m
  array([6.5, 4.5, 2.5])
  >>> b = a.copy()
  >>> np.quantile(b, 0.5, axis=1, overwrite_input=True)
  array([7.,  2.])
  >>> assert not np.all(a == b)
  ```

  대부분의 방법을 시각화한 내용은 [`numpy.percentile`](numpy.percentile.md#numpy.percentile "numpy.percentile")도 참고하세요.
