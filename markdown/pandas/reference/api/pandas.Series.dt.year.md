<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.year.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.year

**Series.dt.year**
  datetime의 연도입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에서 연 구성 요소를 반환합니다. 반환되는 값은 달력 연도를 나타내는 정수입니다.

  더 보기

  **[`DatetimeIndex.month`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.month.html)**
    월이며, 1월=1, 12월=12입니다.

  **[`DatetimeIndex.day`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day.html)**
    datetime의 일입니다.

  예제

  ```python
  >>> datetime_series = pd.Series(
  ...     pd.date_range("2000-01-01", periods=3, freq="YE")
  ... )
  >>> datetime_series
  0   2000-12-31
  1   2001-12-31
  2   2002-12-31
  dtype: datetime64[us]
  >>> datetime_series.dt.year
  0    2000
  1    2001
  2    2002
  dtype: int32
  ```
