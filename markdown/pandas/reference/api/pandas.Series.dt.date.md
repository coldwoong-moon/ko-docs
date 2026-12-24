<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.date.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.date

**Series.dt.date**
  python [`datetime.date`](../../../python/library/datetime.md#datetime.date "(in Python v3.15)") 객체의 numpy 배열을 반환합니다.

  즉, 시간과 시간대 정보가 없는 Timestamp의 날짜 부분입니다.

  더 보기

  **[`DatetimeIndex.time`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.time.html)**
    [`datetime.time`](../../../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체의 NumPy 배열을 반환합니다. Timestamp의 시간 부분입니다.

  **[`DatetimeIndex.year`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.year.html)**
    datetime의 연도입니다.

  **[`DatetimeIndex.month`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.month.html)**
    월이며, 1월=1, 12월=12입니다.

  **[`DatetimeIndex.day`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day.html)**
    datetime의 일입니다.

  예제

  Series의 경우:

  ```python
  >>> s = pd.Series(["1/1/2020 10:00:00+00:00", "2/1/2020 11:00:00+00:00"])
  >>> s = pd.to_datetime(s)
  >>> s
  0   2020-01-01 10:00:00+00:00
  1   2020-02-01 11:00:00+00:00
  dtype: datetime64[us, UTC]
  >>> s.dt.date
  0    2020-01-01
  1    2020-02-01
  dtype: object
  ```

  DatetimeIndex의 경우:

  ```python
  >>> idx = pd.DatetimeIndex(
  ...     ["1/1/2020 10:00:00+00:00", "2/1/2020 11:00:00+00:00"]
  ... )
  >>> idx.date
  array([datetime.date(2020, 1, 1), datetime.date(2020, 2, 1)], dtype=object)
  ```
