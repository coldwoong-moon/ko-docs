<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.size.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.size

**DataFrameGroupBy.size()**
  그룹 크기를 계산합니다.

  각 그룹의 행 수를 반환합니다. 그룹 간 데이터 분포를 이해하는 데 유용합니다.

  **반환값:**
    **DataFrame or Series**
      각 그룹의 행 수입니다. as_index가 True이면 Series, as_index가 False이면 DataFrame입니다.

  더 보기

  **[`Series.size`](https://pandas.pydata.org/docs/reference/api/pandas.Series.size.html)**
    Series에 size 함수를 적용합니다.

  **[`DataFrame.size`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.size.html)**
    DataFrame의 각 행 또는 열에 size 함수를 적용합니다.

  예제

  SeriesGroupBy의 경우:

  ```python
  >>> lst = ["a", "a", "b"]
  >>> ser = pd.Series([1, 2, 3], index=lst)
  >>> ser
  a     1
  a     2
  b     3
  dtype: int64
  >>> ser.groupby(level=0).size()
  a    2
  b    1
  dtype: int64
  ```

  ```python
  >>> data = [[1, 2, 3], [1, 5, 6], [7, 8, 9]]
  >>> df = pd.DataFrame(
  ...     data, columns=["a", "b", "c"], index=["owl", "toucan", "eagle"]
  ... )
  >>> df
          a  b  c
  owl     1  2  3
  toucan  1  5  6
  eagle   7  8  9
  >>> df.groupby("a").size()
  a
  1    2
  7    1
  dtype: int64
  ```

  Resampler의 경우:

  ```python
  >>> ser = pd.Series(
  ...     [1, 2, 3],
  ...     index=pd.DatetimeIndex(["2023-01-01", "2023-01-15", "2023-02-01"]),
  ... )
  >>> ser
  2023-01-01    1
  2023-01-15    2
  2023-02-01    3
  dtype: int64
  >>> ser.resample("MS").size()
  2023-01-01    2
  2023-02-01    1
  Freq: MS, dtype: int64
  ```
