<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.strftime.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.strftime

**Series.dt.strftime(*date_format*)**
  지정한 date_format을 사용해 Index로 변환합니다.

  date_format으로 지정한 형식의 문자열로 이루어진 Index를 반환합니다. date_format은 Python 표준 라이브러리와 같은 문자열 형식을 지원합니다. 문자열 형식에 대한 자세한 내용은 [Python 문자열 형식 문서](https://docs.python.org/3/library/datetime.html#strftime-and-strptime-behavior)에서 확인할 수 있습니다.

  C strftime API는 지원하지만 Python 문자열 형식 문서에는 없는 형식(예: “%R”, “%r”)은 공식적으로 지원되지 않으므로, 가급적 지원되는 동등한 형식(예: “%H:%M”, “%I:%M:%S %p”)으로 바꿔야 합니다.

  PeriodIndex는 추가 지시자를 지원하며, 자세한 내용은 Period.strftime에 있습니다.

  **매개변수:**
    **date_format : str**
      날짜 형식 문자열입니다(예: “%%Y-%%m-%%d”).

  **반환값:**
    **ndarray[object]**
      형식을 지정한 문자열의 NumPy ndarray입니다.

  더 보기

  **[`to_datetime`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")**
    주어진 인수를 datetime으로 변환합니다.

  **[`DatetimeIndex.normalize`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.normalize.html)**
    시간을 자정으로 맞춘 DatetimeIndex를 반환합니다.

  **[`DatetimeIndex.round`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.round.html)**
    DatetimeIndex를 지정한 freq로 반올림합니다.

  **[`DatetimeIndex.floor`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.floor.html)**
    DatetimeIndex를 지정한 freq로 내림합니다.

  **[`Timestamp.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.strftime.html)**
    단일 Timestamp의 형식을 지정합니다.

  **[`Period.strftime`](https://pandas.pydata.org/docs/reference/api/pandas.Period.strftime.html)**
    단일 Period의 형식을 지정합니다.

  예제

  ```python
  >>> rng = pd.date_range(pd.Timestamp("2018-03-10 09:00"), periods=3, freq="s")
  >>> rng.strftime("%B %d, %Y, %r")
  Index(['March 10, 2018, 09:00:00 AM', 'March 10, 2018, 09:00:01 AM',
         'March 10, 2018, 09:00:02 AM'],
        dtype='str')
  ```
