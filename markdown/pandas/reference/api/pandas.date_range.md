<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.date_range.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.date_range

**pandas.date_range(*start=None*, *end=None*, *periods=None*, *freq=None*, *tz=None*, *normalize=False*, *name=None*, *inclusive='both'*, *, *unit=None*, *ambiguous='raise'*, *nonexistent='raise'*, *kwargs*)**
  고정 빈도의 DatetimeIndex를 반환합니다.

  간격이 같은 시점들의 범위를 반환합니다(인접한 두 점의 차이는 주어진 빈도로 지정됩니다). 이 점들은 [start, end] 범위에 들어가며, 첫 번째 점과 마지막 점은 각각 그 범위에서 `freq`의 경계에 놓이거나(빈도 문자열로 지정한 경우) `freq`에 유효한([`pandas.tseries.offsets.DateOffset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.DateOffset.html#pandas.tseries.offsets.DateOffset "(pandasref에서)")으로 지정한 경우) 첫 번째 시점과 마지막 시점입니다. `freq`가 양수이면 점들은 start <[=] x <[=] end를 만족하고, `freq`가 음수이면 end <[=] x <[=] start를 만족합니다. (`start`, `end`, `freq` 중 정확히 하나를 지정하지 *않으면*, 범위의 시간 단계 수인 `periods`가 주어졌을 때 빠진 매개변수를 계산할 수 있습니다. 아래 참고 사항을 확인하세요.)

  **매개변수:**
    **start : str or datetime-like, optional**
      날짜 생성의 왼쪽 경계입니다.

    **end : str or datetime-like, optional**
      날짜 생성의 오른쪽 경계입니다.

    **periods : int, optional**
      생성할 기간의 개수입니다.

    **freq : str, Timedelta, datetime.timedelta, or DateOffset, default ‘D’**
      빈도 문자열에는 ‘5h’처럼 배수를 붙일 수 있습니다. 빈도 별칭의 목록은 [여기](../../user_guide/timeseries.md#timeseries-offset-aliases)를 참고하세요.

    **tz : str or tzinfo, optional**
      현지화된 DatetimeIndex를 반환하기 위한 시간대 이름입니다. 예: ‘Asia/Hong_Kong’. 시간대를 인식하는 datetime 유사 객체를 전달하지 않는 한, 기본적으로 결과 DatetimeIndex에는 시간대가 없습니다.

    **normalize : bool, default False**
      날짜 범위를 생성하기 전에 시작/종료 날짜를 자정으로 정규화합니다.

    **name : Hashable, default None**
      결과 DatetimeIndex의 이름입니다.

    **inclusive : {“both”, “neither”, “left”, “right”}, default “both”**
      경계를 포함하는 방식입니다. 각 경계를 닫힌 것으로 할지 열린 것으로 할지를 설정합니다.

    **unit : {‘s’, ‘ms’, ‘us’, ‘ns’, None}, default None**
      결과의 원하는 해상도를 지정합니다. 지정하지 않으면 ‘start’, ‘end’, ‘freq’에서 [`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp")와 같은 추론 방식으로 추론하며, 제공된 세 값의 해상도 중 가장 높은 것을 사용합니다.

      버전 2.0.0에 추가.

    **ambiguous : ‘infer’, bool-ndarray, ‘NaT’, default ‘raise’**
      DST 때문에 시계가 뒤로 이동하면 모호한 시각이 생길 수 있습니다. 예를 들어 중앙유럽 표준시(UTC+01)에서 DST 03:00에서 비DST 02:00로 바뀔 때, 현지 시각 02:30:00은 00:30:00 UTC와 01:30:00 UTC에 모두 나타납니다. 이런 상황에서 ambiguous 매개변수는 모호한 시각을 어떻게 처리할지 결정합니다.

      - ‘infer’는 순서를 바탕으로 가을 DST 전환 시각을 추론하려고 시도합니다. 타임스탬프가 단조 증가해야 합니다.
      - bool-ndarray에서 True는 DST 시각을, False는 비DST 시각을 뜻합니다(이 플래그는 모호한 시각에만 적용됩니다).
      - ‘NaT’는 모호한 시각이 있는 곳에 NaT를 반환합니다.
      - ‘raise’는 모호한 시각이 있으면 ValueError를 발생시킵니다.

    **nonexistent : ‘shift_forward’, ‘shift_backward’, ‘NaT’, timedelta, default ‘raise’**
      존재하지 않는 시각은 DST 때문에 시계가 앞으로 이동한 특정 시간대에서 존재하지 않는 시각입니다.

      - ‘shift_forward’는 존재하지 않는 시각을 가장 가까운 존재하는 시각으로 앞으로 이동합니다.
      - ‘shift_backward’는 존재하지 않는 시각을 가장 가까운 존재하는 시각으로 뒤로 이동합니다.
      - ‘NaT’는 존재하지 않는 시각이 있는 곳에 NaT를 반환합니다.
      - timedelta 객체는 존재하지 않는 시각을 그 timedelta만큼 이동합니다.
      - ‘raise’는 존재하지 않는 시각이 있으면 ValueError를 발생시킵니다.

    **kwargs**
      호환성을 위한 것입니다. 결과에는 영향이 없습니다.

  **반환값:**
    **DatetimeIndex**
      생성된 날짜의 DatetimeIndex 객체입니다.

  더 보기

  **[`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")**
    datetime을 담는 불변 컨테이너입니다.

  **[`timedelta_range`](https://pandas.pydata.org/docs/reference/api/pandas.timedelta_range.html#pandas.timedelta_range "(pandasref에서)")**
    고정 빈도의 TimedeltaIndex를 반환합니다.

  **[`period_range`](https://pandas.pydata.org/docs/reference/api/pandas.period_range.html#pandas.period_range "(pandasref에서)")**
    고정 빈도의 PeriodIndex를 반환합니다.

  **[`interval_range`](https://pandas.pydata.org/docs/reference/api/pandas.interval_range.html#pandas.interval_range "(pandasref에서)")**
    고정 빈도의 IntervalIndex를 반환합니다.

  비고

  네 매개변수 `start`, `end`, `periods`, `freq` 중 한 번에 최대 세 개까지 지정할 수 있습니다. 세 매개변수 `start`, `end`, `periods` 중에서는 적어도 두 개를 지정해야 합니다. `freq`를 생략하면 결과 `DatetimeIndex`는 `start`와 `end` 사이에 선형으로 균등하게 배치된 `periods`개의 요소를 갖습니다(양쪽 모두 닫힘).

  빈도 문자열을 더 알아보려면 [이 링크](../../user_guide/timeseries.md#timeseries-offset-aliases)를 참고하세요.

  예제

  **값 지정하기**

  다음 네 예제는 같은 DatetimeIndex를 생성하지만 start, end, periods의 조합이 다릅니다.

  기본 일별 빈도로 start와 end를 지정합니다.

  ```python
  >>> pd.date_range(start="1/1/2018", end="1/08/2018")
  DatetimeIndex(['2018-01-01', '2018-01-02', '2018-01-03', '2018-01-04',
                 '2018-01-05', '2018-01-06', '2018-01-07', '2018-01-08'],
                dtype='datetime64[us]', freq='D')
  ```

  기본 일별 빈도로 시간대를 인식하는 start와 end를 지정합니다.

  ```python
  >>> pd.date_range(
  ...     start=pd.to_datetime("1/1/2018").tz_localize("Europe/Berlin"),
  ...     end=pd.to_datetime("1/08/2018").tz_localize("Europe/Berlin"),
  ... )
  DatetimeIndex(['2018-01-01 00:00:00+01:00', '2018-01-02 00:00:00+01:00',
                 '2018-01-03 00:00:00+01:00', '2018-01-04 00:00:00+01:00',
                 '2018-01-05 00:00:00+01:00', '2018-01-06 00:00:00+01:00',
                 '2018-01-07 00:00:00+01:00', '2018-01-08 00:00:00+01:00'],
                dtype='datetime64[us, Europe/Berlin]', freq='D')
  ```

  start와 기간의 개수(일수)인 periods를 지정합니다.

  ```python
  >>> pd.date_range(start="1/1/2018", periods=8)
  DatetimeIndex(['2018-01-01', '2018-01-02', '2018-01-03', '2018-01-04',
                 '2018-01-05', '2018-01-06', '2018-01-07', '2018-01-08'],
                dtype='datetime64[us]', freq='D')
  ```

  end와 기간의 개수(일수)인 periods를 지정합니다.

  ```python
  >>> pd.date_range(end="1/1/2018", periods=8)
  DatetimeIndex(['2017-12-25', '2017-12-26', '2017-12-27', '2017-12-28',
                 '2017-12-29', '2017-12-30', '2017-12-31', '2018-01-01'],
                dtype='datetime64[us]', freq='D')
  ```

  start, end, periods를 지정합니다. 빈도는 자동으로 생성됩니다(선형 균등 간격).

  ```python
  >>> pd.date_range(start="2018-04-24", end="2018-04-27", periods=3)
  DatetimeIndex(['2018-04-24 00:00:00', '2018-04-25 12:00:00',
                 '2018-04-27 00:00:00'],
                dtype='datetime64[us]', freq=None)
  ```

  **기타 매개변수**

  freq(빈도)를 `'ME'`(월말 빈도)로 바꾸었습니다.

  ```python
  >>> pd.date_range(start="1/1/2018", periods=5, freq="ME")
  DatetimeIndex(['2018-01-31', '2018-02-28', '2018-03-31', '2018-04-30',
                 '2018-05-31'],
                dtype='datetime64[us]', freq='ME')
  ```

  배수를 사용할 수 있습니다.

  ```python
  >>> pd.date_range(start="1/1/2018", periods=5, freq="3ME")
  DatetimeIndex(['2018-01-31', '2018-04-30', '2018-07-31', '2018-10-31',
                 '2019-01-31'],
                dtype='datetime64[us]', freq='3ME')
  ```

  freq를 Offset 객체로 지정할 수도 있습니다.

  ```python
  >>> pd.date_range(start="1/1/2018", periods=5, freq=pd.offsets.MonthEnd(3))
  DatetimeIndex(['2018-01-31', '2018-04-30', '2018-07-31', '2018-10-31',
                 '2019-01-31'],
                dtype='datetime64[us]', freq='3ME')
  ```

  기간의 시작이나 끝에 고정되지 않은 달력 단위 간격에는 `pandas.DateOffset`을 사용하세요.

  ```python
  >>> pd.date_range(end="2017-03-12", periods=3, freq=pd.DateOffset(years=1))
  DatetimeIndex(['2015-03-12', '2016-03-12', '2017-03-12'],
                dtype='datetime64[us]', freq='<DateOffset: years=1>')
  ```

  시간대를 설정하려면 tz를 지정합니다.

  ```python
  >>> pd.date_range(start="1/1/2018", periods=5, tz="Asia/Tokyo")
  DatetimeIndex(['2018-01-01 00:00:00+09:00', '2018-01-02 00:00:00+09:00',
                 '2018-01-03 00:00:00+09:00', '2018-01-04 00:00:00+09:00',
                 '2018-01-05 00:00:00+09:00'],
                dtype='datetime64[us, Asia/Tokyo]', freq='D')
  ```

  inclusive는 경계에 있는 start와 end를 포함할지 제어합니다. 기본값 “both”는 양 끝의 경계점을 모두 포함합니다.

  ```python
  >>> pd.date_range(start="2017-01-01", end="2017-01-04", inclusive="both")
  DatetimeIndex(['2017-01-01', '2017-01-02', '2017-01-03', '2017-01-04'],
                dtype='datetime64[us]', freq='D')
  ```

  end가 경계에 놓일 때 제외하려면 `inclusive='left'`를 사용하세요.

  ```python
  >>> pd.date_range(start="2017-01-01", end="2017-01-04", inclusive="left")
  DatetimeIndex(['2017-01-01', '2017-01-02', '2017-01-03'],
                dtype='datetime64[us]', freq='D')
  ```

  start가 경계에 놓일 때 제외하려면 `inclusive='right'`를 사용하세요. 마찬가지로 `inclusive='neither'`는 start와 end를 모두 제외합니다.

  ```python
  >>> pd.date_range(start="2017-01-01", end="2017-01-04", inclusive="right")
  DatetimeIndex(['2017-01-02', '2017-01-03', '2017-01-04'],
                dtype='datetime64[us]', freq='D')
  ```

  **단위 지정하기**

  ```python
  >>> pd.date_range(start="2017-01-01", periods=10, freq="100YS", unit="s")
  DatetimeIndex(['2017-01-01', '2117-01-01', '2217-01-01', '2317-01-01',
                 '2417-01-01', '2517-01-01', '2617-01-01', '2717-01-01',
                 '2817-01-01', '2917-01-01'],
                dtype='datetime64[s]', freq='100YS-JAN')
  ```
