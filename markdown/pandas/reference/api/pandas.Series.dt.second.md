<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.second.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.second

**Series.dt.second**
  datetime의 초입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에서 초 구성 요소를 반환합니다. 값의 범위는 0부터 59까지입니다.

  더 보기

  **[`DatetimeIndex.minute`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.minute.html)**
    datetime의 분입니다.

  **[`DatetimeIndex.microsecond`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.microsecond.html)**
    datetime의 마이크로초입니다.

  **[`DatetimeIndex.nanosecond`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.nanosecond.html)**
    datetime의 나노초입니다.

  예제

  ```python
  >>> datetime_series = pd.Series(
  ...     pd.date_range("2000-01-01", periods=3, freq="s")
  ... )
  >>> datetime_series
  0   2000-01-01 00:00:00
  1   2000-01-01 00:00:01
  2   2000-01-01 00:00:02
  dtype: datetime64[us]
  >>> datetime_series.dt.second
  0    0
  1    1
  2    2
  dtype: int32
  ```
