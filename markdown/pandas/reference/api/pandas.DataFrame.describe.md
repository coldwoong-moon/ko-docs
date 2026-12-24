<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.describe

**DataFrame.describe(*percentiles=None*, *include=None*, *exclude=None*)**
  기술 통계를 생성합니다.

  분석한 각 열의 분포에 대해 `NaN` 값을 제외하고 중심 경향, 산포, 형태를 요약합니다. 기본적으로 숫자 열만 분석합니다. 숫자가 아닌 열도 분석하려면 `include`를, dtype으로 열을 제외하려면 `exclude`를 전달하세요.

  **매개변수:**
    **percentiles : list-like of numbers, optional**
      출력에 포함할 백분위수입니다. 모두 0과 1 사이여야 합니다. 기본값 `None`은 25번째, 50번째, 75번째 백분위수를 반환합니다.

    **include : ‘all’, list-like of dtypes or None (default), optional**
      포함할 열 dtype입니다. 선택지는 다음과 같습니다.

      - `'all'` : 숫자가 아닌 열을 포함해 모든 열을 포함합니다.
      - dtype의 리스트형 객체 : [`DataFrame.select_dtypes()`](pandas.DataFrame.select_dtypes.md#pandas.DataFrame.select_dtypes "pandas.DataFrame.select_dtypes")와 같은 방식으로 결과를 주어진 dtype의 열로 제한합니다(예: `include=[np.number]` 또는 `include=["category"]`).
      - `None` (기본값) : 숫자 열만 포함하며, 숫자 열이 없으면 대신 object 열과 범주형 열을 포함합니다.

    **exclude : list-like of dtypes or None (default), optional**
      [`DataFrame.select_dtypes()`](pandas.DataFrame.select_dtypes.md#pandas.DataFrame.select_dtypes "pandas.DataFrame.select_dtypes")와 같은 방식으로 결과에서 뺄 열 dtype입니다. `None`(기본값)이면 아무것도 제외하지 않습니다.

  **반환값:**
    **DataFrame**
      DataFrame 열의 요약 통계량입니다.

  더 보기

  **[`Series.describe`](pandas.Series.describe.md#pandas.Series.describe "pandas.Series.describe")**
    Series의 기술 통계량을 생성합니다.

  **[`DataFrame.count`](pandas.DataFrame.count.md#pandas.DataFrame.count "pandas.DataFrame.count")**
    열별 NA가 아닌 관측값의 개수입니다.

  **[`DataFrame.max`](pandas.DataFrame.max.md#pandas.DataFrame.max "pandas.DataFrame.max")**
    각 열 값의 최댓값입니다.

  **[`DataFrame.min`](pandas.DataFrame.min.md#pandas.DataFrame.min "pandas.DataFrame.min")**
    각 열 값의 최솟값입니다.

  **[`DataFrame.mean`](pandas.DataFrame.mean.md#pandas.DataFrame.mean "pandas.DataFrame.mean")**
    값의 평균입니다.

  **[`DataFrame.std`](pandas.DataFrame.std.md#pandas.DataFrame.std "pandas.DataFrame.std")**
    관측값의 표준편차입니다.

  **[`DataFrame.select_dtypes`](pandas.DataFrame.select_dtypes.md#pandas.DataFrame.select_dtypes "pandas.DataFrame.select_dtypes")**
    dtype을 기준으로 열을 포함하거나 제외한 DataFrame의 부분집합입니다.

  비고

  숫자 열의 경우 결과의 인덱스에는 `count`, `mean`, `std`, `min`, `max` 및 요청한 백분위수가 포함됩니다. 기본적으로 하위 백분위수는 `25`, 상위 백분위수는 `75`이며, `50` 백분위수는 중앙값과 같습니다.

  object 열의 경우 결과의 인덱스에는 `count`, `unique`, `top`, `freq`가 포함됩니다. `top`은 가장 흔한 값이고 `freq`는 그 개수입니다. 여러 값이 최고 개수로 동률이면 `top`은 그중에서 임의로 선택됩니다.

  `include='all'`이면 결과의 인덱스는 dtype별 인덱스의 합집합이며, 주어진 열의 dtype에 적용되지 않는 통계량은 `NaN`입니다.

  예제

  기본적으로 숫자 열만 분석합니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "categorical": pd.Categorical(["d", "e", "f"]),
  ...         "numeric": [1, 2, 3],
  ...         "object": ["a", "b", "c"],
  ...     }
  ... )
  >>> df.describe()
         numeric
  count      3.0
  mean       2.0
  std        1.0
  min        1.0
  25%        1.5
  50%        2.0
  75%        2.5
  max        3.0
  ```

  dtype과 관계없이 모든 열을 분석합니다.

  ```python
  >>> df.describe(include="all")
         categorical  numeric object
  count            3      3.0      3
  unique           3      NaN      3
  top              d      NaN      a
  freq             1      NaN      1
  mean           NaN      2.0    NaN
  std            NaN      1.0    NaN
  min            NaN      1.0    NaN
  25%            NaN      1.5    NaN
  50%            NaN      2.0    NaN
  75%            NaN      2.5    NaN
  max            NaN      3.0    NaN
  ```

  결과를 특정 dtype으로 제한합니다.

  ```python
  >>> df.describe(include=["category"])
         categorical
  count            3
  unique           3
  top              d
  freq             1
  ```

  특정 dtype을 제외합니다.

  ```python
  >>> df.describe(exclude=[np.number])
         categorical object
  count            3      3
  unique           3      3
  top              d      a
  freq             1      1
  ```
