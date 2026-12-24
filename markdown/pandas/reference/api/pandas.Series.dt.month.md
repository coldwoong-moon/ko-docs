<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.month.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.month

**Series.dt.month**
  월이며, 1월=1, 12월=12입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에서 월 구성 요소를 반환합니다. 월은 1(1월)부터 12(12월)까지의 번호로 나타냅니다.

  더 보기

  **[`DatetimeIndex.year`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.year.html)**
    datetime의 연도입니다.

  **[`DatetimeIndex.day`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day.html)**
    datetime의 일입니다.

  예제

  ```python
  >>> datetime_series = pd.Series(
  ...     pd.date_range("2000-01-01", periods=3, freq="ME")
  ... )
  >>> datetime_series
  0   2000-01-31
  1   2000-02-29
  2   2000-03-31
  dtype: datetime64[us]
  >>> datetime_series.dt.month
  0    1
  1    2
  2    3
  dtype: int32
  ```
