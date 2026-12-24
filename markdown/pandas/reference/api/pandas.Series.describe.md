<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.describe.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.describe

**Series.describe(*percentiles=None*, *include=None*, *exclude=None*)**
  기술 통계를 생성합니다.

  `NaN` 값을 제외하고 Series 분포의 중심 경향, 산포, 형태를 요약합니다. 반환되는 통계량의 집합은 Series의 dtype에 따라 달라집니다. 참고 사항을 참고하세요.

  **매개변수:**
    **percentiles : list-like of numbers, optional**
      출력에 포함할 백분위수입니다. 모두 0과 1 사이여야 합니다. 기본값 `None`은 25번째, 50번째, 75번째 백분위수를 반환합니다.

    **include : 없음**
      Series에는 아무 효과가 없습니다. 사용 중단되었으며 향후 버전에서 제거될 예정입니다.

    **exclude : 없음**
      Series에는 아무 효과가 없습니다. 사용 중단되었으며 향후 버전에서 제거될 예정입니다.

  **반환값:**
    **Series**
      Series의 요약 통계량입니다.

  더 보기

  **[`DataFrame.describe`](pandas.DataFrame.describe.md#pandas.DataFrame.describe "pandas.DataFrame.describe")**
    DataFrame의 기술 통계량을 생성합니다.

  **[`Series.count`](pandas.Series.count.md#pandas.Series.count "pandas.Series.count")**
    NA가 아닌 관측값의 수입니다.

  **[`Series.max`](pandas.Series.max.md#pandas.Series.max "pandas.Series.max")**
    값의 최댓값입니다.

  **[`Series.min`](pandas.Series.min.md#pandas.Series.min "pandas.Series.min")**
    값의 최솟값입니다.

  **[`Series.mean`](pandas.Series.mean.md#pandas.Series.mean "pandas.Series.mean")**
    값의 평균입니다.

  **[`Series.std`](pandas.Series.std.md#pandas.Series.std "pandas.Series.std")**
    관측값의 표준편차입니다.

  비고

  숫자 dtype의 경우 결과의 인덱스에는 `count`, `mean`, `std`, `min`, `max`와 요청한 백분위수가 포함됩니다. 기본적으로 하위 백분위수는 `25`이고 상위 백분위수는 `75`입니다. `50` 백분위수는 중앙값과 같습니다.

  object dtype(예: 문자열)의 경우 결과의 인덱스에는 `count`, `unique`, `top`, `freq`가 포함됩니다. `top`은 가장 흔한 값이고 `freq`는 그 개수입니다. 여러 값의 개수가 공동으로 가장 많으면 `top`은 그중에서 임의로 선택됩니다.

  datetime dtype의 경우 결과에는 `mean`과 요청한 백분위수도 포함되며, 이는 내부 타임스탬프에 대해 계산됩니다.

  예제

  숫자 Series입니다.

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.describe()
  count    3.0
  mean     2.0
  std      1.0
  min      1.0
  25%      1.5
  50%      2.0
  75%      2.5
  max      3.0
  dtype: float64
  ```

  object Series입니다.

  ```python
  >>> s = pd.Series(["a", "a", "b", "c"])
  >>> s.describe()
  count     4
  unique    3
  top       a
  freq      2
  dtype: object
  ```

  datetime Series입니다.

  ```python
  >>> s = pd.Series(
  ...     [
  ...         np.datetime64("2000-01-01"),
  ...         np.datetime64("2010-01-01"),
  ...         np.datetime64("2010-01-01"),
  ...     ]
  ... )
  >>> s.describe()
  count                      3
  mean     2006-09-01 08:00:00
  min      2000-01-01 00:00:00
  25%      2004-12-31 12:00:00
  50%      2010-01-01 00:00:00
  75%      2010-01-01 00:00:00
  max      2010-01-01 00:00:00
  dtype: object
  ```
