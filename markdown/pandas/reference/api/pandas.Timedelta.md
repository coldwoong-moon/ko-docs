<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Timedelta

**class pandas.Timedelta(*value=<object object>*, *unit=None*, *kwargs*)**
  두 날짜 또는 시간의 차이인 지속 시간을 나타냅니다.

  Timedelta는 Python의 `datetime.timedelta`에 해당하는 pandas 객체이며, 대부분의 경우 서로 바꾸어 쓸 수 있습니다.

  **매개변수:**
    **value : Timedelta, timedelta, np.timedelta64, str, int or float**
      입력값입니다.

    **unit : str, default ‘ns’**
      입력이 정수이면 입력의 단위를 나타냅니다. 입력이 부동소수점이면 정수부의 단위를 나타냅니다. 1나노초보다 작은 소수부는 무시됩니다.

      가능한 값은 다음과 같습니다.

      - ‘W’, or ‘D’
      - ‘days’, or ‘day’
      - ‘hours’, ‘hour’, ‘hr’, or ‘h’
      - ‘minutes’, ‘minute’, ‘min’, or ‘m’
      - ‘seconds’, ‘second’, ‘sec’, or ‘s’
      - ‘milliseconds’, ‘millisecond’, ‘millis’, ‘milli’, or ‘ms’
      - ‘microseconds’, ‘microsecond’, ‘micros’, ‘micro’, or ‘us’
      - ‘nanoseconds’, ‘nanosecond’, ‘nanos’, ‘nano’ 또는 ‘ns’.

      버전 3.0.0부터 폐지됨: 단위를 나타내는 데 w, d, MIN, MS, US, NS 값을 허용하는 것은 사용 중단되었으며, 대신 W, D, min, ms, us, ns 값을 사용합니다.

    **kwargs**
      사용할 수 있는 kwargs: {days, seconds, microseconds, milliseconds, minutes, nanoseconds, hours, weeks}. datetime.timedelta와 호환되는 생성용 값입니다. Numpy 정수와 부동소수점은 Python 정수와 부동소수점으로 변환됩니다.

  더 보기

  **[`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp")**
    시간상의 단일 타임스탬프를 나타냅니다.

  **[`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html)**
    timedelta64 데이터의 불변 Index입니다.

  **`DateOffset`**
    날짜 범위에 사용되는 표준 종류의 날짜 증분입니다.

  **[`to_timedelta`](pandas.to_timedelta.md#pandas.to_timedelta "pandas.to_timedelta")**
    인수를 timedelta로 변환합니다.

  **[`datetime.timedelta`](../../../python/library/datetime.md#datetime.timedelta "(in Python v3.15)")**
    datetime 모듈에서 기간을 나타냅니다.

  **[`numpy.timedelta64`](https://numpy.org/doc/stable/reference/arrays.scalars.html#numpy.timedelta64 "(numpyref에서)")**
    NumPy와 호환되는 기간을 나타냅니다.

  비고

  생성자는 value와 unit의 값을 모두 받거나 위와 같은 kwargs를 받을 수 있습니다. 초기화할 때는 둘 중 하나를 반드시 사용해야 합니다.

  `.value` 어트리뷰트는 항상 ns 단위입니다.

  정밀도가 나노초보다 높으면 기간의 정밀도는 나노초로 잘립니다.

  예제

  여기서는 value와 unit을 모두 사용해 Timedelta 객체를 초기화합니다.

  ```python
  >>> td = pd.Timedelta(1, "D")
  >>> td
  Timedelta('1 days 00:00:00')
  ```

  여기서는 kwargs로 Timedelta 객체를 초기화합니다.

  ```python
  >>> td2 = pd.Timedelta(days=1)
  >>> td2
  Timedelta('1 days 00:00:00')
  ```

  어느 방법으로든 같은 결과를 얻는 것을 볼 수 있습니다.
