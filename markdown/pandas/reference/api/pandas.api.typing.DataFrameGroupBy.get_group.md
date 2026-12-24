<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.get_group.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.get_group

**DataFrameGroupBy.get_group(*name*)**
  제공된 이름의 그룹으로 DataFrame을 생성합니다.

  이 메서드는 주어진 이름으로 식별되는 특정 그룹에 속하는 모든 행을 가져옵니다.

  **매개변수:**
    **name : object**
      DataFrame으로 가져올 그룹의 이름입니다.

  **반환값:**
    **Series 또는 DataFrame**
      제공된 그룹에 대응하는 Series 또는 DataFrame을 가져옵니다.

  더 보기

  **[`DataFrameGroupBy.groups`](pandas.api.typing.DataFrameGroupBy.groups.md#pandas.api.typing.DataFrameGroupBy.groups "pandas.api.typing.DataFrameGroupBy.groups")**
    groupby 연산 중에 형성된 그룹화의 딕셔너리 표현입니다.

  **[`DataFrameGroupBy.indices`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.indices.html#pandas.api.typing.DataFrameGroupBy.indices "(pandasref에서)")**
    그룹의 행에서 요소의 위치로의 매핑을 제공합니다.

  **[`SeriesGroupBy.groups`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.groups.html#pandas.api.typing.SeriesGroupBy.groups "(pandasref에서)")**
    groupby 연산 중에 형성된 그룹화의 딕셔너리 표현입니다.

  **[`SeriesGroupBy.indices`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.indices.html#pandas.api.typing.SeriesGroupBy.indices "(pandasref에서)")**
    그룹의 행에서 요소의 위치로의 매핑을 제공합니다.

  예제

  SeriesGroupBy의 경우:

  ```python
  >>> lst = ["a", "a", "b"]
  >>> ser = pd.Series([1, 2, 3], index=lst)
  >>> ser
  a    1
  a    2
  b    3
  dtype: int64
  >>> ser.groupby(level=0).get_group("a")
  a    1
  a    2
  dtype: int64
  ```

  DataFrameGroupBy의 경우:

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
  >>> df.groupby(by=["a"]).get_group((1,))
          a  b  c
  owl     1  2  3
  toucan  1  5  6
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
  >>> ser.resample("MS").get_group("2023-01-01")
  2023-01-01    1
  2023-01-15    2
  dtype: int64
  ```
