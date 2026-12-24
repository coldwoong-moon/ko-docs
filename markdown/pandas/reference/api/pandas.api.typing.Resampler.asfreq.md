<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.asfreq.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Resampler.asfreq

**final Resampler.asfreq(*fill_value=None*)**
  새 빈도에서의 값을 반환하며, 본질적으로 재인덱싱입니다.

  이 메서드는 집계 없이 지정한 빈도의 데이터를 선택합니다. 더 높은 빈도로 업샘플링하거나 특정 시점을 선택할 때 유용합니다.

  **매개변수:**
    **fill_value : scalar, optional**
      업샘플링할 때 결측값에 사용할 값입니다(이미 있던 NaN은 채우지 않습니다).

  **반환값:**
    **DataFrame or Series**
      지정한 빈도의 값입니다.

  더 보기

  **[`Series.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.Series.asfreq.html)**
    TimeSeries를 지정한 빈도로 변환합니다.

  **[`DataFrame.asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.asfreq.html)**
    TimeSeries를 지정한 빈도로 변환합니다.

  예제

  ```python
  >>> ser = pd.Series(
  ...     [1, 2, 3, 4],
  ...     index=pd.DatetimeIndex(
  ...         ["2023-01-01", "2023-01-31", "2023-02-01", "2023-02-28"]
  ...     ),
  ... )
  >>> ser
  2023-01-01    1
  2023-01-31    2
  2023-02-01    3
  2023-02-28    4
  dtype: int64
  >>> ser.resample("MS").asfreq()
  2023-01-01    1
  2023-02-01    3
  Freq: MS, dtype: int64
  ```
