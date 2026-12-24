<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt

**Series.dt()**
  Series 값의 datetime 유사, timedelta, 기간(period) 프로퍼티에 대한 접근자 객체입니다.

  이 접근자는 datetime 유사, timedelta, 기간(period) 데이터 타입의 프로퍼티와 메서드에 접근할 수 있게 해 줍니다. datetime64, timedelta64 또는 기간 데이터를 담은 Series와 함께 사용할 수 있습니다.

  **매개변수:**
    **data : Series**
      datetime 유사, timedelta 또는 기간(period) dtype을 가진 Series입니다.

  더 보기

  **[`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html)**
    datetime64 데이터의 Index입니다.

  예제

  ```python
  >>> dates = pd.Series(
  ...     ["2024-01-01", "2024-01-15", "2024-02-5"], dtype="datetime64[ns]"
  ... )
  >>> dates.dt.day
  0     1
  1    15
  2     5
  dtype: int32
  >>> dates.dt.month
  0    1
  1    1
  2    2
  dtype: int32
  ```

  ```python
  >>> dates = pd.Series(
  ...     ["2024-01-01", "2024-01-15", "2024-02-5"], dtype="datetime64[ns, UTC]"
  ... )
  >>> dates.dt.day
  0     1
  1    15
  2     5
  dtype: int32
  >>> dates.dt.month
  0    1
  1    1
  2    2
  dtype: int32
  ```
