<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.ffill.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Resampler.ffill

**final Resampler.ffill(*limit=None*)**
  값을 앞에서부터 채웁니다(forward fill).

  이 메서드는 마지막 유효한 관측값을 다음 유효한 관측값까지 앞으로 전파해 결측값을 채웁니다. 시계열 분석에서 데이터를 더 높은 빈도로 리샘플링(업샘플링)하고 리샘플링된 출력의 빈 곳을 채울 때 흔히 사용합니다.

  **매개변수:**
    **limit : int, optional**
      채울 값의 최대 개수입니다.

  **반환값:**
    **Series**
      결측값을 앞의 값으로 채운 리샘플링된 데이터입니다.

  더 보기

  **[`Series.fillna`](pandas.Series.fillna.md)**
    지정한 방법으로 NA/NaN 값을 채웁니다.

  **[`DataFrame.fillna`](pandas.DataFrame.fillna.md)**
    지정한 방법으로 NA/NaN 값을 채웁니다.

  예제

  여기서는 `Series`만 만듭니다.

  ```python
  >>> ser = pd.Series(
  ...     [1, 2, 3, 4],
  ...     index=pd.DatetimeIndex(
  ...         ["2023-01-01", "2023-01-15", "2023-02-01", "2023-02-15"]
  ...     ),
  ... )
  >>> ser
  2023-01-01    1
  2023-01-15    2
  2023-02-01    3
  2023-02-15    4
  dtype: int64
  ```

  다운샘플링에서의 `ffill` 예제(리샘플링 후 날짜가 더 적어집니다):

  ```python
  >>> ser.resample("MS").ffill()
  2023-01-01    1
  2023-02-01    3
  Freq: MS, dtype: int64
  ```

  업샘플링에서의 `ffill` 예제(새 날짜를 이전 값으로 채웁니다):

  ```python
  >>> ser.resample("W").ffill()
  2023-01-01    1
  2023-01-08    1
  2023-01-15    2
  2023-01-22    2
  2023-01-29    2
  2023-02-05    3
  2023-02-12    3
  2023-02-19    4
  Freq: W-SUN, dtype: int64
  ```

  업샘플링하면서 제한을 두는 경우(첫 번째 새 날짜만 이전 값으로 채웁니다):

  ```python
  >>> ser.resample("W").ffill(limit=1)
  2023-01-01    1.0
  2023-01-08    1.0
  2023-01-15    2.0
  2023-01-22    2.0
  2023-01-29    NaN
  2023-02-05    3.0
  2023-02-12    NaN
  2023-02-19    4.0
  Freq: W-SUN, dtype: float64
  ```
