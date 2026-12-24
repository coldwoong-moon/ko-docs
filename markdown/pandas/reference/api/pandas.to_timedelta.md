<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.to_timedelta.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.to_timedelta

**pandas.to_timedelta(*arg*, *unit=None*, *errors='raise'*)**
  인수를 timedelta로 변환합니다.

  Timedelta는 시간의 절대적인 차이이며, 차이의 단위(예: 일, 시, 분, 초)로 표현됩니다. 이 메서드는 인수를 인식 가능한 timedelta 형식 / 값에서 Timedelta 타입으로 변환합니다.

  **매개변수:**
    **arg : str, timedelta, list-like or Series**
      timedelta로 변환할 데이터입니다.

      버전 2.0에서 변경: 단위가 ‘M’, ‘Y’, ‘y’인 문자열은 모호하지 않은 timedelta 값을 나타내지 못하므로 예외가 발생합니다.

    **unit : str, 선택 사항**
      숫자 arg에 대한 arg의 단위를 나타냅니다. 기본값은 `"ns"`입니다.

      가능한 값은 다음과 같습니다.

      - ‘W’
      - ‘D’ / ‘days’ / ‘day’
      - ‘hours’ / ‘hour’ / ‘hr’ / ‘h’
      - ‘m’ / ‘minute’ / ‘min’ / ‘minutes’
      - ‘s’ / ‘seconds’ / ‘sec’ / ‘second’
      - ‘ms’ / ‘milliseconds’ / ‘millisecond’ / ‘milli’ / ‘millis’
      - ‘us’ / ‘microseconds’ / ‘microsecond’ / ‘micro’ / ‘micros’
      - ‘ns’ / ‘nanoseconds’ / ‘nano’ / ‘nanos’ / ‘nanosecond’

      arg에 문자열이 있고 `errors="raise"`이면 지정하지 않아야 합니다.

    **errors : {‘raise’, ‘coerce’}, default ‘raise’**
      - ‘raise’이면 유효하지 않은 구문 분석에서 예외가 발생합니다.
      - ‘coerce’이면 유효하지 않은 구문 분석 결과는 NaT로 설정됩니다.

  **반환값:**
    **timedelta**
      구문 분석에 성공한 경우의 결과입니다. 반환 타입은 입력에 따라 달라집니다.

      - list-like: TimedeltaIndex of timedelta64 dtype
      - Series: Series of timedelta64 dtype
      - scalar: Timedelta

  더 보기

  **[`DataFrame.astype`](pandas.DataFrame.astype.md#pandas.DataFrame.astype "pandas.DataFrame.astype")**
    인수를 지정한 dtype으로 변환합니다.

  **[`to_datetime`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")**
    인수를 datetime으로 변환합니다.

  **`convert_dtypes`**
    dtype을 변환합니다.

  비고

  정밀도가 나노초보다 높으면, 문자열 입력의 경우 기간의 정밀도가 나노초로 잘립니다.

  예제

  단일 문자열을 Timedelta로 구문 분석하기:

  ```python
  >>> pd.to_timedelta("1 days 06:05:01.00003")
  Timedelta('1 days 06:05:01.000030')
  >>> pd.to_timedelta("15.5us")
  Timedelta('0 days 00:00:00.000015500')
  ```

  문자열의 리스트나 배열을 구문 분석하기:

  ```python
  >>> pd.to_timedelta(["1 days 06:05:01.00003", "15.5us", "nan"])
  TimedeltaIndex(['1 days 06:05:01.000030000', '0 days 00:00:00.000015500', NaT],
                 dtype='timedelta64[ns]', freq=None)
  ```

  unit 키워드 인수를 지정하여 숫자 변환하기:

  ```python
  >>> pd.to_timedelta(np.arange(5), unit="s")
  TimedeltaIndex(['0 days 00:00:00', '0 days 00:00:01', '0 days 00:00:02',
                  '0 days 00:00:03', '0 days 00:00:04'],
                 dtype='timedelta64[us]', freq=None)
  >>> pd.to_timedelta(np.arange(5), unit="D")
  TimedeltaIndex(['0 days', '1 days', '2 days', '3 days', '4 days'],
                 dtype='timedelta64[us]', freq=None)
  ```
