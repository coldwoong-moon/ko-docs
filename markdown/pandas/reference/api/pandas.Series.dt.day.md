<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.day.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.day

**Series.dt.day**
  datetime의 일입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에서 월의 일 구성 요소를 반환합니다. 값의 범위는 월에 따라 1부터 31까지입니다.

  더 보기

  **[`DatetimeIndex.year`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.year.html)**
    datetime의 연도입니다.

  **[`DatetimeIndex.month`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.month.html)**
    월이며, 1월=1, 12월=12입니다.

  **[`DatetimeIndex.hour`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.hour.html)**
    datetime의 시입니다.

  예제

  ```python
  >>> datetime_series = pd.Series(
  ...     pd.date_range("2000-01-01", periods=3, freq="D")
  ... )
  >>> datetime_series
  0   2000-01-01
  1   2000-01-02
  2   2000-01-03
  dtype: datetime64[us]
  >>> datetime_series.dt.day
  0    1
  1    2
  2    3
  dtype: int32
  ```
