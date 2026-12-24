<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.hour.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.hour

**Series.dt.hour**
  datetime의 시입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에서 시 구성 요소를 반환합니다. 값의 범위는 0부터 23까지이며, 하루의 시를 24시간 형식으로 나타냅니다.

  더 보기

  **[`DatetimeIndex.day`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day.html)**
    datetime의 일입니다.

  **[`DatetimeIndex.minute`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.minute.html)**
    datetime의 분입니다.

  **[`DatetimeIndex.second`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.second.html)**
    datetime의 초입니다.

  예제

  ```python
  >>> datetime_series = pd.Series(
  ...     pd.date_range("2000-01-01", periods=3, freq="h")
  ... )
  >>> datetime_series
  0   2000-01-01 00:00:00
  1   2000-01-01 01:00:00
  2   2000-01-01 02:00:00
  dtype: datetime64[us]
  >>> datetime_series.dt.hour
  0    0
  1    1
  2    2
  dtype: int32
  ```
