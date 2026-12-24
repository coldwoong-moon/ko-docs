<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.unique.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.unique

**Series.unique()**
  Series 객체의 고유한 값을 반환합니다.

  고유값은 나타난 순서대로 반환됩니다. 해시 테이블을 기반으로 고유값을 구하므로 정렬하지 않습니다.

  **반환값:**
    **ndarray or ExtensionArray**
      NumPy 배열로 반환되는 고유값입니다. 참고 사항을 확인하세요.

  더 보기

  **[`Series.drop_duplicates`](pandas.Series.drop_duplicates.md#pandas.Series.drop_duplicates "pandas.Series.drop_duplicates")**
    중복 값을 제거한 Series를 반환합니다.

  **[`unique`](pandas.unique.md#pandas.unique "pandas.unique")**
    모든 1차원 배열형 객체를 위한 최상위 unique 메서드입니다.

  **[`Index.unique`](pandas.Index.unique.md#pandas.Index.unique "pandas.Index.unique")**
    Index 객체에서 고유한 값을 갖는 Index를 반환합니다.

  비고

  고유값을 NumPy 배열로 반환합니다. 확장 배열을 기반으로 하는 Series의 경우, 고유값만 담은 해당 타입의 새 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html)를 반환합니다. 여기에는 다음이 포함됩니다.

  > - 범주형
  > - Period
  > - 시간대가 있는 Datetime
  > - 시간대가 없는 Datetime
  > - 시간 차이(Timedelta)
  > - 구간
  > - 희소
  > - IntegerNA
  > - 문자열

  예제 절을 참고하세요.

  예제

  ```python
  >>> pd.Series([2, 1, 3, 3], name="A").unique()
  array([2, 1, 3])
  ```

  ```python
  >>> pd.Series([pd.Timestamp("2016-01-01") for _ in range(3)]).unique()
  <DatetimeArray>
  ['2016-01-01 00:00:00']
  Length: 1, dtype: datetime64[us]
  ```

  ```python
  >>> pd.Series(
  ...     [pd.Timestamp("2016-01-01", tz="US/Eastern") for _ in range(3)]
  ... ).unique()
  <DatetimeArray>
  ['2016-01-01 00:00:00-05:00']
  Length: 1, dtype: datetime64[us, US/Eastern]
  ```

  Categorical은 나타난 순서대로, 같은 dtype으로 범주를 반환합니다.

  ```python
  >>> pd.Series(pd.Categorical(list("baabc"))).unique()
  ['b', 'a', 'c']
  Categories (3, str): ['a', 'b', 'c']
  >>> pd.Series(
  ...     pd.Categorical(list("baabc"), categories=list("abc"), ordered=True)
  ... ).unique()
  ['b', 'a', 'c']
  Categories (3, str): ['a' < 'b' < 'c']
  ```
