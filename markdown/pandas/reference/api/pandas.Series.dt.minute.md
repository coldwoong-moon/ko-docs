<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.minute.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.minute

**Series.dt.minute**
  datetime의 분입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에서 분 구성 요소를 반환합니다. 값의 범위는 0부터 59까지입니다.

  더 보기

  **[`DatetimeIndex.hour`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.hour.html)**
    datetime의 시입니다.

  **[`DatetimeIndex.second`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.second.html)**
    datetime의 초입니다.

  예제

  ```python
  >>> datetime_series = pd.Series(
  ...     pd.date_range("2000-01-01", periods=3, freq="min")
  ... )
  >>> datetime_series
  0   2000-01-01 00:00:00
  1   2000-01-01 00:01:00
  2   2000-01-01 00:02:00
  dtype: datetime64[us]
  >>> datetime_series.dt.minute
  0    0
  1    1
  2    2
  dtype: int32
  ```
