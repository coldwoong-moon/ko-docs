<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.count.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.count

**DataFrameGroupBy.count()**
  결측값을 제외하고 그룹의 개수를 계산합니다.

  그룹별로 NA/null이 아닌 관측값의 개수를 반환합니다.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹 안의 값의 개수입니다.

  더 보기

  **[`Series.count`](pandas.Series.count.md)**
    Series에 count 함수를 적용합니다.

  **[`DataFrame.count`](pandas.DataFrame.count.md)**
    DataFrame의 각 행 또는 열에 count 함수를 적용합니다.

  예제

  SeriesGroupBy의 경우:

  ```python
  >>> lst = ["a", "a", "b"]
  >>> ser = pd.Series([1, 2, np.nan], index=lst)
  >>> ser
  a    1.0
  a    2.0
  b    NaN
  dtype: float64
  >>> ser.groupby(level=0).count()
  a    2
  b    0
  dtype: int64
  ```

  DataFrameGroupBy의 경우:

  ```python
  >>> data = [[1, np.nan, 3], [1, np.nan, 6], [7, 8, 9]]
  >>> df = pd.DataFrame(
  ...     data, columns=["a", "b", "c"], index=["cow", "horse", "bull"]
  ... )
  >>> df
          a         b     c
  cow     1       NaN     3
  horse   1       NaN     6
  bull    7       8.0     9
  >>> df.groupby("a").count()
      b   c
  a
  1   0   2
  7   1   1
  ```

  Resampler의 경우:

  ```python
  >>> ser = pd.Series(
  ...     [1, 2, 3, 4],
  ...     index=pd.DatetimeIndex(
  ...         ["2023-01-01", "2023-01-15", "2023-02-01", "2023-02-15"]
  ...     ),
  ... )
  >>> ser
  2023-01-01    1
  2023-01-15    2
  2023-02-01    3
  2023-02-15    4
  dtype: int64
  >>> ser.resample("MS").count()
  2023-01-01    2
  2023-02-01    2
  Freq: MS, dtype: int64
  ```
