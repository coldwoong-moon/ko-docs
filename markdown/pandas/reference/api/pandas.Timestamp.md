<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Timestamp

**class pandas.Timestamp(*ts_input=<object object>*, *year=None*, *month=None*, *day=None*, *hour=None*, *minute=None*, *second=None*, *microsecond=None*, *tzinfo=None*, *, *nanosecond=None*, *tz=<object object>*, *unit=None*, *fold=None*)**
  python datetime.datetime 객체를 대체하는 pandas 객체입니다.

  Timestamp는 Python의 Datetime에 해당하는 pandas 객체이며, 대부분의 경우 서로 바꾸어 쓸 수 있습니다. DatetimeIndex를 비롯한 pandas의 시계열 지향 자료 구조를 이루는 항목에 사용되는 타입입니다.

  **매개변수:**
    **ts_input : datetime-like, str, int, float**
      Timestamp로 변환할 값입니다.

    **year : int**
      연도 값입니다.

    **month : int**
      월 값입니다.

    **day : int**
      일 값입니다.

    **hour : int, optional, default 0**
      시 값입니다.

    **minute : int, optional, default 0**
      분 값입니다.

    **second : int, optional, default 0**
      초 값입니다.

    **microsecond : int or datetime.tzinfo, optional, default 0**
      마이크로초 값입니다. `datetime.datetime`과 비슷한 위치 인수 형식에서는 대신 `datetime.datetime`의 `tzinfo`입니다. 참고 사항을 확인하세요.

    **tzinfo : datetime.tzinfo, optional, default None**
      시간대 정보입니다.

    **nanosecond : int, optional, default 0**
      나노초 값입니다.

    **tz : str, zoneinfo.ZoneInfo, pytz.timezone, dateutil.tz.tzfile or None**
      Timestamp가 가질 시각의 시간대입니다.

    **unit : str**
      ts_input이 int 또는 float 타입일 때 변환에 사용하는 단위입니다. 유효한 값은 ‘W’, ‘D’, ‘h’, ‘m’, ‘s’, ‘ms’, ‘us’, ‘ns’입니다. 예를 들어 ‘s’는 초를, ‘ms’는 밀리초를 뜻합니다.

      부동소수점 입력의 경우 결과는 나노초로 저장되며, unit 어트리뷰트는 `'ns'`로 설정됩니다.

    **fold : {0, 1}, default None, 키워드 전용**
      일광 절약 시간 때문에 서머 타임에서 겨울 시간으로 바뀔 때 같은 벽시계 시각이 두 번 나타날 수 있습니다. fold는 datetime 유사 객체가 벽시계가 모호한 시각에 도달하는 첫 번째(0)에 해당하는지 두 번째(1)에 해당하는지를 나타냅니다.

  더 보기

  **[`Timedelta`](pandas.Timedelta.md#pandas.Timedelta "pandas.Timedelta")**
    두 날짜 또는 시간의 차이인 지속 시간을 나타냅니다.

  **[`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")**
    Python datetime.datetime 객체입니다.

  비고

  생성자를 호출하는 방식은 기본적으로 세 가지입니다. 기본 형식에서 유일한 위치 매개변수는 변환할 값인 `ts_input`이며, `nanosecond`, `tz`, `unit`, `fold`는 키워드 전용입니다.

  나머지 두 형식은 `datetime.datetime`의 매개변수를 본뜬 것입니다. 위치 또는 키워드로 전달할 수 있지만, 둘을 섞어 쓸 수는 없습니다.

  `datetime.datetime`과 비슷한 위치 인수 형식에서는 각 매개변수가 *다음* `datetime.datetime` 필드를 대신합니다. 따라서 여덟 번째 인수는 위치로 전달하든 `microsecond=`로 전달하든 `datetime.datetime`의 `tzinfo`입니다. 현지화하는 `tz` 및 `tzinfo` 키워드와 달리, `datetime.datetime`이 하는 것처럼 결과에 그대로 붙습니다.

  변환할 값을 구성 요소별 인수와 섞어 쓰면 `ValueError`가 발생하지만, 감지할 수 없는 두 가지 경우는 예외입니다. 첫 번째 인수가 `int`이면 `year`와 구별할 수 없으므로 `Timestamp(2020, year=1, month=1)`은 `Timestamp(2020, 1, 1)`로 읽힙니다. 또한 비어 있는 다음 위치 자리를 채우는 키워드는 위치로 전달한 것과 구별할 수 없으므로 `Timestamp(2020, 12, 31, day=5)`는 `Timestamp(2020, 12, 31, 5)`로 읽힙니다. null 유사 입력은 이 검사에서 완전히 제외됩니다. `Timestamp(NaT, hour=5)` 같은 호출은 `NaT`를 돌려줍니다.

  `nanosecond`는 이 검사의 대상이 아닙니다. `datetime`/`Timestamp` 값과 함께 쓰면 반영되고, 문자열과 함께 쓰면 거부되며, `date`, `numpy.datetime64`, `int`, `float`와 함께 쓰면 조용히 무시됩니다.

  예제

  기본 호출 방식을 사용하는 경우:

  datetime 유사 문자열을 변환합니다.

  ```python
  >>> pd.Timestamp('2017-01-01T12')
  Timestamp('2017-01-01 12:00:00')
  ```

  초 단위의 Unix 에포크를 나타내는 float를 변환합니다.

  ```python
  >>> pd.Timestamp(1513393355.5, unit='s')
  Timestamp('2017-12-16 03:02:35.500000')
  ```

  주 단위의 Unix 에포크를 나타내는 int를 변환합니다.

  ```python
  >>> pd.Timestamp(1535, unit='W')
  Timestamp('1999-06-03 00:00:00')
  ```

  초 단위의 Unix 에포크를 나타내는 int를 특정 시간대로 변환합니다.

  ```python
  >>> pd.Timestamp(1513393355, unit='s', tz='US/Pacific')
  Timestamp('2017-12-15 19:02:35-0800', tz='US/Pacific')
  ```

  `datetime.datetime`의 API를 본뜬 나머지 두 형식을 사용하는 경우:

  ```python
  >>> pd.Timestamp(2017, 1, 1, 12)
  Timestamp('2017-01-01 12:00:00')
  ```

  ```python
  >>> pd.Timestamp(year=2017, month=1, day=1, hour=12)
  Timestamp('2017-01-01 12:00:00')
  ```
