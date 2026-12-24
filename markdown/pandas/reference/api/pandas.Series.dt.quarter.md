<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.quarter.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.quarter

**Series.dt.quarter**
  날짜의 분기입니다.

  이 어트리뷰트는 Series/Index의 각 datetime 값에 대해 연도의 분기를 반환합니다. 1분기는 1월부터 3월까지, 2분기는 4월부터 6월까지, 3분기는 7월부터 9월까지, 4분기는 10월부터 12월까지입니다.

  더 보기

  **[`DatetimeIndex.snap`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.snap.html)**
    타임스탬프를 가장 가까운 빈도 발생 시점에 맞춥니다.

  **[`DatetimeIndex.time`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.time.html)**
    datetime.time 객체의 NumPy 배열을 반환합니다. Timestamp의 시간 부분입니다.

  예제

  Series의 경우:

  ```python
  >>> s = pd.Series(["1/1/2020 10:00:00+00:00", "4/1/2020 11:00:00+00:00"])
  >>> s = pd.to_datetime(s)
  >>> s
  0   2020-01-01 10:00:00+00:00
  1   2020-04-01 11:00:00+00:00
  dtype: datetime64[us, UTC]
  >>> s.dt.quarter
  0    1
  1    2
  dtype: int32
  ```

  DatetimeIndex의 경우:

  ```python
  >>> idx = pd.DatetimeIndex(["1/1/2020 10:00:00+00:00",
  ...                         "2/1/2020 11:00:00+00:00"])
  >>> idx.quarter
  Index([1, 1], dtype='int32')
  ```
