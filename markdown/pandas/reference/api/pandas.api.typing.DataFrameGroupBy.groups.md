<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.groups.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.groups

**property DataFrameGroupBy.groups**
  딕셔너리 {그룹 이름 -> 그룹 레이블}입니다.

  이 프로퍼티는 groupby 연산 중에 형성된 그룹화의 딕셔너리 표현을 제공합니다. 각 키는 지정한 열의 고유한 그룹 값을 나타내고, 각 값은 그 그룹에 속하는 인덱스 레이블의 리스트입니다.

  더 보기

  **`core.groupby.DataFrameGroupBy.get_group`**
    제공된 이름의 그룹을 `DataFrameGroupBy` 객체에서 가져옵니다.

  **`core.groupby.SeriesGroupBy.get_group`**
    제공된 이름의 그룹을 `SeriesGroupBy` 객체에서 가져옵니다.

  **`core.resample.Resampler.get_group`**
    제공된 이름의 그룹을 `Resampler` 객체에서 가져옵니다.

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
  >>> ser.groupby(level=0).groups
  {'a': ['a', 'a'], 'b': ['b']}
  ```

  DataFrameGroupBy의 경우:

  ```python
  >>> data = [[1, 2, 3], [1, 5, 6], [7, 8, 9]]
  >>> df = pd.DataFrame(data, columns=["a", "b", "c"])
  >>> df
     a  b  c
  0  1  2  3
  1  1  5  6
  2  7  8  9
  >>> df.groupby(by="a").groups
  {1: [0, 1], 7: [2]}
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
  >>> ser.resample("MS").groups
  {Timestamp('2023-01-01 00:00:00'): np.int64(2),
   Timestamp('2023-02-01 00:00:00'): np.int64(4)}
  ```
