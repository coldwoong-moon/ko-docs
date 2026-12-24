<!-- 원문: https://pandas.pydata.org/docs/user_guide/timeseries.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 시계열 / 날짜 기능

pandas에는 모든 분야의 시계열 데이터를 다루기 위한 폭넓은 기능이 있습니다. pandas는 NumPy `datetime64`와 `timedelta64` dtype을 사용해 `scikits.timeseries` 같은 다른 Python 라이브러리의 많은 기능을 통합했을 뿐 아니라, 시계열 데이터를 조작하는 엄청난 양의 새로운 기능을 만들어 냈습니다.

예를 들어 pandas는 다음을 지원합니다.

다양한 출처와 형식의 시계열 정보 파싱

```ipython
In [1]: import datetime

In [2]: dti = pd.to_datetime(
   ...:     ["1/1/2018", np.datetime64("2018-01-01"), datetime.datetime(2018, 1, 1)]
   ...: )
   ...: 

In [3]: dti
Out[3]: 
DatetimeIndex(['2018-01-01', '2018-01-01', '2018-01-01'],
              dtype='datetime64[us]', freq=None)
```

고정 빈도의 날짜와 시간 범위 시퀀스 생성

```ipython
In [4]: dti = pd.date_range("2018-01-01", periods=3, freq="h")

In [5]: dti
Out[5]: 
DatetimeIndex(['2018-01-01 00:00:00', '2018-01-01 01:00:00',
               '2018-01-01 02:00:00'],
              dtype='datetime64[us]', freq='h')
```

시간대 정보가 있는 날짜 시간의 조작과 변환

```ipython
In [6]: dti = dti.tz_localize("UTC")

In [7]: dti
Out[7]: 
DatetimeIndex(['2018-01-01 00:00:00+00:00', '2018-01-01 01:00:00+00:00',
               '2018-01-01 02:00:00+00:00'],
              dtype='datetime64[us, UTC]', freq='h')

In [8]: dti.tz_convert("US/Pacific")
Out[8]: 
DatetimeIndex(['2017-12-31 16:00:00-08:00', '2017-12-31 17:00:00-08:00',
               '2017-12-31 18:00:00-08:00'],
              dtype='datetime64[us, US/Pacific]', freq='h')
```

시계열을 특정 빈도로 리샘플링하거나 변환

```ipython
In [9]: idx = pd.date_range("2018-01-01", periods=5, freq="h")

In [10]: ts = pd.Series(range(len(idx)), index=idx)

In [11]: ts
Out[11]: 
2018-01-01 00:00:00    0
2018-01-01 01:00:00    1
2018-01-01 02:00:00    2
2018-01-01 03:00:00    3
2018-01-01 04:00:00    4
Freq: h, dtype: int64

In [12]: ts.resample("2h").mean()
Out[12]: 
2018-01-01 00:00:00    0.5
2018-01-01 02:00:00    2.5
2018-01-01 04:00:00    4.0
Freq: 2h, dtype: float64
```

절대적 또는 상대적 시간 증분을 사용한 날짜 및 시간 산술

```ipython
In [13]: friday = pd.Timestamp("2018-01-05")

In [14]: friday.day_name()
Out[14]: 'Friday'

# Add 1 day
In [15]: saturday = friday + pd.Timedelta("1 day")

In [16]: saturday.day_name()
Out[16]: 'Saturday'

# Add 1 business day (Friday --> Monday)
In [17]: monday = friday + pd.offsets.BDay()

In [18]: monday.day_name()
Out[18]: 'Monday'
```

pandas는 위의 작업과 그 이상을 수행하기 위한 비교적 간결하고 독립적인 도구 모음을 제공합니다.

## 개요

pandas는 시간과 관련된 4가지 일반 개념을 다룹니다.

1. 날짜 시간: 시간대를 지원하는 특정 날짜와 시간. 표준 라이브러리의 `datetime.datetime`과 비슷합니다.
2. 시간 차이: 절대적인 시간 길이. 표준 라이브러리의 `datetime.timedelta`와 비슷합니다.
3. 시간 범위: 한 시점과 그에 연관된 빈도로 정의되는 시간의 범위.
4. 날짜 오프셋: 달력 산술을 따르는 상대적인 시간 길이. `dateutil` 패키지의 `dateutil.relativedelta.relativedelta`와 비슷합니다.

| 개념 | 스칼라 클래스 | 배열 클래스 | pandas 데이터 타입 | 주된 생성 방법 |
| --- | --- | --- | --- | --- |
| 날짜 시간 | `Timestamp` | `DatetimeIndex` | `datetime64[us]` 또는 `datetime64[us, tz]` | `to_datetime` 또는 `date_range` |
| 시간 차이(timedelta) | `Timedelta` | `TimedeltaIndex` | `timedelta64[us]` | `to_timedelta` 또는 `timedelta_range` |
| 시간 범위 | `Period` | `PeriodIndex` | `period[freq]` | `Period` 또는 `period_range` |
| 날짜 오프셋 | `DateOffset` | `None` | `None` | `DateOffset` |

날짜 시간과 시간 차이의 기본 해상도는 마이크로초(“us”)이지만, 초(“s”), 밀리초(“ms”), 나노초(“ns”)도 지원됩니다. 해상도는 [`as_unit()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.as_unit.html#pandas.Series.dt.as_unit "(pandasref에서)")으로 바꿀 수 있습니다. 산술 연산은 피연산자의 해상도를 유지합니다. [Timedelta 산술](timedeltas.md#timedeltas-unit-preserving-arithmetic)을 참고하세요.

시계열 데이터의 경우 시간 요소를 기준으로 조작할 수 있도록 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 인덱스에 시간 성분을 나타내는 것이 관례입니다.

```ipython
In [19]: pd.Series(range(3), index=pd.date_range("2000", freq="D", periods=3))
Out[19]: 
2000-01-01    0
2000-01-02    1
2000-01-03    2
Freq: D, dtype: int64
```

그러나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 시간 성분을 데이터 자체로도 직접 지원할 수 있습니다.

```ipython
In [20]: pd.Series(pd.date_range("2000", freq="D", periods=3))
Out[20]: 
0   2000-01-01
1   2000-01-02
2   2000-01-03
dtype: datetime64[us]
```

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 생성자에 전달된 `datetime`, `timedelta`, `Period` 데이터에 대해 확장된 데이터 타입 지원과 기능을 제공합니다. 그러나 `DateOffset` 데이터는 `object` 데이터로 저장됩니다.

```ipython
In [21]: pd.Series(pd.period_range("1/1/2011", freq="M", periods=3))
Out[21]: 
0    2011-01
1    2011-02
2    2011-03
dtype: period[M]

In [22]: pd.Series([pd.DateOffset(1), pd.DateOffset(2)])
Out[22]: 
0         <DateOffset>
1    <2 * DateOffsets>
dtype: object

In [23]: pd.Series(pd.date_range("1/1/2011", freq="ME", periods=3))
Out[23]: 
0   2011-01-31
1   2011-02-28
2   2011-03-31
dtype: datetime64[us]
```

마지막으로 pandas는 널 날짜 시간, 시간 차이, 시간 범위를 `NaT`로 나타냅니다. 이는 결측이거나 널인 날짜 유사 값을 나타내는 데 유용하며, 부동소수점 데이터의 `np.nan`과 비슷하게 동작합니다.

```ipython
In [24]: pd.Timestamp(pd.NaT)
Out[24]: NaT

In [25]: pd.Timedelta(pd.NaT)
Out[25]: NaT

In [26]: pd.Period(pd.NaT)
Out[26]: NaT

# Equality acts as np.nan would
In [27]: pd.NaT == pd.NaT
Out[27]: False
```

## 타임스탬프와 시간 범위의 비교

타임스탬프가 있는 데이터는 값을 시점과 연관시키는 가장 기본적인 유형의 시계열 데이터입니다. pandas 객체에서 이는 시점을 사용한다는 뜻입니다.

```ipython
In [28]: import datetime

In [29]: pd.Timestamp(datetime.datetime(2012, 5, 1))
Out[29]: Timestamp('2012-05-01 00:00:00')

In [30]: pd.Timestamp("2012-05-01")
Out[30]: Timestamp('2012-05-01 00:00:00')

In [31]: pd.Timestamp(2012, 5, 1)
Out[31]: Timestamp('2012-05-01 00:00:00')
```

그러나 많은 경우 변화 변수 같은 것은 시간 범위와 연관시키는 것이 더 자연스럽습니다. `Period`가 나타내는 범위는 명시적으로 지정하거나 datetime 문자열 형식에서 추론할 수 있습니다.

예를 들면 다음과 같습니다.

```ipython
In [32]: pd.Period("2011-01")
Out[32]: Period('2011-01', 'M')

In [33]: pd.Period("2012-05", freq="D")
Out[33]: Period('2012-05-01', 'D')
```

[`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")와 [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)")는 인덱스 역할을 할 수 있습니다. `Timestamp`와 `Period`의 리스트는 각각 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")와 [`PeriodIndex`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.html#pandas.PeriodIndex "(pandasref에서)")로 자동으로 강제 변환됩니다.

```ipython
In [34]: dates = [
   ....:     pd.Timestamp("2012-05-01"),
   ....:     pd.Timestamp("2012-05-02"),
   ....:     pd.Timestamp("2012-05-03"),
   ....: ]
   ....: 

In [35]: ts = pd.Series(np.random.randn(3), dates)

In [36]: type(ts.index)
Out[36]: pandas.DatetimeIndex

In [37]: ts.index
Out[37]: 
DatetimeIndex(['2012-05-01', '2012-05-02', '2012-05-03'],
              dtype='datetime64[us]', freq=None)

In [38]: ts
Out[38]: 
2012-05-01    0.469112
2012-05-02   -0.282863
2012-05-03   -1.509059
dtype: float64

In [39]: periods = [pd.Period("2012-01"), pd.Period("2012-02"), pd.Period("2012-03")]

In [40]: ts = pd.Series(np.random.randn(3), periods)

In [41]: type(ts.index)
Out[41]: pandas.PeriodIndex

In [42]: ts.index
Out[42]: PeriodIndex(['2012-01', '2012-02', '2012-03'], dtype='period[M]')

In [43]: ts
Out[43]: 
2012-01   -1.135632
2012-02    1.212112
2012-03   -0.173215
Freq: M, dtype: float64
```

pandas에서는 두 표현을 모두 다루고 서로 변환할 수 있습니다. 내부적으로 pandas는 타임스탬프를 `Timestamp` 인스턴스로, 타임스탬프의 시퀀스를 `DatetimeIndex` 인스턴스로 나타냅니다. 규칙적인 시간 범위의 경우 pandas는 스칼라 값에 `Period` 객체를, 범위의 시퀀스에 `PeriodIndex`를 사용합니다.

## 타임스탬프로 변환하기

문자열, epoch, 또는 이들이 섞인 것 같은 날짜 유사 객체의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 리스트 유사 객체를 변환하려면 `to_datetime` 함수를 사용할 수 있습니다. `Series`를 전달하면 (인덱스가 같은) `Series`를 반환하고, 리스트 유사 객체는 `DatetimeIndex`로 변환됩니다.

```ipython
In [44]: pd.to_datetime(pd.Series(["Jul 31, 2009", "Jan 10, 2010", None]))
Out[44]: 
0   2009-07-31
1   2010-01-10
2          NaT
dtype: datetime64[us]

In [45]: pd.to_datetime(["2005/11/23", "2010/12/31"])
Out[45]: DatetimeIndex(['2005-11-23', '2010-12-31'], dtype='datetime64[us]', freq=None)
```

일이 먼저 오는 날짜(즉 유럽 방식)를 사용한다면 `dayfirst` 플래그를 전달할 수 있습니다.

```ipython
In [46]: pd.to_datetime(["04-01-2012 10:00"], dayfirst=True)
Out[46]: DatetimeIndex(['2012-01-04 10:00:00'], dtype='datetime64[us]', freq=None)

In [47]: pd.to_datetime(["04-14-2012 10:00"], dayfirst=True)
Out[47]: DatetimeIndex(['2012-04-14 10:00:00'], dtype='datetime64[us]', freq=None)
```

경고

위 예제에서 `dayfirst`가 엄격하지 않다는 것을 알 수 있습니다. 일이 먼저 오는 것으로 날짜를 파싱할 수 없으면 `dayfirst`가 `False`인 것처럼 파싱하며 경고도 발생합니다.

`to_datetime`에 단일 문자열을 전달하면 단일 `Timestamp`를 반환합니다. `Timestamp`도 문자열 입력을 받을 수 있지만 `dayfirst`나 `format` 같은 문자열 파싱 옵션은 받지 않으므로, 이러한 옵션이 필요하면 `to_datetime`을 사용하세요.

```ipython
In [48]: pd.to_datetime("2010/11/12")
Out[48]: Timestamp('2010-11-12 00:00:00')

In [49]: pd.Timestamp("2010/11/12")
Out[49]: Timestamp('2010-11-12 00:00:00')
```

`DatetimeIndex` 생성자를 직접 사용할 수도 있습니다.

```ipython
In [50]: pd.DatetimeIndex(["2018-01-01", "2018-01-03", "2018-01-05"])
Out[50]: 
DatetimeIndex(['2018-01-01', '2018-01-03', '2018-01-05'],
              dtype='datetime64[us]', freq=None)
```

만들 때 추론된 빈도를 인덱스의 빈도로 설정하려면 문자열 ‘infer’를 전달할 수 있습니다.

```ipython
In [51]: pd.DatetimeIndex(["2018-01-01", "2018-01-03", "2018-01-05"], freq="infer")
Out[51]: 
DatetimeIndex(['2018-01-01', '2018-01-03', '2018-01-05'],
              dtype='datetime64[us]', freq='2D')
```

대부분의 경우 ([`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)"), [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)"), [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") 중 어느 것으로든) 문자열을 datetime으로 파싱하면 단위가 마이크로초(“us”)인 객체가 만들어집니다. 이 규칙의 예외는 문자열이 나노초 정밀도인 경우이며, 이때 결과의 단위는 “ns”입니다.

```ipython
In [52]: pd.to_datetime(["2016-01-01 02:03:04"]).unit
Out[52]: 'us'

In [53]: pd.to_datetime(["2016-01-01 02:03:04.123"]).unit
Out[53]: 'us'

In [54]: pd.to_datetime(["2016-01-01 02:03:04.123456"]).unit
Out[54]: 'us'

In [55]: pd.to_datetime(["2016-01-01 02:03:04.123456789"]).unit
Out[55]: 'ns'
```

버전 3.0.0에서 변경: 이전에는 [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")과 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")가 항상 문자열을 “ns” 단위로 파싱했습니다. pandas 2.x에서 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")는 입력 문자열의 구체성에 따라 “s”, “ms”, “us”, “ns” 중 어느 것이든 될 수 있었습니다.

### format 인수 제공하기

필수인 datetime 문자열 외에 `format` 인수를 전달해 특정한 방식으로 파싱되도록 할 수 있습니다. 이렇게 하면 변환 속도가 상당히 빨라질 수도 있습니다.

```ipython
In [56]: pd.to_datetime("2010/11/12", format="%Y/%m/%d")
Out[56]: Timestamp('2010-11-12 00:00:00')

In [57]: pd.to_datetime("12-11-2010 00:00", format="%d-%m-%Y %H:%M")
Out[57]: Timestamp('2010-11-12 00:00:00')
```

`format` 옵션을 지정할 때 사용할 수 있는 선택지에 관한 자세한 내용은 Python [datetime documentation](https://docs.python.org/3/library/datetime.html#strftime-and-strptime-behavior)을 참고하세요.

### 여러 DataFrame 열에서 datetime 조립하기

정수나 문자열 열로 이루어진 `DataFrame`을 전달해 `Timestamps`의 `Series`로 조립할 수도 있습니다.

```ipython
In [58]: df = pd.DataFrame(
   ....:     {"year": [2015, 2016], "month": [2, 3], "day": [4, 5], "hour": [2, 3]}
   ....: )
   ....: 

In [59]: pd.to_datetime(df)
Out[59]: 
0   2015-02-04 02:00:00
1   2016-03-05 03:00:00
dtype: datetime64[us]
```

조립에 필요한 열만 전달할 수 있습니다.

```ipython
In [60]: pd.to_datetime(df[["year", "month", "day"]])
Out[60]: 
0   2015-02-04
1   2016-03-05
dtype: datetime64[us]
```

`pd.to_datetime`은 열 이름에서 다음을 포함한 표준적인 datetime 구성 요소 명칭을 찾습니다.

- 필수: `year`, `month`, `day`
- 선택: `hour`, `minute`, `second`, `millisecond`, `microsecond`, `nanosecond`

### 유효하지 않은 데이터

기본 동작인 `errors='raise'`는 파싱할 수 없을 때 예외를 발생시킵니다.

```ipython
In [61]: pd.to_datetime(['2009/07/31', 'asd'], errors='raise')
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[61], line 1
----> 1 pd.to_datetime(['2009/07/31', 'asd'], errors='raise')

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/tools/datetimes.py:1271, in to_datetime(arg, errors, dayfirst, yearfirst, utc, format, exact, unit, origin, cache)
   1269         result = _convert_and_box_cache(argc, cache_array)
   1270     else:
-> 1271         result = convert_listlike(argc, format)
   1272 else:
   1273     result = convert_listlike(np.array([arg]), format)[0]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/tools/datetimes.py:484, in _convert_listlike_datetimes(arg, format, name, utc, unit, errors, dayfirst, yearfirst, exact)
    482 # `format` could be inferred, or user didn't ask for mixed-format parsing.
    483 if format is not None and format != "mixed":
--> 484     return _array_strptime_with_fallback(arg, name, utc, format, exact, errors)
    486 result, tz_parsed = objects_to_datetime64(
    487     arg,
    488     dayfirst=dayfirst,
   (...)    491     errors=errors,
    492 )
    494 if tz_parsed is not None:
    495     # We can take a shortcut since the datetime64 numpy array
    496     # is in UTC

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/tools/datetimes.py:518, in _array_strptime_with_fallback(arg, name, utc, fmt, exact, errors)
    507 def _array_strptime_with_fallback(
    508     arg,
    509     name,
   (...)    513     errors: str,
    514 ) -> Index:
    515     """
    516     Call array_strptime, with fallback behavior depending on 'errors'.
    517     """
--> 518     result, tz_out = array_strptime(arg, fmt, exact=exact, errors=errors, utc=utc)
    519     if tz_out is not None:
    520         unit = np.datetime_data(result.dtype)[0]

File pandas/_libs/tslibs/strptime.pyx:644, in pandas._libs.tslibs.strptime.array_strptime()
--> 644 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/strptime.pyx:561, in pandas._libs.tslibs.strptime.array_strptime()
--> 561 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/strptime.pyx:701, in pandas._libs.tslibs.strptime._parse_with_format()
--> 701 'Could not get source, probably due dynamically evaluated source code.'
ValueError: time data "asd" doesn't match format "%Y/%m/%d". You might want to try:
    - passing `format` if your strings have a consistent format;
    - passing `format='ISO8601'` if your strings are all ISO8601 but not necessarily in exactly the same format;
    - passing `format='mixed'`, and the format will be inferred for each element individually. You might want to use `dayfirst` alongside this.
```

파싱할 수 없는 데이터를 `NaT`(시간이 아님)로 변환하려면 `errors='coerce'`를 전달하세요.

```ipython
In [62]: pd.to_datetime(["2009/07/31", "asd"], errors="coerce")
Out[62]: DatetimeIndex(['2009-07-31', 'NaT'], dtype='datetime64[us]', freq=None)
```

### epoch 타임스탬프

pandas는 정수나 부동소수점 epoch 시간을 `Timestamp`와 `DatetimeIndex`로 변환하는 것을 지원합니다. `unit`을 지정하지 않으면 기본 단위는 나노초입니다. 그러나 epoch은 다른 `unit`으로 저장되는 경우가 많으며, 이를 지정할 수 있습니다. 이들은 `origin` 매개변수로 지정한 시작점에서 계산됩니다.

```ipython
In [63]: pd.to_datetime(
   ....:     [1349720105, 1349806505, 1349892905, 1349979305, 1350065705], unit="s"
   ....: )
   ....: 
Out[63]: 
DatetimeIndex(['2012-10-08 18:15:05', '2012-10-09 18:15:05',
               '2012-10-10 18:15:05', '2012-10-11 18:15:05',
               '2012-10-12 18:15:05'],
              dtype='datetime64[us]', freq=None)

In [64]: pd.to_datetime(
   ....:     [1349720105100, 1349720105200, 1349720105300, 1349720105400, 1349720105500],
   ....:     unit="ms",
   ....: )
   ....: 
Out[64]: 
DatetimeIndex(['2012-10-08 18:15:05.100000', '2012-10-08 18:15:05.200000',
               '2012-10-08 18:15:05.300000', '2012-10-08 18:15:05.400000',
               '2012-10-08 18:15:05.500000'],
              dtype='datetime64[us]', freq=None)
```

참고

`unit` 매개변수는 [위](#timeseries-converting-format)에서 다룬 `format` 매개변수와 같은 문자열을 사용하지 않습니다. 사용할 수 있는 단위는 [`pandas.to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)") 문서에 나열되어 있습니다.

`tz` 인수를 지정하고 epoch 타임스탬프로 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")나 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")를 구성하면 ValueError가 발생합니다. 다른 시간대의 벽시계 시간으로 된 epoch이 있다면, epoch을 시간대 정보가 없는 타임스탬프로 읽은 다음 적절한 시간대로 현지화할 수 있습니다.

```ipython
In [65]: pd.Timestamp(1262347200000000000).tz_localize("US/Pacific")
Out[65]: Timestamp('2010-01-01 12:00:00-0800', tz='US/Pacific')

In [66]: pd.DatetimeIndex([1262347200000000000]).tz_localize("US/Pacific")
Out[66]: 
DatetimeIndex(['2010-01-01 12:00:00-08:00'], dtype='datetime64[ns, US/Pacific]',
              freq=None)
```

참고

epoch 시간은 가장 가까운 나노초로 반올림됩니다.

경고

부동소수점 epoch 시간을 변환하면 부정확하고 예상치 못한 결과가 나올 수 있습니다. [Python 부동소수점 수](../../python/tutorial/floatingpoint.md#tut-fp-issues "(in Python v3.15)")의 정밀도는 십진수로 약 15자리입니다. 부동소수점에서 고정밀 `Timestamp`로 변환할 때의 반올림은 피할 수 없습니다. 정확한 정밀도를 얻는 유일한 방법은 고정 너비 타입(예: int64)을 사용하는 것입니다.

```ipython
In [67]: pd.to_datetime([1490195805.433, 1490195805.433502912], unit="s")
Out[67]: 
DatetimeIndex(['2017-03-22 15:16:45.433000088',
               '2017-03-22 15:16:45.433502913'],
              dtype='datetime64[ns]', freq=None)

In [68]: pd.to_datetime(1490195805433502912, unit="ns")
Out[68]: Timestamp('2017-03-22 15:16:45.433502912')
```

더 보기

[origin 매개변수 사용하기](#timeseries-origin)

### 타임스탬프에서 epoch으로

위의 연산을 반대로 하려면, 즉 `Timestamp`에서 ‘유닉스’ epoch으로 변환하려면 다음과 같이 합니다.

```ipython
In [69]: stamps = pd.date_range("2012-10-08 18:15:05", periods=4, freq="D")

In [70]: stamps
Out[70]: 
DatetimeIndex(['2012-10-08 18:15:05', '2012-10-09 18:15:05',
               '2012-10-10 18:15:05', '2012-10-11 18:15:05'],
              dtype='datetime64[us]', freq='D')
```

epoch(1970년 1월 1일 자정 UTC)을 빼고 “단위”(1초)로 내림 나눗셈을 합니다.

```ipython
In [71]: (stamps - pd.Timestamp("1970-01-01")) // pd.Timedelta("1s")
Out[71]: Index([1349720105, 1349806505, 1349892905, 1349979305], dtype='int64')
```

참고

이 변환에 [`Timestamp.timestamp()`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.timestamp.html#pandas.Timestamp.timestamp "(pandasref에서)")를 사용하는 것도 볼 수 있습니다. 위와 같이 명시적으로 빼는 것을 권장하는 이유는 시간대 정보가 없는 값을 UTC로 취급한다는 점이 모호하지 않기 때문입니다. [`Timestamp.timestamp()`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.timestamp.html#pandas.Timestamp.timestamp "(pandasref에서)")는 시간대 정보가 없는 `Timestamp`를 UTC로 취급하며, 이는 시간대 정보가 없는 값을 현지 시간으로 해석하는 표준 라이브러리의 `datetime.datetime.timestamp`와 일치하지 *않습니다*.

이 변환을 수행하는 또 다른 일반적인 방법은 정수 dtype으로 직접 변환하는 것입니다. 이렇게 만들어지는 정확한 정수는 datetime64 dtype의 구체적인 단위 또는 해상도에 따라 다르다는 점에 유의하세요.

```ipython
In [72]: stamps.astype(np.int64)
Out[72]: 
Index([1349720105000000, 1349806505000000, 1349892905000000, 1349979305000000],
      dtype='int64')

In [73]: stamps.as_unit("s").astype(np.int64)
Out[73]: Index([1349720105, 1349806505, 1349892905, 1349979305], dtype='int64')

In [74]: stamps.as_unit("ns").astype(np.int64)
Out[74]: 
Index([1349720105000000000, 1349806505000000000, 1349892905000000000,
       1349979305000000000],
      dtype='int64')
```

### `origin` 매개변수 사용하기

`origin` 매개변수를 사용하면 `DatetimeIndex`를 만들 때 다른 시작점을 지정할 수 있습니다. 예를 들어 1960-01-01을 시작 날짜로 사용하려면 다음과 같이 합니다.

```ipython
In [75]: pd.to_datetime([1, 2, 3], unit="D", origin=pd.Timestamp("1960-01-01"))
Out[75]: 
DatetimeIndex(['1960-01-02', '1960-01-03', '1960-01-04'],
              dtype='datetime64[us]', freq=None)
```

기본값은 `origin='unix'`이며, 이는 `1970-01-01 00:00:00`입니다. 흔히 ‘유닉스 epoch’ 또는 POSIX 시간이라고 합니다.

```ipython
In [76]: pd.to_datetime([1, 2, 3], unit="D")
Out[76]: 
DatetimeIndex(['1970-01-02', '1970-01-03', '1970-01-04'],
              dtype='datetime64[us]', freq=None)
```

## 타임스탬프 범위 생성하기

타임스탬프가 있는 인덱스를 생성하려면 `DatetimeIndex`나 `Index` 생성자에 datetime 객체의 리스트를 전달하면 됩니다.

```ipython
In [77]: dates = [
   ....:     datetime.datetime(2012, 5, 1),
   ....:     datetime.datetime(2012, 5, 2),
   ....:     datetime.datetime(2012, 5, 3),
   ....: ]
   ....: 

# Note the frequency information
In [78]: index = pd.DatetimeIndex(dates)

In [79]: index
Out[79]: 
DatetimeIndex(['2012-05-01', '2012-05-02', '2012-05-03'],
              dtype='datetime64[us]', freq=None)

# Automatically converted to DatetimeIndex
In [80]: index = pd.Index(dates)

In [81]: index
Out[81]: 
DatetimeIndex(['2012-05-01', '2012-05-02', '2012-05-03'],
              dtype='datetime64[us]', freq=None)
```

실제로는 많은 수의 타임스탬프가 있는 매우 긴 인덱스가 필요한 경우가 많아 이 방법은 매우 번거롭습니다. 규칙적인 빈도의 타임스탬프가 필요하면 [`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)")와 [`bdate_range()`](https://pandas.pydata.org/docs/reference/api/pandas.bdate_range.html#pandas.bdate_range "(pandasref에서)") 함수를 사용해 `DatetimeIndex`를 만들 수 있습니다. `date_range`의 기본 빈도는 **달력일**이고 `bdate_range`의 기본값은 **영업일**입니다.

```ipython
In [82]: start = datetime.datetime(2011, 1, 1)

In [83]: end = datetime.datetime(2012, 1, 1)

In [84]: index = pd.date_range(start, end)

In [85]: index
Out[85]: 
DatetimeIndex(['2011-01-01', '2011-01-02', '2011-01-03', '2011-01-04',
               '2011-01-05', '2011-01-06', '2011-01-07', '2011-01-08',
               '2011-01-09', '2011-01-10',
               ...
               '2011-12-23', '2011-12-24', '2011-12-25', '2011-12-26',
               '2011-12-27', '2011-12-28', '2011-12-29', '2011-12-30',
               '2011-12-31', '2012-01-01'],
              dtype='datetime64[us]', length=366, freq='D')

In [86]: index = pd.bdate_range(start, end)

In [87]: index
Out[87]: 
DatetimeIndex(['2011-01-03', '2011-01-04', '2011-01-05', '2011-01-06',
               '2011-01-07', '2011-01-10', '2011-01-11', '2011-01-12',
               '2011-01-13', '2011-01-14',
               ...
               '2011-12-19', '2011-12-20', '2011-12-21', '2011-12-22',
               '2011-12-23', '2011-12-26', '2011-12-27', '2011-12-28',
               '2011-12-29', '2011-12-30'],
              dtype='datetime64[us]', length=260, freq='B')
```

`date_range`와 `bdate_range` 같은 편의 함수는 다양한 [빈도 별칭](#timeseries-offset-aliases)을 활용할 수 있습니다.

```ipython
In [88]: pd.date_range(start, periods=1000, freq="ME")
Out[88]: 
DatetimeIndex(['2011-01-31', '2011-02-28', '2011-03-31', '2011-04-30',
               '2011-05-31', '2011-06-30', '2011-07-31', '2011-08-31',
               '2011-09-30', '2011-10-31',
               ...
               '2093-07-31', '2093-08-31', '2093-09-30', '2093-10-31',
               '2093-11-30', '2093-12-31', '2094-01-31', '2094-02-28',
               '2094-03-31', '2094-04-30'],
              dtype='datetime64[us]', length=1000, freq='ME')

In [89]: pd.bdate_range(start, periods=250, freq="BQS")
Out[89]: 
DatetimeIndex(['2011-01-03', '2011-04-01', '2011-07-01', '2011-10-03',
               '2012-01-02', '2012-04-02', '2012-07-02', '2012-10-01',
               '2013-01-01', '2013-04-01',
               ...
               '2071-01-01', '2071-04-01', '2071-07-01', '2071-10-01',
               '2072-01-01', '2072-04-01', '2072-07-01', '2072-10-03',
               '2073-01-02', '2073-04-03'],
              dtype='datetime64[us]', length=250, freq='BQS-JAN')
```

`date_range`와 `bdate_range`를 사용하면 `start`, `end`, `periods`, `freq` 같은 매개변수의 여러 조합으로 날짜 범위를 쉽게 생성할 수 있습니다. 시작 날짜와 끝 날짜는 엄격하게 포함되므로 지정한 범위 밖의 날짜는 생성되지 않습니다.

```ipython
In [90]: pd.date_range(start, end, freq="BME")
Out[90]: 
DatetimeIndex(['2011-01-31', '2011-02-28', '2011-03-31', '2011-04-29',
               '2011-05-31', '2011-06-30', '2011-07-29', '2011-08-31',
               '2011-09-30', '2011-10-31', '2011-11-30', '2011-12-30'],
              dtype='datetime64[us]', freq='BME')

In [91]: pd.date_range(start, end, freq="W")
Out[91]: 
DatetimeIndex(['2011-01-02', '2011-01-09', '2011-01-16', '2011-01-23',
               '2011-01-30', '2011-02-06', '2011-02-13', '2011-02-20',
               '2011-02-27', '2011-03-06', '2011-03-13', '2011-03-20',
               '2011-03-27', '2011-04-03', '2011-04-10', '2011-04-17',
               '2011-04-24', '2011-05-01', '2011-05-08', '2011-05-15',
               '2011-05-22', '2011-05-29', '2011-06-05', '2011-06-12',
               '2011-06-19', '2011-06-26', '2011-07-03', '2011-07-10',
               '2011-07-17', '2011-07-24', '2011-07-31', '2011-08-07',
               '2011-08-14', '2011-08-21', '2011-08-28', '2011-09-04',
               '2011-09-11', '2011-09-18', '2011-09-25', '2011-10-02',
               '2011-10-09', '2011-10-16', '2011-10-23', '2011-10-30',
               '2011-11-06', '2011-11-13', '2011-11-20', '2011-11-27',
               '2011-12-04', '2011-12-11', '2011-12-18', '2011-12-25',
               '2012-01-01'],
              dtype='datetime64[us]', freq='W-SUN')

In [92]: pd.bdate_range(end=end, periods=20)
Out[92]: 
DatetimeIndex(['2011-12-05', '2011-12-06', '2011-12-07', '2011-12-08',
               '2011-12-09', '2011-12-12', '2011-12-13', '2011-12-14',
               '2011-12-15', '2011-12-16', '2011-12-19', '2011-12-20',
               '2011-12-21', '2011-12-22', '2011-12-23', '2011-12-26',
               '2011-12-27', '2011-12-28', '2011-12-29', '2011-12-30'],
              dtype='datetime64[us]', freq='B')

In [93]: pd.bdate_range(start=start, periods=20)
Out[93]: 
DatetimeIndex(['2011-01-03', '2011-01-04', '2011-01-05', '2011-01-06',
               '2011-01-07', '2011-01-10', '2011-01-11', '2011-01-12',
               '2011-01-13', '2011-01-14', '2011-01-17', '2011-01-18',
               '2011-01-19', '2011-01-20', '2011-01-21', '2011-01-24',
               '2011-01-25', '2011-01-26', '2011-01-27', '2011-01-28'],
              dtype='datetime64[us]', freq='B')
```

`start`, `end`, `periods`를 지정하면 `start`부터 `end`까지(양 끝 포함) 균등한 간격의 날짜 범위가 생성되며, 결과 `DatetimeIndex`의 요소 수는 `periods`입니다.

```ipython
In [94]: pd.date_range("2018-01-01", "2018-01-05", periods=5)
Out[94]: 
DatetimeIndex(['2018-01-01', '2018-01-02', '2018-01-03', '2018-01-04',
               '2018-01-05'],
              dtype='datetime64[us]', freq=None)

In [95]: pd.date_range("2018-01-01", "2018-01-05", periods=10)
Out[95]: 
DatetimeIndex(['2018-01-01 00:00:00', '2018-01-01 10:40:00',
               '2018-01-01 21:20:00', '2018-01-02 08:00:00',
               '2018-01-02 18:40:00', '2018-01-03 05:20:00',
               '2018-01-03 16:00:00', '2018-01-04 02:40:00',
               '2018-01-04 13:20:00', '2018-01-05 00:00:00'],
              dtype='datetime64[us]', freq=None)
```

### 사용자 지정 빈도 범위

`bdate_range`는 `weekmask`와 `holidays` 매개변수를 사용해 사용자 지정 빈도의 날짜 범위도 생성할 수 있습니다. 이 매개변수들은 사용자 지정 빈도 문자열을 전달한 경우에만 사용됩니다.

```ipython
In [96]: weekmask = "Mon Wed Fri"

In [97]: holidays = [datetime.datetime(2011, 1, 5), datetime.datetime(2011, 3, 14)]

In [98]: pd.bdate_range(start, end, freq="C", weekmask=weekmask, holidays=holidays)
Out[98]: 
DatetimeIndex(['2011-01-03', '2011-01-07', '2011-01-10', '2011-01-12',
               '2011-01-14', '2011-01-17', '2011-01-19', '2011-01-21',
               '2011-01-24', '2011-01-26',
               ...
               '2011-12-09', '2011-12-12', '2011-12-14', '2011-12-16',
               '2011-12-19', '2011-12-21', '2011-12-23', '2011-12-26',
               '2011-12-28', '2011-12-30'],
              dtype='datetime64[us]', length=154, freq='C')

In [99]: pd.bdate_range(start, end, freq="CBMS", weekmask=weekmask)
Out[99]: 
DatetimeIndex(['2011-01-03', '2011-02-02', '2011-03-02', '2011-04-01',
               '2011-05-02', '2011-06-01', '2011-07-01', '2011-08-01',
               '2011-09-02', '2011-10-03', '2011-11-02', '2011-12-02'],
              dtype='datetime64[us]', freq='CBMS')
```

더 보기

[사용자 지정 영업일](#timeseries-custombusinessdays)

## 타임스탬프의 한계

[`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")는 시간을 나타내는 데 64비트 정수를 사용하므로 나타낼 수 있는 범위는 선택한 해상도(`unit`)에 따라 다릅니다. 기본 나노초 해상도에서 범위는 약 584년으로 제한되며, 초 같은 더 거친 해상도에서는 범위가 대략 `+/- 2.9e11`년으로 늘어납니다.

클래스 수준의 어트리뷰트 [`Timestamp.min`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.min.html#pandas.Timestamp.min "(pandasref에서)"), [`Timestamp.max`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.max.html#pandas.Timestamp.max "(pandasref에서)"), [`Timestamp.resolution`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.resolution.html#pandas.Timestamp.resolution "(pandasref에서)")은 기본적으로 나노초의 한계를 나타냅니다.

```ipython
In [100]: pd.Timestamp.min
Out[100]: Timestamp('1677-09-21 00:12:43.145224193')

In [101]: pd.Timestamp.max
Out[101]: Timestamp('2262-04-11 23:47:16.854775807')

In [102]: pd.Timestamp.resolution
Out[102]: Timedelta('0 days 00:00:00.000000001')
```

[`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") *인스턴스*에서 같은 어트리뷰트는 그 인스턴스 해상도의 경계와 간격 크기를 나타냅니다.

```ipython
In [103]: ts = pd.Timestamp("2262-04-12").as_unit("s")

In [104]: ts.min
Out[104]: Timestamp('-292277022657-01-27 08:29:53')

In [105]: ts.max
Out[105]: Timestamp('292277026596-12-04 15:30:07')

In [106]: ts.resolution
Out[106]: Timedelta('0 days 00:00:01')
```

[`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")를 구성할 때 입력을 나타내기에 충분히 넓은 해상도가 자동으로 선택되므로, 나노초 범위를 벗어나는 값(예: `"3000-06-10"`)은 `OutOfBoundsDatetime`을 발생시키지 않고 더 거친 단위를 사용해 파싱됩니다.

```ipython
In [107]: far_future = pd.Timestamp("3000-06-10")

In [108]: far_future
Out[108]: Timestamp('3000-06-10 00:00:00')

In [109]: far_future.unit
Out[109]: 'us'
```

서로 다른 해상도는 [`Timestamp.as_unit()`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.as_unit.html#pandas.Timestamp.as_unit "(pandasref에서)")으로 상호 변환할 수 있습니다.

더 보기

[범위를 벗어난 시간 범위 표현하기](#timeseries-oob)

## 인덱싱

`DatetimeIndex`의 주된 용도 중 하나는 pandas 객체의 인덱스입니다. `DatetimeIndex` 클래스에는 시계열과 관련된 많은 최적화가 있습니다.

- 여러 오프셋에 대한 넓은 범위의 날짜가 내부적으로 미리 계산되고 캐싱되어, 이후의 날짜 범위 생성이 매우 빠릅니다(슬라이스를 가져오기만 하면 됨).
- pandas 객체의 `shift` 메서드를 사용한 빠른 이동.
- 빈도가 같고 겹치는 `DatetimeIndex` 객체의 합집합이 매우 빠릅니다(빠른 데이터 정렬에 중요함).
- `year`, `month` 등의 프로퍼티를 통해 날짜 필드에 빠르게 접근.
- `snap` 같은 정규화 함수와 매우 빠른 `asof` 논리.

`DatetimeIndex` 객체에는 일반 `Index` 객체의 모든 기본 기능과, 빈도를 쉽게 처리하기 위한 다양한 고급 시계열 전용 메서드가 있습니다.

더 보기

[재인덱싱 메서드](basics.md#basics-reindexing)

참고

pandas가 날짜 인덱스를 정렬하도록 강제하지는 않지만, 날짜가 정렬되어 있지 않으면 이 메서드 중 일부는 예상치 못하거나 잘못된 동작을 할 수 있습니다.

`DatetimeIndex`는 일반 인덱스처럼 사용할 수 있으며 선택, 슬라이싱 등의 지능적인 기능을 모두 제공합니다.

```ipython
In [110]: rng = pd.date_range(start, end, freq="BME")

In [111]: ts = pd.Series(np.random.randn(len(rng)), index=rng)

In [112]: ts.index
Out[112]: 
DatetimeIndex(['2011-01-31', '2011-02-28', '2011-03-31', '2011-04-29',
               '2011-05-31', '2011-06-30', '2011-07-29', '2011-08-31',
               '2011-09-30', '2011-10-31', '2011-11-30', '2011-12-30'],
              dtype='datetime64[us]', freq='BME')

In [113]: ts[:5].index
Out[113]: 
DatetimeIndex(['2011-01-31', '2011-02-28', '2011-03-31', '2011-04-29',
               '2011-05-31'],
              dtype='datetime64[us]', freq='BME')

In [114]: ts[::2].index
Out[114]: 
DatetimeIndex(['2011-01-31', '2011-03-31', '2011-05-31', '2011-07-29',
               '2011-09-30', '2011-11-30'],
              dtype='datetime64[us]', freq='2BME')
```

### 부분 문자열 인덱싱

날짜와 타임스탬프로 파싱되는 문자열은 인덱싱 매개변수로 전달할 수 있습니다.

```ipython
In [115]: ts["1/31/2011"]
Out[115]: np.float64(0.11920871129693428)

In [116]: ts[datetime.datetime(2011, 12, 25):]
Out[116]: 
2011-12-30    0.56702
Freq: BME, dtype: float64

In [117]: ts["10/31/2011":"12/31/2011"]
Out[117]: 
2011-10-31    0.271860
2011-11-30   -0.424972
2011-12-30    0.567020
Freq: BME, dtype: float64
```

더 긴 시계열에 편리하게 접근할 수 있도록 연도나 연월을 문자열로 전달할 수도 있습니다.

```ipython
In [118]: ts["2011"]
Out[118]: 
2011-01-31    0.119209
2011-02-28   -1.044236
2011-03-31   -0.861849
2011-04-29   -2.104569
2011-05-31   -0.494929
2011-06-30    1.071804
2011-07-29    0.721555
2011-08-31   -0.706771
2011-09-30   -1.039575
2011-10-31    0.271860
2011-11-30   -0.424972
2011-12-30    0.567020
Freq: BME, dtype: float64

In [119]: ts["2011-6"]
Out[119]: 
2011-06-30    1.071804
Freq: BME, dtype: float64
```

이런 유형의 슬라이싱은 `DatetimeIndex`가 있는 `DataFrame`에서도 동작합니다. 부분 문자열 선택은 레이블 슬라이싱의 한 형태이므로 끝점이 **포함됩니다**. 즉 포함된 날짜에서 일치하는 시간도 포함됩니다.

참고

getitem에서 *단일* 문자열로 `DataFrame` 행을 인덱싱하는 것(예: `frame[dtstring]`)은 더 이상 지원되지 않습니다. 대신 `.loc`을 사용하세요(예: `frame.loc[dtstring]`).

```ipython
In [120]: dft = pd.DataFrame(
   .....:     np.random.randn(100000, 1),
   .....:     columns=["A"],
   .....:     index=pd.date_range("20130101", periods=100000, freq="min"),
   .....: )
   .....: 

In [121]: dft
Out[121]: 
                            A
2013-01-01 00:00:00  0.276232
2013-01-01 00:01:00 -1.087401
2013-01-01 00:02:00 -0.673690
2013-01-01 00:03:00  0.113648
2013-01-01 00:04:00 -1.478427
...                       ...
2013-03-11 10:35:00 -0.747967
2013-03-11 10:36:00 -0.034523
2013-03-11 10:37:00 -0.201754
2013-03-11 10:38:00 -1.509067
2013-03-11 10:39:00 -1.693043

[100000 rows x 1 columns]

In [122]: dft.loc["2013"]
Out[122]: 
                            A
2013-01-01 00:00:00  0.276232
2013-01-01 00:01:00 -1.087401
2013-01-01 00:02:00 -0.673690
2013-01-01 00:03:00  0.113648
2013-01-01 00:04:00 -1.478427
...                       ...
2013-03-11 10:35:00 -0.747967
2013-03-11 10:36:00 -0.034523
2013-03-11 10:37:00 -0.201754
2013-03-11 10:38:00 -1.509067
2013-03-11 10:39:00 -1.693043

[100000 rows x 1 columns]
```

다음은 그 달의 맨 처음 시간에서 시작하며 그 달의 마지막 날짜와 시간을 포함합니다.

```ipython
In [123]: dft["2013-1":"2013-2"]
Out[123]: 
                            A
2013-01-01 00:00:00  0.276232
2013-01-01 00:01:00 -1.087401
2013-01-01 00:02:00 -0.673690
2013-01-01 00:03:00  0.113648
2013-01-01 00:04:00 -1.478427
...                       ...
2013-02-28 23:55:00  0.850929
2013-02-28 23:56:00  0.976712
2013-02-28 23:57:00 -2.693884
2013-02-28 23:58:00 -1.575535
2013-02-28 23:59:00 -1.573517

[84960 rows x 1 columns]
```

다음은 **마지막 날의 모든 시간을 포함하는** 끝 시간을 지정합니다.

```ipython
In [124]: dft["2013-1":"2013-2-28"]
Out[124]: 
                            A
2013-01-01 00:00:00  0.276232
2013-01-01 00:01:00 -1.087401
2013-01-01 00:02:00 -0.673690
2013-01-01 00:03:00  0.113648
2013-01-01 00:04:00 -1.478427
...                       ...
2013-02-28 23:55:00  0.850929
2013-02-28 23:56:00  0.976712
2013-02-28 23:57:00 -2.693884
2013-02-28 23:58:00 -1.575535
2013-02-28 23:59:00 -1.573517

[84960 rows x 1 columns]
```

다음은 **정확한** 끝 시간을 지정합니다(위와 같지 않습니다).

```ipython
In [125]: dft["2013-1":"2013-2-28 00:00:00"]
Out[125]: 
                            A
2013-01-01 00:00:00  0.276232
2013-01-01 00:01:00 -1.087401
2013-01-01 00:02:00 -0.673690
2013-01-01 00:03:00  0.113648
2013-01-01 00:04:00 -1.478427
...                       ...
2013-02-27 23:56:00  1.197749
2013-02-27 23:57:00  0.720521
2013-02-27 23:58:00 -0.072718
2013-02-27 23:59:00 -0.681192
2013-02-28 00:00:00 -0.557501

[83521 rows x 1 columns]
```

다음은 끝점이 인덱스의 일부이므로 포함된 끝점에서 멈춥니다.

```ipython
In [126]: dft["2013-1-15":"2013-1-15 12:30:00"]
Out[126]: 
                            A
2013-01-15 00:00:00 -0.984810
2013-01-15 00:01:00  0.941451
2013-01-15 00:02:00  1.559365
2013-01-15 00:03:00  1.034374
2013-01-15 00:04:00 -1.480656
...                       ...
2013-01-15 12:26:00  0.371454
2013-01-15 12:27:00 -0.930806
2013-01-15 12:28:00 -0.069177
2013-01-15 12:29:00  0.066510
2013-01-15 12:30:00 -0.003945

[751 rows x 1 columns]
```

`DatetimeIndex` 부분 문자열 인덱싱은 `MultiIndex`가 있는 `DataFrame`에서도 동작합니다.

```ipython
In [127]: dft2 = pd.DataFrame(
   .....:     np.random.randn(20, 1),
   .....:     columns=["A"],
   .....:     index=pd.MultiIndex.from_product(
   .....:         [pd.date_range("20130101", periods=10, freq="12h"), ["a", "b"]]
   .....:     ),
   .....: )
   .....: 

In [128]: dft2
Out[128]: 
                              A
2013-01-01 00:00:00 a -0.298694
                    b  0.823553
2013-01-01 12:00:00 a  0.943285
                    b -1.479399
2013-01-02 00:00:00 a -1.643342
...                         ...
2013-01-04 12:00:00 b  0.069036
2013-01-05 00:00:00 a  0.122297
                    b  1.422060
2013-01-05 12:00:00 a  0.370079
                    b  1.016331

[20 rows x 1 columns]

In [129]: dft2.loc["2013-01-05"]
Out[129]: 
                              A
2013-01-05 00:00:00 a  0.122297
                    b  1.422060
2013-01-05 12:00:00 a  0.370079
                    b  1.016331

In [130]: idx = pd.IndexSlice

In [131]: dft2 = dft2.swaplevel(0, 1).sort_index()

In [132]: dft2.loc[idx[:, "2013-01-05"], :]
Out[132]: 
                              A
a 2013-01-05 00:00:00  0.122297
  2013-01-05 12:00:00  0.370079
b 2013-01-05 00:00:00  1.422060
  2013-01-05 12:00:00  1.016331
```

문자열 인덱싱을 사용한 슬라이싱은 UTC 오프셋도 따릅니다.

```ipython
In [133]: df = pd.DataFrame([0], index=pd.DatetimeIndex(["2019-01-01"], tz="US/Pacific"))

In [134]: df
Out[134]: 
                           0
2019-01-01 00:00:00-08:00  0

In [135]: df["2019-01-01 12:00:00+04:00":"2019-01-01 13:00:00+04:00"]
Out[135]: 
                           0
2019-01-01 00:00:00-08:00  0
```

### 슬라이스와 정확한 일치의 비교

인덱싱 매개변수로 사용된 같은 문자열이 인덱스의 해상도에 따라 슬라이스로 취급될 수도 있고 정확한 일치로 취급될 수도 있습니다. 문자열이 인덱스보다 덜 정밀하면 슬라이스로, 그렇지 않으면 정확한 일치로 취급합니다.

분 해상도 인덱스가 있는 `Series` 객체를 생각해 봅시다.

```ipython
In [136]: series_minute = pd.Series(
   .....:     [1, 2, 3],
   .....:     pd.DatetimeIndex(
   .....:         ["2011-12-31 23:59:00", "2012-01-01 00:00:00", "2012-01-01 00:02:00"]
   .....:     ),
   .....: )
   .....: 

In [137]: series_minute.index.resolution
Out[137]: 'minute'
```

분보다 덜 정밀한 타임스탬프 문자열은 `Series` 객체를 반환합니다.

```ipython
In [138]: series_minute["2011-12-31 23"]
Out[138]: 
2011-12-31 23:59:00    1
dtype: int64
```

분 해상도(또는 더 정밀한) 타임스탬프 문자열은 스칼라를 반환합니다. 즉 슬라이스로 변환되지 않습니다.

```ipython
In [139]: series_minute["2011-12-31 23:59"]
Out[139]: np.int64(1)

In [140]: series_minute["2011-12-31 23:59:00"]
Out[140]: np.int64(1)
```

인덱스 해상도가 초이면 분 정밀도의 타임스탬프는 `Series`를 반환합니다.

```ipython
In [141]: series_second = pd.Series(
   .....:     [1, 2, 3],
   .....:     pd.DatetimeIndex(
   .....:         ["2011-12-31 23:59:59", "2012-01-01 00:00:00", "2012-01-01 00:00:01"]
   .....:     ),
   .....: )
   .....: 

In [142]: series_second.index.resolution
Out[142]: 'second'

In [143]: series_second["2011-12-31 23:59"]
Out[143]: 
2011-12-31 23:59:59    1
dtype: int64
```

타임스탬프 문자열이 슬라이스로 취급되면 `.loc[]`으로 `DataFrame`을 인덱싱하는 데도 사용할 수 있습니다.

```ipython
In [144]: dft_minute = pd.DataFrame(
   .....:     {"a": [1, 2, 3], "b": [4, 5, 6]}, index=series_minute.index
   .....: )
   .....: 

In [145]: dft_minute.loc["2011-12-31 23"]
Out[145]: 
                     a  b
2011-12-31 23:59:00  1  4
```

참고

[위에서 언급했듯이](#timeseries-partialindexing), `[]`로 단일 문자열을 사용해 `DataFrame` 행을 인덱싱하는 것은 더 이상 지원되지 않습니다. 대신 `.loc`을 사용하세요.

```ipython
In [146]: dft_minute.loc["2011-12-31 23:59"]
Out[146]: 
a    1
b    4
Name: 2011-12-31 23:59:00, dtype: int64
```

`DatetimeIndex`의 해상도는 일보다 덜 정밀할 수 없다는 점에도 유의하세요.

```ipython
In [147]: series_monthly = pd.Series(
   .....:     [1, 2, 3], pd.DatetimeIndex(["2011-12", "2012-01", "2012-02"])
   .....: )
   .....: 

In [148]: series_monthly.index.resolution
Out[148]: 'day'

In [149]: series_monthly["2011-12"]  # returns Series
Out[149]: 
2011-12-01    1
dtype: int64
```

### 정확한 인덱싱

앞 섹션에서 다루었듯이 부분 문자열로 `DatetimeIndex`를 인덱싱하는 것은 기간의 “정밀도”, 다시 말해 구간이 인덱스의 해상도에 비해 얼마나 구체적인지에 따라 달라집니다. 이와 달리 `Timestamp`나 `datetime` 객체로 인덱싱하는 것은 정확합니다. 객체의 의미가 정확하기 때문입니다. 이들도 *두 끝점을 모두 포함하는* 의미를 따릅니다.

이 `Timestamp`와 `datetime` 객체에는 명시적으로 지정하지 않았더라도 정확한 `hours, minutes,`와 `seconds`가 있습니다(값은 `0`).

```ipython
In [150]: dft[datetime.datetime(2013, 1, 1): datetime.datetime(2013, 2, 28)]
Out[150]: 
                            A
2013-01-01 00:00:00  0.276232
2013-01-01 00:01:00 -1.087401
2013-01-01 00:02:00 -0.673690
2013-01-01 00:03:00  0.113648
2013-01-01 00:04:00 -1.478427
...                       ...
2013-02-27 23:56:00  1.197749
2013-02-27 23:57:00  0.720521
2013-02-27 23:58:00 -0.072718
2013-02-27 23:59:00 -0.681192
2013-02-28 00:00:00 -0.557501

[83521 rows x 1 columns]
```

기본값이 없는 경우입니다.

```ipython
In [151]: dft[
   .....:     datetime.datetime(2013, 1, 1, 10, 12, 0): datetime.datetime(
   .....:         2013, 2, 28, 10, 12, 0
   .....:     )
   .....: ]
   .....: 
Out[151]: 
                            A
2013-01-01 10:12:00  0.565375
2013-01-01 10:13:00  0.068184
2013-01-01 10:14:00  0.788871
2013-01-01 10:15:00 -0.280343
2013-01-01 10:16:00  0.931536
...                       ...
2013-02-28 10:08:00  0.148098
2013-02-28 10:09:00 -0.388138
2013-02-28 10:10:00  0.139348
2013-02-28 10:11:00  0.085288
2013-02-28 10:12:00  0.950146

[83521 rows x 1 columns]
```

### 끝점을 포함하지 않는 슬라이싱

위 섹션에서 언급했듯이 `DatetimeIndex`를 사용한 레이블 기반 슬라이싱은 **두 끝점을 모두 포함합니다**. 이는 끝점이 제외되는 표준 Python 시퀀스 슬라이싱과 다릅니다.

열린 구간이나 반열린 구간(예: `start < t < end` 또는 `start <= t < end`)을 사용해 데이터를 선택해야 하면 불리언 인덱싱을 사용할 수 있습니다.

```ipython
In [152]: ts_example = pd.Series(
   .....:     range(5),
   .....:     index=pd.date_range("2000-01-01", periods=5, freq="D"),
   .....: )
   .....: 

In [153]: ts_example
Out[153]: 
2000-01-01    0
2000-01-02    1
2000-01-03    2
2000-01-04    3
2000-01-05    4
Freq: D, dtype: int64
```

엄격하게 `"2000-01-02"`와 `"2000-01-04"` 사이에 있는 모든 항목 선택하기(두 끝점 제외):

```ipython
In [154]: ts_example[(ts_example.index > "2000-01-02") & (ts_example.index < "2000-01-04")]
Out[154]: 
2000-01-03    2
Freq: D, dtype: int64
```

반열린 구간으로 항목 선택하기(왼쪽 포함, 오른쪽 제외):

```ipython
In [155]: ts_example[(ts_example.index >= "2000-01-02") & (ts_example.index < "2000-01-04")]
Out[155]: 
2000-01-02    1
2000-01-03    2
Freq: D, dtype: int64
```

불리언 인덱싱이 덜 효율적일 수 있는 큰 시계열에서는 [`get_slice_bound()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_slice_bound.html#pandas.Index.get_slice_bound "(pandasref에서)")를 `.iloc`과 함께 사용해 정렬된 인덱스에서 끝점을 포함하지 않는 슬라이싱을 할 수 있습니다.

```ipython
In [156]: lo = ts_example.index.get_slice_bound("2000-01-02", "right")

In [157]: hi = ts_example.index.get_slice_bound("2000-01-04", "left")

In [158]: ts_example.iloc[lo:hi]
Out[158]: 
2000-01-03    2
Freq: D, dtype: int64
```

여기서 `side="right"`는 `"2000-01-02"` 바로 다음 위치를 반환하고, `side="left"`는 `"2000-01-04"` 자체의 위치를 반환합니다. `.iloc`은 표준 Python의 반열린 슬라이싱을 사용하므로 결과에서 두 끝점이 모두 제외됩니다.

### 하루 중 시간으로 선택하기

[부분 문자열 인덱싱](#timeseries-partialindexing)과 마찬가지로 [`at_time()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at_time.html#pandas.DataFrame.at_time "(pandasref에서)")과 [`between_time()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.between_time.html#pandas.DataFrame.between_time "(pandasref에서)") 메서드는 객체의 인덱스에 대해 동작하며, 날짜와 관계없이 하루 중 시간으로 행을 선택합니다. [`at_time()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at_time.html#pandas.DataFrame.at_time "(pandasref에서)")은 특정 시간의 모든 타임스탬프를 선택합니다.

```ipython
In [159]: rng_time = pd.date_range("2018-01-01", periods=10, freq="6h")

In [160]: ts_time = pd.Series(range(10), index=rng_time)

In [161]: ts_time
Out[161]: 
2018-01-01 00:00:00    0
2018-01-01 06:00:00    1
2018-01-01 12:00:00    2
2018-01-01 18:00:00    3
2018-01-02 00:00:00    4
2018-01-02 06:00:00    5
2018-01-02 12:00:00    6
2018-01-02 18:00:00    7
2018-01-03 00:00:00    8
2018-01-03 06:00:00    9
Freq: 6h, dtype: int64

In [162]: ts_time.at_time("12:00")
Out[162]: 
2018-01-01 12:00:00    2
2018-01-02 12:00:00    6
Freq: 24h, dtype: int64
```

[`between_time()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.between_time.html#pandas.DataFrame.between_time "(pandasref에서)")은 하루 중 시간이 두 시간 사이에 있는 행을 선택하며, 기본적으로 두 끝점을 모두 포함합니다. `inclusive` 인수는 각 끝점의 포함 여부를 제어합니다.

```ipython
In [163]: ts_time.between_time("00:00", "12:00")
Out[163]: 
2018-01-01 00:00:00    0
2018-01-01 06:00:00    1
2018-01-01 12:00:00    2
2018-01-02 00:00:00    4
2018-01-02 06:00:00    5
2018-01-02 12:00:00    6
2018-01-03 00:00:00    8
2018-01-03 06:00:00    9
dtype: int64

In [164]: ts_time.between_time("00:00", "12:00", inclusive="left")
Out[164]: 
2018-01-01 00:00:00    0
2018-01-01 06:00:00    1
2018-01-02 00:00:00    4
2018-01-02 06:00:00    5
2018-01-03 00:00:00    8
2018-01-03 06:00:00    9
dtype: int64
```

두 메서드 모두 `datetime.time` 객체도 받습니다.

```ipython
In [165]: import datetime

In [166]: ts_time.at_time(datetime.time(12, 0))
Out[166]: 
2018-01-01 12:00:00    2
2018-01-02 12:00:00    6
Freq: 24h, dtype: int64
```

### 잘라 내기와 팬시 인덱싱

슬라이싱과 비슷한 편의 함수 [`truncate()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.truncate.html#pandas.DataFrame.truncate "(pandasref에서)")가 제공됩니다. 부분적으로 일치하는 날짜를 모두 반환하는 슬라이싱과 달리, `truncate`는 `DatetimeIndex`에서 지정하지 않은 날짜 구성 요소의 값을 0으로 가정한다는 점에 유의하세요.

```ipython
In [167]: rng2 = pd.date_range("2011-01-01", "2012-01-01", freq="W")

In [168]: ts2 = pd.Series(np.random.randn(len(rng2)), index=rng2)

In [169]: ts2.truncate(before="2011-11", after="2011-12")
Out[169]: 
2011-11-06    0.437823
2011-11-13   -0.293083
2011-11-20   -0.059881
2011-11-27    1.252450
Freq: W-SUN, dtype: float64

In [170]: ts2["2011-11":"2011-12"]
Out[170]: 
2011-11-06    0.437823
2011-11-13   -0.293083
2011-11-20   -0.059881
2011-11-27    1.252450
2011-12-04    0.046611
2011-12-11    0.059478
2011-12-18   -0.286539
2011-12-25    0.841669
Freq: W-SUN, dtype: float64
```

`DatetimeIndex`의 빈도 규칙성을 깨는 복잡한 팬시 인덱싱도 결과는 `DatetimeIndex`가 되지만, 빈도는 사라집니다.

```ipython
In [171]: ts2.iloc[[0, 2, 6]].index
Out[171]: 
DatetimeIndex(['2011-01-02', '2011-01-16', '2011-02-13'],
              dtype='datetime64[us]', freq=None)
```

## 시간/날짜 구성 요소

`Timestamp`나 `DatetimeIndex` 같은 타임스탬프 모음에서 접근할 수 있는 시간/날짜 프로퍼티가 여러 개 있습니다.

| 프로퍼티 | 설명 |
| --- | --- |
| year | datetime의 연도 |
| month | datetime의 월 |
| day | datetime의 일 |
| hour | datetime의 시 |
| minute | datetime의 분 |
| second | datetime의 초 |
| microsecond | datetime의 마이크로초 |
| nanosecond | datetime의 나노초 |
| date | datetime.date를 반환합니다(시간대 정보 없음) |
| time | datetime.time을 반환합니다(시간대 정보 없음) |
| timetz | 시간대 정보가 있는 현지 시간으로 datetime.time을 반환합니다 |
| dayofyear | 그해의 몇 번째 날인지 |
| day_of_year | 그해의 몇 번째 날인지 |
| dayofweek | 월요일=0, 일요일=6인 요일 번호 |
| day_of_week | 월요일=0, 일요일=6인 요일 번호 |
| weekday | 월요일=0, 일요일=6인 요일 번호 |
| quarter | 날짜의 분기: 1월~3월 = 1, 4월~6월 = 2 등 |
| days_in_month | datetime이 속한 달의 일수 |
| is_month_start | 달의 첫째 날인지 나타내는 논릿값(빈도로 정의됨) |
| is_month_end | 달의 마지막 날인지 나타내는 논릿값(빈도로 정의됨) |
| is_quarter_start | 분기의 첫째 날인지 나타내는 논릿값(빈도로 정의됨) |
| is_quarter_end | 분기의 마지막 날인지 나타내는 논릿값(빈도로 정의됨) |
| is_year_start | 해의 첫째 날인지 나타내는 논릿값(빈도로 정의됨) |
| is_year_end | 해의 마지막 날인지 나타내는 논릿값(빈도로 정의됨) |
| is_leap_year | 날짜가 윤년에 속하는지 나타내는 논릿값 |

참고

`DatetimeIndex.isocalendar().week`를 사용하면 그해의 몇 번째 주인지에 대한 정보에 접근할 수 있습니다.

나아가 datetime 유사 값이 있는 `Series`가 있다면, [.dt 접근자](basics.md#basics-dt-accessors) 섹션에서 자세히 설명한 것처럼 `.dt` 접근자를 통해 이 프로퍼티들에 접근할 수 있습니다.

ISO 8601 표준에 따른 ISO 연도의 연, 주, 일 구성 요소를 얻을 수 있습니다.

```ipython
In [172]: idx = pd.date_range(start="2019-12-29", freq="D", periods=4)

In [173]: idx.isocalendar()
Out[173]: 
            year  week  day
2019-12-29  2019    52    7
2019-12-30  2020     1    1
2019-12-31  2020     1    2
2020-01-01  2020     1    3

In [174]: idx.to_series().dt.isocalendar()
Out[174]: 
            year  week  day
2019-12-29  2019    52    7
2019-12-30  2020     1    1
2019-12-31  2020     1    2
2020-01-01  2020     1    3
```

## DateOffset 객체

앞의 예제에서는 다음을 정의하는 빈도를 지정하는 데 빈도 문자열(예: `'D'`)을 사용했습니다.

- [`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)")를 사용할 때 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")에서 날짜 시간의 간격
- [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)")나 [`PeriodIndex`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodIndex.html#pandas.PeriodIndex "(pandasref에서)")의 빈도

이 빈도 문자열은 `DateOffset` 객체와 그 서브클래스에 대응합니다. `DateOffset`은 시간 길이를 나타내는 [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")와 비슷하지만 특정한 달력 기간 규칙을 따릅니다. 예를 들어 [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")의 하루는 항상 `datetimes`를 24시간만큼 증가시키지만, `DateOffset`의 하루는 일광 절약 시간 때문에 하루가 23시간, 24시간, 25시간 중 무엇이든 `datetimes`를 다음 날의 같은 시각으로 증가시킵니다. 그러나 한 시간 이하인 모든 `DateOffset` 서브클래스(`Hour`, `Minute`, `Second`, `Milli`, `Micro`, `Nano`)는 [`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")처럼 동작하며 절대 시간을 따릅니다.

기본 `DateOffset`은 지정한 달력 기간만큼 날짜 시간을 이동하는 `dateutil.relativedelta`([relativedelta documentation](https://dateutil.readthedocs.io/en/stable/relativedelta.html))와 비슷하게 동작합니다. 산술 연산자(`+`)를 사용해 이동할 수 있습니다.

```ipython
# This particular day contains a day light savings time transition
In [175]: ts = pd.Timestamp("2016-10-30 00:00:00", tz="Europe/Helsinki")

# Respects absolute time
In [176]: ts + pd.Timedelta(days=1)
Out[176]: Timestamp('2016-10-30 23:00:00+0200', tz='Europe/Helsinki')

# Respects calendar time
In [177]: ts + pd.DateOffset(days=1)
Out[177]: Timestamp('2016-10-31 00:00:00+0200', tz='Europe/Helsinki')

In [178]: friday = pd.Timestamp("2018-01-05")

In [179]: friday.day_name()
Out[179]: 'Friday'

# Add 2 business days (Friday --> Tuesday)
In [180]: two_business_days = 2 * pd.offsets.BDay()

In [181]: friday + two_business_days
Out[181]: Timestamp('2018-01-09 00:00:00')

In [182]: (friday + two_business_days).day_name()
Out[182]: 'Tuesday'
```

대부분의 `DateOffsets`에는 `freq` 키워드 인수에 전달할 수 있는 연관된 빈도 문자열, 즉 오프셋 별칭이 있습니다. 사용할 수 있는 날짜 오프셋과 연관된 빈도 문자열은 다음과 같습니다.

| 날짜 오프셋 | 빈도 문자열 | 설명 |
| --- | --- | --- |
| [`DateOffset`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.DateOffset.html#pandas.tseries.offsets.DateOffset "(pandasref에서)") | 없음 | 일반 오프셋 클래스, 기본값은 절대 24시간 |
| [`BDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BDay.html#pandas.tseries.offsets.BDay "(pandasref에서)") 또는 [`BusinessDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.html#pandas.tseries.offsets.BusinessDay "(pandasref에서)") | `'B'` | 영업일(평일) |
| [`CDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CDay.html#pandas.tseries.offsets.CDay "(pandasref에서)") 또는 [`CustomBusinessDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessDay.html#pandas.tseries.offsets.CustomBusinessDay "(pandasref에서)") | `'C'` | 사용자 지정 영업일 |
| [`Week`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Week.html#pandas.tseries.offsets.Week "(pandasref에서)") | `'W'` | 일주일, 선택적으로 특정 요일에 고정됨(고정 요일은 주별 기간의 마지막 날) |
| [`WeekOfMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.WeekOfMonth.html#pandas.tseries.offsets.WeekOfMonth "(pandasref에서)") | `'WOM'` | 매달 y번째 주의 x번째 날 |
| [`LastWeekOfMonth`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.LastWeekOfMonth.html#pandas.tseries.offsets.LastWeekOfMonth "(pandasref에서)") | `'LWOM'` | 매달 마지막 주의 x번째 날 |
| [`MonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.MonthEnd.html#pandas.tseries.offsets.MonthEnd "(pandasref에서)") | `'ME'` | 달력 월말 |
| [`MonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.MonthBegin.html#pandas.tseries.offsets.MonthBegin "(pandasref에서)") | `'MS'` | 달력 월초 |
| [`BMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BMonthEnd.html#pandas.tseries.offsets.BMonthEnd "(pandasref에서)") 또는 [`BusinessMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessMonthEnd.html#pandas.tseries.offsets.BusinessMonthEnd "(pandasref에서)") | `'BME'` | 영업 월말 |
| [`BMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BMonthBegin.html#pandas.tseries.offsets.BMonthBegin "(pandasref에서)") 또는 [`BusinessMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessMonthBegin.html#pandas.tseries.offsets.BusinessMonthBegin "(pandasref에서)") | `'BMS'` | 영업 월초 |
| [`CBMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CBMonthEnd.html#pandas.tseries.offsets.CBMonthEnd "(pandasref에서)") 또는 [`CustomBusinessMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthEnd.html#pandas.tseries.offsets.CustomBusinessMonthEnd "(pandasref에서)") | `'CBME'` | 사용자 지정 영업 월말 |
| [`CBMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CBMonthBegin.html#pandas.tseries.offsets.CBMonthBegin "(pandasref에서)") 또는 [`CustomBusinessMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessMonthBegin.html#pandas.tseries.offsets.CustomBusinessMonthBegin "(pandasref에서)") | `'CBMS'` | 사용자 지정 영업 월초 |
| [`SemiMonthEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.SemiMonthEnd.html#pandas.tseries.offsets.SemiMonthEnd "(pandasref에서)") | `'SME'` | 15일(또는 다른 day_of_month)과 달력 월말 |
| [`SemiMonthBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.SemiMonthBegin.html#pandas.tseries.offsets.SemiMonthBegin "(pandasref에서)") | `'SMS'` | 15일(또는 다른 day_of_month)과 달력 월초 |
| [`QuarterEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.QuarterEnd.html#pandas.tseries.offsets.QuarterEnd "(pandasref에서)") | `'QE'` | 달력 분기 말 |
| [`QuarterBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.QuarterBegin.html#pandas.tseries.offsets.QuarterBegin "(pandasref에서)") | `'QS'` | 달력 분기 초 |
| [`BQuarterEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BQuarterEnd.html#pandas.tseries.offsets.BQuarterEnd "(pandasref에서)") | `'BQE` | 영업 분기 말 |
| [`BQuarterBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BQuarterBegin.html#pandas.tseries.offsets.BQuarterBegin "(pandasref에서)") | `'BQS'` | 영업 분기 초 |
| [`FY5253Quarter`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253Quarter.html#pandas.tseries.offsets.FY5253Quarter "(pandasref에서)") | `'REQ'` | 소매(52-53주) 분기 |
| [`HalfYearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.HalfYearEnd.html#pandas.tseries.offsets.HalfYearEnd "(pandasref에서)") | `'HYE'` | 달력 반기 말 |
| [`HalfYearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.HalfYearBegin.html#pandas.tseries.offsets.HalfYearBegin "(pandasref에서)") | `'HYS'` | 달력 반기 초 |
| [`BHalfYearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BHalfYearEnd.html#pandas.tseries.offsets.BHalfYearEnd "(pandasref에서)") | `'BHYE` | 영업 반기 말 |
| [`BHalfYearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BHalfYearBegin.html#pandas.tseries.offsets.BHalfYearBegin "(pandasref에서)") | `'BHYS'` | 영업 반기 초 |
| [`YearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.YearEnd.html#pandas.tseries.offsets.YearEnd "(pandasref에서)") | `'YE'` | 달력 연말 |
| [`YearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.YearBegin.html#pandas.tseries.offsets.YearBegin "(pandasref에서)") | `'YS'` 또는 `'BYS'` | 달력 연초 |
| [`BYearEnd`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BYearEnd.html#pandas.tseries.offsets.BYearEnd "(pandasref에서)") | `'BYE'` | 영업 연말 |
| [`BYearBegin`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BYearBegin.html#pandas.tseries.offsets.BYearBegin "(pandasref에서)") | `'BYS'` | 영업 연초 |
| [`FY5253`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.FY5253.html#pandas.tseries.offsets.FY5253 "(pandasref에서)") | `'RE'` | 소매(52-53주) 연도 |
| [`Easter`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Easter.html#pandas.tseries.offsets.Easter "(pandasref에서)") | 없음 | 부활절 휴일 |
| [`BusinessHour`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessHour.html#pandas.tseries.offsets.BusinessHour "(pandasref에서)") | `'bh'` | 영업시간 |
| [`CustomBusinessHour`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.CustomBusinessHour.html#pandas.tseries.offsets.CustomBusinessHour "(pandasref에서)") | `'cbh'` | 사용자 지정 영업시간 |
| [`Day`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Day.html#pandas.tseries.offsets.Day "(pandasref에서)") | `'D'` | 달력상의 하루 |
| [`Hour`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Hour.html#pandas.tseries.offsets.Hour "(pandasref에서)") | `'h'` | 한 시간 |
| [`Minute`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Minute.html#pandas.tseries.offsets.Minute "(pandasref에서)") | `'min'` | 1분 |
| [`Second`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Second.html#pandas.tseries.offsets.Second "(pandasref에서)") | `'s'` | 1초 |
| [`Milli`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Milli.html#pandas.tseries.offsets.Milli "(pandasref에서)") | `'ms'` | 1밀리초 |
| [`Micro`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Micro.html#pandas.tseries.offsets.Micro "(pandasref에서)") | `'us'` | 1마이크로초 |
| [`Nano`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.Nano.html#pandas.tseries.offsets.Nano "(pandasref에서)") | `'ns'` | 1나노초 |

`DateOffsets`에는 추가로 날짜를 오프셋 기준으로 유효한 오프셋 날짜까지 각각 앞이나 뒤로 이동하는 `rollforward()`와 `rollback()` 메서드가 있습니다. 예를 들어 영업 오프셋은 평일에 대해 동작하므로 주말(토요일과 일요일)에 해당하는 날짜를 월요일로 앞으로 이동합니다.

```ipython
In [183]: ts = pd.Timestamp("2018-01-06 00:00:00")

In [184]: ts.day_name()
Out[184]: 'Saturday'

# BusinessHour's valid offset dates are Monday through Friday
In [185]: offset = pd.offsets.BusinessHour(start="09:00")

# Bring the date to the closest offset date (Monday)
In [186]: offset.rollforward(ts)
Out[186]: Timestamp('2018-01-08 09:00:00')

# Date is brought to the closest offset date first and then the hour is added
In [187]: ts + offset
Out[187]: Timestamp('2018-01-08 10:00:00')
```

두 메서드 모두 *조건부로* 이동합니다. 이미 유효한 오프셋 날짜인 날짜는 바뀌지 않고 반환되므로, 이 경우 `rollforward()`와 `rollback()`은 같은 답을 냅니다. 날짜가 이미 유효한지 확인하려면 `is_on_offset()`을 사용하고, 조건 없이 이동하려면 오프셋을 더하거나 빼세요.

```ipython
# The last business day of July 2021, so already a valid BMonthEnd date
In [188]: ts = pd.Timestamp("2021-07-30")

In [189]: offset = pd.offsets.BMonthEnd()

In [190]: offset.is_on_offset(ts)
Out[190]: True

In [191]: offset.rollback(ts)
Out[191]: Timestamp('2021-07-30 00:00:00')

In [192]: offset.rollforward(ts)
Out[192]: Timestamp('2021-07-30 00:00:00')

# Subtract the offset to always move to the previous business month end
In [193]: ts - offset
Out[193]: Timestamp('2021-06-30 00:00:00')
```

이 연산들은 기본적으로 시간(시, 분 등) 정보를 보존합니다. 시간을 자정으로 재설정하려면 (연산에 시간 정보를 포함할지에 따라) 연산을 적용하기 전이나 후에 `normalize()`를 사용하세요.

```ipython
In [194]: ts = pd.Timestamp("2014-01-01 09:00")

In [195]: day = pd.offsets.Day()

In [196]: day + ts
Out[196]: Timestamp('2014-01-02 09:00:00')

In [197]: (day + ts).normalize()
Out[197]: Timestamp('2014-01-02 00:00:00')

In [198]: ts = pd.Timestamp("2014-01-01 22:00")

In [199]: hour = pd.offsets.Hour()

In [200]: hour + ts
Out[200]: Timestamp('2014-01-01 23:00:00')

In [201]: (hour + ts).normalize()
Out[201]: Timestamp('2014-01-01 00:00:00')

In [202]: (hour + pd.Timestamp("2014-01-01 23:30")).normalize()
Out[202]: Timestamp('2014-01-02 00:00:00')
```

### 매개변수가 있는 오프셋

일부 오프셋은 만들 때 “매개변수화”하여 서로 다른 동작을 하게 할 수 있습니다. 예를 들어 주별 데이터를 생성하는 `Week` 오프셋은 `weekday` 매개변수를 받으며, 이를 사용하면 생성된 날짜가 항상 특정 요일에 놓입니다.

```ipython
In [203]: d = datetime.datetime(2008, 8, 18, 9, 0)

In [204]: d
Out[204]: datetime.datetime(2008, 8, 18, 9, 0)

In [205]: d + pd.offsets.Week()
Out[205]: Timestamp('2008-08-25 09:00:00')

In [206]: d + pd.offsets.Week(weekday=4)
Out[206]: Timestamp('2008-08-22 09:00:00')

In [207]: (d + pd.offsets.Week(weekday=4)).weekday()
Out[207]: 4

In [208]: d - pd.offsets.Week()
Out[208]: Timestamp('2008-08-11 09:00:00')
```

`normalize` 옵션은 덧셈과 뺄셈에 효과가 있습니다.

```ipython
In [209]: d + pd.offsets.Week(normalize=True)
Out[209]: Timestamp('2008-08-25 00:00:00')

In [210]: d - pd.offsets.Week(normalize=True)
Out[210]: Timestamp('2008-08-11 00:00:00')
```

또 다른 예는 특정 끝 달로 `YearEnd`를 매개변수화하는 것입니다.

```ipython
In [211]: d + pd.offsets.YearEnd()
Out[211]: Timestamp('2008-12-31 09:00:00')

In [212]: d + pd.offsets.YearEnd(month=6)
Out[212]: Timestamp('2009-06-30 09:00:00')
```

### `Series` / `DatetimeIndex`에 오프셋 사용하기

오프셋은 `Series`나 `DatetimeIndex`와 함께 사용해 각 요소에 오프셋을 적용할 수 있습니다.

```ipython
In [213]: rng = pd.date_range("2012-01-01", "2012-01-03")

In [214]: s = pd.Series(rng)

In [215]: rng
Out[215]: 
DatetimeIndex(['2012-01-01', '2012-01-02', '2012-01-03'],
              dtype='datetime64[us]', freq='D')

In [216]: rng + pd.DateOffset(months=2)
Out[216]: 
DatetimeIndex(['2012-03-01', '2012-03-02', '2012-03-03'],
              dtype='datetime64[us]', freq=None)

In [217]: s + pd.DateOffset(months=2)
Out[217]: 
0   2012-03-01
1   2012-03-02
2   2012-03-03
dtype: datetime64[us]

In [218]: s - pd.DateOffset(months=2)
Out[218]: 
0   2011-11-01
1   2011-11-02
2   2011-11-03
dtype: datetime64[us]
```

오프셋 클래스가 `Timedelta`에 직접 대응하면(`Hour`, `Minute`, `Second`, `Micro`, `Milli`, `Nano`) `Timedelta`와 정확히 똑같이 사용할 수 있습니다. 더 많은 예제는 [Timedelta 섹션](timedeltas.md#timedeltas-operations)을 참고하세요.

```ipython
In [219]: s - pd.offsets.Day(2)
Out[219]: 
0   2011-12-30
1   2011-12-31
2   2012-01-01
dtype: datetime64[us]

In [220]: td = s - pd.Series(pd.date_range("2011-12-29", "2011-12-31"))

In [221]: td
Out[221]: 
0   3 days
1   3 days
2   3 days
dtype: timedelta64[us]

In [222]: td + pd.offsets.Minute(15)
Out[222]: 
0   3 days 00:15:00
1   3 days 00:15:00
2   3 days 00:15:00
dtype: timedelta64[us]
```

일부 오프셋(예: `BQuarterEnd`)에는 벡터화된 구현이 없다는 점에 유의하세요. 여전히 사용할 수 있지만 계산이 상당히 느릴 수 있으며 `PerformanceWarning`이 표시됩니다

```ipython
In [223]: rng + pd.offsets.BQuarterEnd()
Out[223]: 
DatetimeIndex(['2012-03-30', '2012-03-30', '2012-03-30'],
              dtype='datetime64[us]', freq=None)
```

### 사용자 지정 영업일

`CDay` 또는 `CustomBusinessDay` 클래스는 현지 휴일과 현지 주말 관례를 고려하는 사용자 지정 영업일 달력을 만드는 데 사용할 수 있는, 매개변수가 있는 `BusinessDay` 클래스를 제공합니다.

흥미로운 예로 금요일과 토요일이 주말인 이집트를 살펴봅시다.

```ipython
In [224]: weekmask_egypt = "Sun Mon Tue Wed Thu"

# They also observe International Workers' Day so let's
# add that for a couple of years
In [225]: holidays = [
   .....:     "2012-05-01",
   .....:     datetime.datetime(2013, 5, 1),
   .....:     np.datetime64("2014-05-01"),
   .....: ]
   .....: 

In [226]: bday_egypt = pd.offsets.CustomBusinessDay(
   .....:     holidays=holidays,
   .....:     weekmask=weekmask_egypt,
   .....: )
   .....: 

In [227]: dt = datetime.datetime(2013, 4, 30)

In [228]: dt + 2 * bday_egypt
Out[228]: Timestamp('2013-05-05 00:00:00')
```

요일 이름에 대응시켜 봅시다.

```ipython
In [229]: dts = pd.date_range(dt, periods=5, freq=bday_egypt)

In [230]: pd.Series(dts.day_of_week, dts).map(pd.Series("Mon Tue Wed Thu Fri Sat Sun".split()))
Out[230]: 
2013-04-30    Tue
2013-05-02    Thu
2013-05-05    Sun
2013-05-06    Mon
2013-05-07    Tue
Freq: C, dtype: str
```

휴일 목록을 제공하는 데 휴일 달력을 사용할 수 있습니다. 자세한 내용은 [휴일 달력](#timeseries-holiday) 섹션을 참고하세요.

```ipython
In [231]: from pandas.tseries.holiday import USFederalHolidayCalendar

In [232]: bday_us = pd.offsets.CustomBusinessDay(calendar=USFederalHolidayCalendar())

# Friday before MLK Day
In [233]: dt = datetime.datetime(2014, 1, 17)

# Tuesday after MLK Day (Monday is skipped because it's a holiday)
In [234]: dt + bday_us
Out[234]: Timestamp('2014-01-21 00:00:00')
```

특정 휴일 달력을 따르는 월별 오프셋은 일반적인 방법으로 정의할 수 있습니다.

```ipython
In [235]: bmth_us = pd.offsets.CustomBusinessMonthBegin(calendar=USFederalHolidayCalendar())

# Skip new years
In [236]: dt = datetime.datetime(2013, 12, 17)

In [237]: dt + bmth_us
Out[237]: Timestamp('2014-01-02 00:00:00')

# Define date index with custom offset
In [238]: pd.date_range(start="20100101", end="20120101", freq=bmth_us)
Out[238]: 
DatetimeIndex(['2010-01-04', '2010-02-01', '2010-03-01', '2010-04-01',
               '2010-05-03', '2010-06-01', '2010-07-01', '2010-08-02',
               '2010-09-01', '2010-10-01', '2010-11-01', '2010-12-01',
               '2011-01-03', '2011-02-01', '2011-03-01', '2011-04-01',
               '2011-05-02', '2011-06-01', '2011-07-01', '2011-08-01',
               '2011-09-01', '2011-10-03', '2011-11-01', '2011-12-01'],
              dtype='datetime64[us]', freq='CBMS')
```

참고

빈도 문자열 ‘C’는 CustomBusinessDay DateOffset이 사용됨을 나타냅니다. CustomBusinessDay는 매개변수화된 타입이므로 CustomBusinessDay 인스턴스들이 서로 다를 수 있으며, 이는 ‘C’ 빈도 문자열로는 감지할 수 없다는 점에 유의하는 것이 중요합니다. 따라서 애플리케이션 안에서 ‘C’ 빈도 문자열을 일관되게 사용하는 것은 사용자의 책임입니다.

### 영업시간

`BusinessHour` 클래스는 `BusinessDay`에 대한 영업시간 표현을 제공하며, 특정 시작 시간과 종료 시간을 사용할 수 있게 합니다.

기본적으로 `BusinessHour`는 9:00 - 17:00을 영업시간으로 사용합니다. `BusinessHour`를 더하면 `Timestamp`가 시간 단위 빈도로 증가합니다. 대상 `Timestamp`가 영업시간을 벗어나면 다음 영업시간으로 이동한 다음 증가시킵니다. 결과가 영업시간의 끝을 넘으면 나머지 시간은 다음 영업일에 더해집니다.

```ipython
In [239]: bh = pd.offsets.BusinessHour()

In [240]: bh
Out[240]: <BusinessHour: bh=09:00-17:00>

# 2014-08-01 is Friday
In [241]: pd.Timestamp("2014-08-01 10:00").weekday()
Out[241]: 4

In [242]: pd.Timestamp("2014-08-01 10:00") + bh
Out[242]: Timestamp('2014-08-01 11:00:00')

# Below example is the same as: pd.Timestamp('2014-08-01 09:00') + bh
In [243]: pd.Timestamp("2014-08-01 08:00") + bh
Out[243]: Timestamp('2014-08-01 10:00:00')

# If the results is on the end time, move to the next business day
In [244]: pd.Timestamp("2014-08-01 16:00") + bh
Out[244]: Timestamp('2014-08-04 09:00:00')

# Remainings are added to the next day
In [245]: pd.Timestamp("2014-08-01 16:30") + bh
Out[245]: Timestamp('2014-08-04 09:30:00')

# Adding 2 business hours
In [246]: pd.Timestamp("2014-08-01 10:00") + pd.offsets.BusinessHour(2)
Out[246]: Timestamp('2014-08-01 12:00:00')

# Subtracting 3 business hours
In [247]: pd.Timestamp("2014-08-01 10:00") + pd.offsets.BusinessHour(-3)
Out[247]: Timestamp('2014-07-31 15:00:00')
```

`start`와 `end` 시간을 키워드로 지정할 수도 있습니다. 인수는 `hour:minute` 표현의 `str`이거나 `datetime.time` 인스턴스여야 합니다. 영업시간에 초, 마이크로초, 나노초를 지정하면 `ValueError`가 발생합니다.

```ipython
In [248]: bh = pd.offsets.BusinessHour(start="11:00", end=datetime.time(20, 0))

In [249]: bh
Out[249]: <BusinessHour: bh=11:00-20:00>

In [250]: pd.Timestamp("2014-08-01 13:00") + bh
Out[250]: Timestamp('2014-08-01 14:00:00')

In [251]: pd.Timestamp("2014-08-01 09:00") + bh
Out[251]: Timestamp('2014-08-01 12:00:00')

In [252]: pd.Timestamp("2014-08-01 18:00") + bh
Out[252]: Timestamp('2014-08-01 19:00:00')
```

`end`보다 늦은 `start` 시간을 전달하면 자정을 넘기는 영업시간을 나타냅니다. 이 경우 영업시간은 자정을 넘어 다음 날과 겹칩니다. 유효한 영업시간은 유효한 `BusinessDay`에서 시작했는지로 구별됩니다.

```ipython
In [253]: bh = pd.offsets.BusinessHour(start="17:00", end="09:00")

In [254]: bh
Out[254]: <BusinessHour: bh=17:00-09:00>

In [255]: pd.Timestamp("2014-08-01 17:00") + bh
Out[255]: Timestamp('2014-08-01 18:00:00')

In [256]: pd.Timestamp("2014-08-01 23:00") + bh
Out[256]: Timestamp('2014-08-02 00:00:00')

# Although 2014-08-02 is Saturday,
# it is valid because it starts from 08-01 (Friday).
In [257]: pd.Timestamp("2014-08-02 04:00") + bh
Out[257]: Timestamp('2014-08-02 05:00:00')

# Although 2014-08-04 is Monday,
# it is out of business hours because it starts from 08-03 (Sunday).
In [258]: pd.Timestamp("2014-08-04 04:00") + bh
Out[258]: Timestamp('2014-08-04 18:00:00')
```

영업시간을 벗어난 시간에 `BusinessHour.rollforward`와 `rollback`을 적용하면 다음 영업시간의 시작이나 전날의 끝이 됩니다. 다른 오프셋과 달리 `BusinessHour.rollforward`는 정의상 `apply`와 다른 결과를 출력할 수 있습니다.

이는 하루의 영업시간 끝이 다음 날의 영업시간 시작과 같기 때문입니다. 예를 들어 기본 영업시간(9:00 - 17:00)에서는 `2014-08-01 17:00`과 `2014-08-04 09:00` 사이에 간격이 없습니다(0분).

```ipython
# This adjusts a Timestamp to business hour edge
In [259]: pd.offsets.BusinessHour().rollback(pd.Timestamp("2014-08-02 15:00"))
Out[259]: Timestamp('2014-08-01 17:00:00')

In [260]: pd.offsets.BusinessHour().rollforward(pd.Timestamp("2014-08-02 15:00"))
Out[260]: Timestamp('2014-08-04 09:00:00')

# It is the same as BusinessHour() + pd.Timestamp('2014-08-01 17:00').
# And it is the same as BusinessHour() + pd.Timestamp('2014-08-04 09:00')
In [261]: pd.offsets.BusinessHour() + pd.Timestamp("2014-08-02 15:00")
Out[261]: Timestamp('2014-08-04 10:00:00')

# BusinessDay results (for reference)
In [262]: pd.offsets.BusinessHour().rollforward(pd.Timestamp("2014-08-02"))
Out[262]: Timestamp('2014-08-04 09:00:00')

# It is the same as BusinessDay() + pd.Timestamp('2014-08-01')
# The result is the same as rollworward because BusinessDay never overlap.
In [263]: pd.offsets.BusinessHour() + pd.Timestamp("2014-08-02")
Out[263]: Timestamp('2014-08-04 10:00:00')
```

`BusinessHour`는 토요일과 일요일을 휴일로 간주합니다. 임의의 휴일을 사용하려면 다음 하위 섹션에서 설명하는 `CustomBusinessHour` 오프셋을 사용할 수 있습니다.

### 사용자 지정 영업시간

`CustomBusinessHour`는 `BusinessHour`와 `CustomBusinessDay`를 섞은 것으로, 임의의 휴일을 지정할 수 있습니다. `CustomBusinessHour`는 지정한 사용자 지정 휴일을 건너뛴다는 점을 제외하면 `BusinessHour`와 똑같이 동작합니다.

```ipython
In [264]: from pandas.tseries.holiday import USFederalHolidayCalendar

In [265]: bhour_us = pd.offsets.CustomBusinessHour(calendar=USFederalHolidayCalendar())

# Friday before MLK Day
In [266]: dt = datetime.datetime(2014, 1, 17, 15)

In [267]: dt + bhour_us
Out[267]: Timestamp('2014-01-17 16:00:00')

# Tuesday after MLK Day (Monday is skipped because it's a holiday)
In [268]: dt + bhour_us * 2
Out[268]: Timestamp('2014-01-21 09:00:00')
```

`BusinessHour`와 `CustomBusinessDay` 중 어느 쪽이든 지원하는 키워드 인수를 사용할 수 있습니다.

```ipython
In [269]: bhour_mon = pd.offsets.CustomBusinessHour(start="10:00", weekmask="Tue Wed Thu Fri")

# Monday is skipped because it's a holiday, business hour starts from 10:00
In [270]: dt + bhour_mon * 2
Out[270]: Timestamp('2014-01-21 10:00:00')
```

### 오프셋 별칭

유용하고 일반적인 시계열 빈도에는 여러 문자열 별칭이 주어져 있습니다. 이 별칭들을 *오프셋 별칭*이라고 부르겠습니다.

| 별칭 | 설명 |
| --- | --- |
| B | 영업일 빈도 |
| C | 사용자 지정 영업일 빈도 |
| D | 달력일 빈도 |
| W | 주별 빈도(기본적으로 일요일에 고정됨, 즉 W-SUN) |
| ME | 월말 빈도 |
| SME | 반월 말 빈도(15일과 월말) |
| BME | 영업 월말 빈도 |
| CBME | 사용자 지정 영업 월말 빈도 |
| MS | 월초 빈도 |
| SMS | 반월 초 빈도(1일과 15일) |
| BMS | 영업 월초 빈도 |
| CBMS | 사용자 지정 영업 월초 빈도 |
| QE | 분기 말 빈도 |
| BQE | 영업 분기 말 빈도 |
| QS | 분기 초 빈도 |
| BQS | 영업 분기 초 빈도 |
| YE | 연말 빈도 |
| BYE | 영업 연말 빈도 |
| YS | 연초 빈도 |
| BYS | 영업 연초 빈도 |
| h | 시간별 빈도 |
| bh | 영업시간 빈도 |
| cbh | 사용자 지정 영업시간 빈도 |
| min | 분별 빈도 |
| s | 초별 빈도 |
| ms | 밀리초 |
| us | 마이크로초 |
| ns | 나노초 |

참고

> 위의 오프셋 별칭을 사용할 때 [`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)"), [`bdate_range()`](https://pandas.pydata.org/docs/reference/api/pandas.bdate_range.html#pandas.bdate_range "(pandasref에서)") 같은 함수는 `start_date`와 `end_date`로 정의된 구간에 있는 타임스탬프만 반환한다는 점에 유의해야 합니다. `start_date`가 빈도에 해당하지 않으면 반환되는 타임스탬프는 다음 유효한 타임스탬프에서 시작하고, `end_date`도 마찬가지로 반환되는 타임스탬프는 이전 유효한 타임스탬프에서 끝납니다.

예를 들어 오프셋 `MS`의 경우 `start_date`가 그 달의 첫째 날이 아니면 반환되는 타임스탬프는 다음 달의 첫째 날부터 시작합니다. `end_date`가 달의 첫째 날이 아니면 마지막으로 반환되는 타임스탬프는 해당 달의 첫째 날입니다.

```ipython
In [271]: dates_lst_1 = pd.date_range("2020-01-06", "2020-04-03", freq="MS")

In [272]: dates_lst_1
Out[272]: 
DatetimeIndex(['2020-02-01', '2020-03-01', '2020-04-01'],
              dtype='datetime64[us]', freq='MS')

In [273]: dates_lst_2 = pd.date_range("2020-01-01", "2020-04-01", freq="MS")

In [274]: dates_lst_2
Out[274]: 
DatetimeIndex(['2020-01-01', '2020-02-01', '2020-03-01', '2020-04-01'],
              dtype='datetime64[us]', freq='MS')
```

위 예제에서 [`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)")와 [`bdate_range()`](https://pandas.pydata.org/docs/reference/api/pandas.bdate_range.html#pandas.bdate_range "(pandasref에서)")가 `start_date`와 `end_date` 사이의 유효한 타임스탬프만 반환한다는 것을 알 수 있습니다. 이들이 주어진 빈도에 유효한 타임스탬프가 아니면 `start_date`는 다음 값으로(`end_date`는 이전 값으로) 이동합니다

### 기간 별칭

유용하고 일반적인 시계열 빈도에는 여러 문자열 별칭이 주어져 있습니다. 이 별칭들을 *기간 별칭*이라고 부르겠습니다.

| 별칭 | 설명 |
| --- | --- |
| B | 영업일 빈도 |
| D | 달력일 빈도 |
| W | 주별 빈도(기본적으로 일요일에 고정됨, 즉 W-SUN) |
| M | 월별 빈도 |
| Q | 분기별 빈도 |
| Y | 연별 빈도 |
| h | 시간별 빈도 |
| min | 분별 빈도 |
| s | 초별 빈도 |
| ms | 밀리초 |
| us | 마이크로초 |
| ns | 나노초 |

### 별칭 결합하기

앞에서 보았듯이 대부분의 함수에서 별칭과 오프셋 인스턴스는 서로 바꿔 쓸 수 있습니다.

```ipython
In [275]: pd.date_range(start, periods=5, freq="B")
Out[275]: 
DatetimeIndex(['2011-01-03', '2011-01-04', '2011-01-05', '2011-01-06',
               '2011-01-07'],
              dtype='datetime64[us]', freq='B')

In [276]: pd.date_range(start, periods=5, freq=pd.offsets.BDay())
Out[276]: 
DatetimeIndex(['2011-01-03', '2011-01-04', '2011-01-05', '2011-01-06',
               '2011-01-07'],
              dtype='datetime64[us]', freq='B')
```

일 오프셋과 하루 안의 오프셋을 함께 결합할 수 있습니다.

```ipython
In [277]: pd.date_range(start, periods=10, freq="2h20min")
Out[277]: 
DatetimeIndex(['2011-01-01 00:00:00', '2011-01-01 02:20:00',
               '2011-01-01 04:40:00', '2011-01-01 07:00:00',
               '2011-01-01 09:20:00', '2011-01-01 11:40:00',
               '2011-01-01 14:00:00', '2011-01-01 16:20:00',
               '2011-01-01 18:40:00', '2011-01-01 21:00:00'],
              dtype='datetime64[us]', freq='140min')

In [278]: pd.date_range(start, periods=10, freq="1D10us")
Out[278]: 
DatetimeIndex([       '2011-01-01 00:00:00', '2011-01-02 00:00:00.000010',
               '2011-01-03 00:00:00.000020', '2011-01-04 00:00:00.000030',
               '2011-01-05 00:00:00.000040', '2011-01-06 00:00:00.000050',
               '2011-01-07 00:00:00.000060', '2011-01-08 00:00:00.000070',
               '2011-01-09 00:00:00.000080', '2011-01-10 00:00:00.000090'],
              dtype='datetime64[us]', freq='86400000010us')
```

### 고정 오프셋

일부 빈도에는 고정 접미사를 지정할 수 있습니다.

| 별칭 | 설명 |
| --- | --- |
| W-SUN | 주별 빈도, 한 주가 일요일에 끝남. ‘W’와 같음 |
| W-MON | 주별 빈도, 한 주가 월요일에 끝남 |
| W-TUE | 주별 빈도, 한 주가 화요일에 끝남 |
| W-WED | 주별 빈도, 한 주가 수요일에 끝남 |
| W-THU | 주별 빈도, 한 주가 목요일에 끝남 |
| W-FRI | 주별 빈도, 한 주가 금요일에 끝남 |
| W-SAT | 주별 빈도, 한 주가 토요일에 끝남 |
| (B)QE-DEC | 분기별 빈도, 한 해가 12월에 끝남. ‘QE’와 같음 |
| (B)QE-JAN | 분기별 빈도, 한 해가 1월에 끝남 |
| (B)QE-FEB | 분기별 빈도, 한 해가 2월에 끝남 |
| (B)QE-MAR | 분기별 빈도, 한 해가 3월에 끝남 |
| (B)QE-APR | 분기별 빈도, 한 해가 4월에 끝남 |
| (B)QE-MAY | 분기별 빈도, 한 해가 5월에 끝남 |
| (B)QE-JUN | 분기별 빈도, 한 해가 6월에 끝남 |
| (B)QE-JUL | 분기별 빈도, 한 해가 7월에 끝남 |
| (B)QE-AUG | 분기별 빈도, 한 해가 8월에 끝남 |
| (B)QE-SEP | 분기별 빈도, 한 해가 9월에 끝남 |
| (B)QE-OCT | 분기별 빈도, 한 해가 10월에 끝남 |
| (B)QE-NOV | 분기별 빈도, 한 해가 11월에 끝남 |
| (B)QS-JAN | 분기별 빈도, 한 해가 1월에 시작함. ‘QS’와 같음 |
| (B)QS-FEB | 분기별 빈도, 한 해가 2월에 시작함 |
| (B)QS-MAR | 분기별 빈도, 한 해가 3월에 시작함 |
| (B)QS-APR | 분기별 빈도, 한 해가 4월에 시작함 |
| (B)QS-MAY | 분기별 빈도, 한 해가 5월에 시작함 |
| (B)QS-JUN | 분기별 빈도, 한 해가 6월에 시작함 |
| (B)QS-JUL | 분기별 빈도, 한 해가 7월에 시작함 |
| (B)QS-AUG | 분기별 빈도, 한 해가 8월에 시작함 |
| (B)QS-SEP | 분기별 빈도, 한 해가 9월에 시작함 |
| (B)QS-OCT | 분기별 빈도, 한 해가 10월에 시작함 |
| (B)QS-NOV | 분기별 빈도, 한 해가 11월에 시작함 |
| (B)QS-DEC | 분기별 빈도, 한 해가 12월에 시작함 |
| (B)YE-DEC | 연별 빈도, 12월 말에 고정됨. ‘YE’와 같음 |
| (B)YE-JAN | 연별 빈도, 1월 말에 고정됨 |
| (B)YE-FEB | 연별 빈도, 2월 말에 고정됨 |
| (B)YE-MAR | 연별 빈도, 3월 말에 고정됨 |
| (B)YE-APR | 연별 빈도, 4월 말에 고정됨 |
| (B)YE-MAY | 연별 빈도, 5월 말에 고정됨 |
| (B)YE-JUN | 연별 빈도, 6월 말에 고정됨 |
| (B)YE-JUL | 연별 빈도, 7월 말에 고정됨 |
| (B)YE-AUG | 연별 빈도, 8월 말에 고정됨 |
| (B)YE-SEP | 연별 빈도, 9월 말에 고정됨 |
| (B)YE-OCT | 연별 빈도, 10월 말에 고정됨 |
| (B)YE-NOV | 연별 빈도, 11월 말에 고정됨 |
| (B)YS-JAN | 연별 빈도, 1월 초에 고정됨. ‘YS’와 같음 |
| (B)YS-FEB | 연별 빈도, 2월 초에 고정됨 |
| (B)YS-MAR | 연별 빈도, 3월 초에 고정됨 |
| (B)YS-APR | 연별 빈도, 4월 초에 고정됨 |
| (B)YS-MAY | 연별 빈도, 5월 초에 고정됨 |
| (B)YS-JUN | 연별 빈도, 6월 초에 고정됨 |
| (B)YS-JUL | 연별 빈도, 7월 초에 고정됨 |
| (B)YS-AUG | 연별 빈도, 8월 초에 고정됨 |
| (B)YS-SEP | 연별 빈도, 9월 초에 고정됨 |
| (B)YS-OCT | 연별 빈도, 10월 초에 고정됨 |
| (B)YS-NOV | 연별 빈도, 11월 초에 고정됨 |
| (B)YS-DEC | 연별 빈도, 12월 초에 고정됨 |

이들은 `date_range`, `bdate_range`, `DatetimeIndex` 생성자, 그리고 pandas의 다른 여러 시계열 관련 함수의 인수로 사용할 수 있습니다.

임의의 날짜부터 1년마다 같은 고정되지 않은 달력 간격에는 `freq=pd.DateOffset(years=1)`처럼 `DateOffset`을 전달하세요.

### 고정 오프셋의 의미

특정 빈도의 시작이나 끝에 고정된 오프셋(`MonthEnd`, `MonthBegin`, `WeekEnd` 등)에는 앞이나 뒤로 이동할 때 다음 규칙이 적용됩니다.

`n`이 0이 아닐 때 주어진 날짜가 고정점에 있지 않으면, 다음(이전) 고정점으로 맞춰진 뒤 앞이나 뒤로 `|n|-1` 단계 더 이동합니다.

```ipython
In [279]: pd.Timestamp("2014-01-02") + pd.offsets.MonthBegin(n=1)
Out[279]: Timestamp('2014-02-01 00:00:00')

In [280]: pd.Timestamp("2014-01-02") + pd.offsets.MonthEnd(n=1)
Out[280]: Timestamp('2014-01-31 00:00:00')

In [281]: pd.Timestamp("2014-01-02") - pd.offsets.MonthBegin(n=1)
Out[281]: Timestamp('2014-01-01 00:00:00')

In [282]: pd.Timestamp("2014-01-02") - pd.offsets.MonthEnd(n=1)
Out[282]: Timestamp('2013-12-31 00:00:00')

In [283]: pd.Timestamp("2014-01-02") + pd.offsets.MonthBegin(n=4)
Out[283]: Timestamp('2014-05-01 00:00:00')

In [284]: pd.Timestamp("2014-01-02") - pd.offsets.MonthBegin(n=4)
Out[284]: Timestamp('2013-10-01 00:00:00')
```

주어진 날짜가 고정점에 *있으면* 앞이나 뒤로 `|n|`개 지점만큼 이동합니다.

```ipython
In [285]: pd.Timestamp("2014-01-01") + pd.offsets.MonthBegin(n=1)
Out[285]: Timestamp('2014-02-01 00:00:00')

In [286]: pd.Timestamp("2014-01-31") + pd.offsets.MonthEnd(n=1)
Out[286]: Timestamp('2014-02-28 00:00:00')

In [287]: pd.Timestamp("2014-01-01") - pd.offsets.MonthBegin(n=1)
Out[287]: Timestamp('2013-12-01 00:00:00')

In [288]: pd.Timestamp("2014-01-31") - pd.offsets.MonthEnd(n=1)
Out[288]: Timestamp('2013-12-31 00:00:00')

In [289]: pd.Timestamp("2014-01-01") + pd.offsets.MonthBegin(n=4)
Out[289]: Timestamp('2014-05-01 00:00:00')

In [290]: pd.Timestamp("2014-01-31") - pd.offsets.MonthBegin(n=4)
Out[290]: Timestamp('2013-10-01 00:00:00')
```

`n=0`인 경우 날짜가 고정점에 있으면 이동하지 않고, 그렇지 않으면 다음 고정점으로 앞으로 이동합니다.

```ipython
In [291]: pd.Timestamp("2014-01-02") + pd.offsets.MonthBegin(n=0)
Out[291]: Timestamp('2014-02-01 00:00:00')

In [292]: pd.Timestamp("2014-01-02") + pd.offsets.MonthEnd(n=0)
Out[292]: Timestamp('2014-01-31 00:00:00')

In [293]: pd.Timestamp("2014-01-01") + pd.offsets.MonthBegin(n=0)
Out[293]: Timestamp('2014-01-01 00:00:00')

In [294]: pd.Timestamp("2014-01-31") + pd.offsets.MonthEnd(n=0)
Out[294]: Timestamp('2014-01-31 00:00:00')
```

### 휴일 / 휴일 달력

휴일과 달력은 `CustomBusinessDay`나 미리 정의된 휴일 집합이 필요한 다른 분석에 사용할 휴일 규칙을 정의하는 간단한 방법을 제공합니다. `AbstractHolidayCalendar` 클래스는 휴일 목록을 반환하는 데 필요한 모든 메서드를 제공하며, 특정 휴일 달력 클래스에는 `rules`만 정의하면 됩니다. 또한 `start_date`와 `end_date` 클래스 어트리뷰트는 휴일을 생성할 날짜 범위를 결정합니다. 범위를 모든 달력 서브클래스에 적용하려면 `AbstractHolidayCalendar` 클래스에서 이를 덮어써야 합니다. `USFederalHolidayCalendar`는 현재 존재하는 유일한 달력이며, 주로 다른 달력을 개발하기 위한 예제 역할을 합니다.

고정된 날짜에 있는 휴일(예: 미국 메모리얼 데이나 7월 4일)의 경우, 휴일이 주말이나 다른 비준수일에 해당하면 준수 규칙이 그 휴일을 언제 지킬지 결정합니다. 정의된 준수 규칙은 다음과 같습니다.

| 규칙 | 설명 |
| --- | --- |
| next_workday | 다음 평일로 이동하며, 항상 적어도 하루 앞으로 감 |
| previous_workday | 이전 평일로 이동하며, 항상 적어도 하루 뒤로 감 |
| nearest_workday | 토요일은 금요일로, 일요일은 월요일로 이동 |
| before_nearest_workday | `nearest_workday`를 적용한 다음 그날 이전의 근무일로 이동 |
| after_nearest_workday | `nearest_workday`를 적용한 다음 그날 이후의 근무일로 이동 |
| sunday_to_monday | 일요일을 다음 월요일로 이동 |
| next_monday_or_tuesday | 토요일은 월요일로, 일요일/월요일은 화요일로 이동 |
| previous_friday | 토요일과 일요일을 이전 금요일로 이동 |
| next_monday | 토요일과 일요일을 다음 월요일로 이동 |
| weekend_to_monday | `next_monday`와 같음 |

휴일과 휴일 달력을 정의하는 방법의 예는 다음과 같습니다.

```ipython
In [295]: from pandas.tseries.holiday import (
   .....:     Holiday,
   .....:     USMemorialDay,
   .....:     AbstractHolidayCalendar,
   .....:     nearest_workday,
   .....:     MO,
   .....: )
   .....: 

In [296]: class ExampleCalendar(AbstractHolidayCalendar):
   .....:     rules = [
   .....:         USMemorialDay,
   .....:         Holiday("July 4th", month=7, day=4, observance=nearest_workday),
   .....:         Holiday(
   .....:             "Columbus Day",
   .....:             month=10,
   .....:             day=1,
   .....:             offset=pd.DateOffset(weekday=MO(2)),
   .....:         ),
   .....:     ]
   .....: 

In [297]: cal = ExampleCalendar()

In [298]: cal.holidays(datetime.datetime(2012, 1, 1), datetime.datetime(2012, 12, 31))
Out[298]: 
DatetimeIndex(['2012-05-28', '2012-07-04', '2012-10-08'],
              dtype='datetime64[us]', freq=None)
```

**힌트:**
  **weekday=MO(2)**는 **2 * Week(weekday=2)**와 같습니다

이 달력을 사용해 인덱스를 만들거나 오프셋 산술을 하면 주말과 휴일(즉 메모리얼 데이/7월 4일)을 건너뜁니다. 예를 들어 아래는 `ExampleCalendar`를 사용해 사용자 지정 영업일 오프셋을 정의합니다. 다른 오프셋과 마찬가지로 `DatetimeIndex`를 만드는 데 사용하거나 `datetime`이나 `Timestamp` 객체에 더할 수 있습니다.

```ipython
In [299]: pd.date_range(
   .....:     start="7/1/2012", end="7/10/2012", freq=pd.offsets.CDay(calendar=cal)
   .....: ).to_pydatetime()
   .....: 
Out[299]: 
array([datetime.datetime(2012, 7, 2, 0, 0),
       datetime.datetime(2012, 7, 3, 0, 0),
       datetime.datetime(2012, 7, 5, 0, 0),
       datetime.datetime(2012, 7, 6, 0, 0),
       datetime.datetime(2012, 7, 9, 0, 0),
       datetime.datetime(2012, 7, 10, 0, 0)], dtype=object)

In [300]: offset = pd.offsets.CustomBusinessDay(calendar=cal)

In [301]: datetime.datetime(2012, 5, 25) + offset
Out[301]: Timestamp('2012-05-29 00:00:00')

In [302]: datetime.datetime(2012, 7, 3) + offset
Out[302]: Timestamp('2012-07-05 00:00:00')

In [303]: datetime.datetime(2012, 7, 3) + 2 * offset
Out[303]: Timestamp('2012-07-06 00:00:00')

In [304]: datetime.datetime(2012, 7, 6) + offset
Out[304]: Timestamp('2012-07-09 00:00:00')
```

범위는 `AbstractHolidayCalendar`의 `start_date`와 `end_date` 클래스 어트리뷰트로 정의됩니다. 기본값은 아래와 같습니다.

```ipython
In [305]: AbstractHolidayCalendar.start_date
Out[305]: Timestamp('1970-01-01 00:00:00')

In [306]: AbstractHolidayCalendar.end_date
Out[306]: Timestamp('2200-12-31 00:00:00')
```

이 날짜들은 어트리뷰트를 datetime/Timestamp/문자열로 설정해 덮어쓸 수 있습니다.

```ipython
In [307]: AbstractHolidayCalendar.start_date = datetime.datetime(2012, 1, 1)

In [308]: AbstractHolidayCalendar.end_date = datetime.datetime(2012, 12, 31)

In [309]: cal.holidays()
Out[309]: 
DatetimeIndex(['2012-05-28', '2012-07-04', '2012-10-08'],
              dtype='datetime64[us]', freq=None)
```

모든 달력 클래스는 휴일 클래스 인스턴스를 반환하는 `get_calendar` 함수를 사용해 이름으로 접근할 수 있습니다. 가져온 모든 달력 클래스는 이 함수로 자동으로 사용할 수 있게 됩니다. 또한 `HolidayCalendarFactory`는 달력들을 조합한 달력이나 추가 규칙이 있는 달력을 만드는 쉬운 인터페이스를 제공합니다.

```ipython
In [310]: from pandas.tseries.holiday import get_calendar, HolidayCalendarFactory, USLaborDay

In [311]: cal = get_calendar("ExampleCalendar")

In [312]: cal.rules
Out[312]: 
[Holiday: Memorial Day (month=5, day=31, offset=<DateOffset: weekday=MO(-1)>),
 Holiday: July 4th (month=7, day=4, observance=<function nearest_workday at 0x7fd85d683600>),
 Holiday: Columbus Day (month=10, day=1, offset=<DateOffset: weekday=MO(+2)>)]

In [313]: new_cal = HolidayCalendarFactory("NewExampleCalendar", cal, USLaborDay)

In [314]: new_cal.rules
Out[314]: 
[Holiday: Labor Day (month=9, day=1, offset=<DateOffset: weekday=MO(+1)>),
 Holiday: Memorial Day (month=5, day=31, offset=<DateOffset: weekday=MO(-1)>),
 Holiday: July 4th (month=7, day=4, observance=<function nearest_workday at 0x7fd85d683600>),
 Holiday: Columbus Day (month=10, day=1, offset=<DateOffset: weekday=MO(+2)>)]
```

## 시계열 관련 인스턴스 메서드

### 이동 / 지연

시계열의 값을 시간상 앞뒤로 *이동*하거나 *지연*시키고 싶을 수 있습니다. 이를 위한 메서드는 모든 pandas 객체에서 사용할 수 있는 [`shift()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.shift.html#pandas.Series.shift "(pandasref에서)")입니다.

```ipython
In [315]: ts = pd.Series(range(len(rng)), index=rng)

In [316]: ts = ts[:5]

In [317]: ts.shift(1)
Out[317]: 
2012-01-01    NaN
2012-01-02    0.0
2012-01-03    1.0
Freq: D, dtype: float64
```

`shift` 메서드는 `DateOffset` 클래스나 다른 `timedelta` 유사 객체, 또는 [오프셋 별칭](#timeseries-offset-aliases)을 받을 수 있는 `freq` 인수를 받습니다.

`freq`를 지정하면 `shift` 메서드는 데이터와 인덱스의 정렬을 바꾸는 대신 인덱스의 모든 날짜를 바꿉니다.

```ipython
In [318]: ts.shift(5, freq="D")
Out[318]: 
2012-01-06    0
2012-01-07    1
2012-01-08    2
Freq: D, dtype: int64

In [319]: ts.shift(5, freq=pd.offsets.BDay())
Out[319]: 
2012-01-06    0
2012-01-09    1
2012-01-10    2
dtype: int64

In [320]: ts.shift(5, freq="BME")
Out[320]: 
2012-05-31    0
2012-05-31    1
2012-05-31    2
dtype: int64
```

`freq`를 지정하면 데이터가 다시 정렬되지 않으므로 맨 앞 항목이 더 이상 NaN이 아니라는 점에 유의하세요.

### 빈도 변환

빈도를 바꾸는 주된 함수는 [`asfreq()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.asfreq.html#pandas.Series.asfreq "(pandasref에서)") 메서드입니다. `DatetimeIndex`의 경우 이는 기본적으로 `date_range`를 생성하고 `reindex`를 호출하는 [`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")를 감싼 얇지만 편리한 래퍼입니다.

```ipython
In [321]: dr = pd.date_range("1/1/2010", periods=3, freq=3 * pd.offsets.BDay())

In [322]: ts = pd.Series(np.random.randn(3), index=dr)

In [323]: ts
Out[323]: 
2010-01-01    1.494522
2010-01-06   -0.778425
2010-01-11   -0.253355
Freq: 3B, dtype: float64

In [324]: ts.asfreq(pd.offsets.BDay())
Out[324]: 
2010-01-01    1.494522
2010-01-04         NaN
2010-01-05         NaN
2010-01-06   -0.778425
2010-01-07         NaN
2010-01-08         NaN
2010-01-11   -0.253355
Freq: B, dtype: float64
```

`asfreq`는 빈도 변환 후 생길 수 있는 빈틈에 대한 보간 방법을 지정할 수 있는 추가적인 편의를 제공합니다.

```ipython
In [325]: ts.asfreq(pd.offsets.BDay(), method="pad")
Out[325]: 
2010-01-01    1.494522
2010-01-04    1.494522
2010-01-05    1.494522
2010-01-06   -0.778425
2010-01-07   -0.778425
2010-01-08   -0.778425
2010-01-11   -0.253355
Freq: B, dtype: float64
```

### 앞/뒤 방향으로 채우기

`asfreq` 및 `reindex`와 관련된 것으로 [`fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.fillna.html#pandas.Series.fillna "(pandasref에서)")가 있으며, 이는 [결측 데이터 섹션](missing_data.md#missing-data-fillna)에 설명되어 있습니다.

### Python datetime으로 변환하기

`DatetimeIndex`는 `to_pydatetime` 메서드를 사용해 Python 네이티브 [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") 객체의 배열로 변환할 수 있습니다.

## 리샘플링

pandas에는 빈도 변환 중에 리샘플링 연산을 수행하는(예: 초별 데이터를 5분별 데이터로 변환) 간단하고 강력하며 효율적인 기능이 있습니다. 이는 금융 응용에서 매우 흔하지만 거기에 국한되지는 않습니다.

[`resample()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.resample.html#pandas.Series.resample "(pandasref에서)")은 시간 기반 groupby를 한 다음 각 그룹에 축소 메서드를 적용하는 것입니다. 몇 가지 고급 전략은 [쿡북 예제](cookbook.md#cookbook-resample)를 참고하세요.

`resample()` 메서드는 `DataFrameGroupBy` 객체에서 직접 사용할 수 있습니다. [groupby 문서](groupby.md#groupby-transform-window-resample)를 참고하세요.

### 기본 사항

```ipython
In [326]: rng = pd.date_range("1/1/2012", periods=100, freq="s")

In [327]: ts = pd.Series(np.random.randint(0, 500, len(rng)), index=rng)

In [328]: ts.resample("5Min").sum()
Out[328]: 
2012-01-01    25103
Freq: 5min, dtype: int64
```

`resample` 함수는 매우 유연하며, 빈도 변환과 리샘플링 연산을 제어하는 여러 매개변수를 지정할 수 있습니다.

`sum`, `mean`, `std`, `sem`, `max`, `min`, `median`, `first`, `last`, `ohlc`를 포함해 [GroupBy](https://pandas.pydata.org/docs/reference/groupby.html#api-groupby "(pandasref에서)")를 통해 사용할 수 있는 모든 내장 메서드를 반환된 객체의 메서드로 사용할 수 있습니다.

```ipython
In [329]: ts.resample("5Min").mean()
Out[329]: 
2012-01-01    251.03
Freq: 5min, dtype: float64

In [330]: ts.resample("5Min").ohlc()
Out[330]: 
            open  high  low  close
2012-01-01   308   460    9    205

In [331]: ts.resample("5Min").max()
Out[331]: 
2012-01-01    460
Freq: 5min, dtype: int64
```

다운샘플링의 경우 `closed`를 ‘left’나 ‘right’로 설정해 구간의 어느 쪽 끝이 닫혀 있는지 지정할 수 있습니다.

```ipython
In [332]: ts.resample("5Min", closed="right").mean()
Out[332]: 
2011-12-31 23:55:00    308.000000
2012-01-01 00:00:00    250.454545
Freq: 5min, dtype: float64

In [333]: ts.resample("5Min", closed="left").mean()
Out[333]: 
2012-01-01    251.03
Freq: 5min, dtype: float64
```

`label` 같은 매개변수는 결과 레이블을 조작하는 데 사용합니다. `label`은 결과에 구간의 시작을 레이블로 붙일지 끝을 레이블로 붙일지 지정합니다.

```ipython
In [334]: ts.resample("5Min").mean()  # by default label='left'
Out[334]: 
2012-01-01    251.03
Freq: 5min, dtype: float64

In [335]: ts.resample("5Min", label="left").mean()
Out[335]: 
2012-01-01    251.03
Freq: 5min, dtype: float64
```

경고

`label`과 `closed`의 기본값은 기본값이 모두 ‘right’인 ‘ME’, ‘YE’, ‘QE’, ‘BME’, ‘BYE’, ‘BQE’, ‘W’를 제외한 모든 빈도 오프셋에서 ‘**left**’입니다.

이로 인해 의도치 않게 앞을 내다보는 일이 생길 수 있습니다. 즉 [`BusinessDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.html#pandas.tseries.offsets.BusinessDay "(pandasref에서)") 빈도를 사용하는 다음 예제와 같이 나중 시간의 값이 이전 시간으로 당겨집니다.

```ipython
In [336]: s = pd.date_range("2000-01-01", "2000-01-05").to_series()

In [337]: s.iloc[2] = pd.NaT

In [338]: s.dt.day_name()
Out[338]: 
2000-01-01     Saturday
2000-01-02       Sunday
2000-01-03          NaN
2000-01-04      Tuesday
2000-01-05    Wednesday
Freq: D, dtype: str

# default: label='left', closed='left'
In [339]: s.resample("B").last().dt.day_name()
Out[339]: 
1999-12-31       Sunday
2000-01-03          NaN
2000-01-04      Tuesday
2000-01-05    Wednesday
Freq: B, dtype: str
```

일요일의 값이 이전 금요일로 당겨진 것에 주목하세요. 일요일의 값을 월요일로 미는 동작을 원하면 대신 다음을 사용하세요

```ipython
In [340]: s.resample("B", label="right", closed="right").last().dt.day_name()
Out[340]: 
2000-01-03       Sunday
2000-01-04      Tuesday
2000-01-05    Wednesday
2000-01-06          NaN
Freq: B, dtype: str
```

`axis` 매개변수를 0이나 1로 설정해 `DataFrame`의 지정한 축을 리샘플링할 수 있습니다.

`kind`를 ‘timestamp’나 ‘period’로 설정해 결과 인덱스를 타임스탬프 표현과 시간 범위 표현 사이에서 변환할 수 있습니다. 기본적으로 `resample`은 입력 표현을 유지합니다.

기간 데이터를 리샘플링할 때 `convention`을 ‘start’나 ‘end’로 설정할 수 있습니다(자세한 내용은 아래 참고). 이는 낮은 빈도의 기간을 높은 빈도의 기간으로 변환하는 방법을 지정합니다.

### 업샘플링

업샘플링의 경우 업샘플링하는 방법과, 만들어진 빈틈을 보간할 때의 `limit` 매개변수를 지정할 수 있습니다.

```ipython
# from secondly to every 250 milliseconds
In [341]: ts[:2].resample("250ms").asfreq()
Out[341]: 
2012-01-01 00:00:00.000    308.0
2012-01-01 00:00:00.250      NaN
2012-01-01 00:00:00.500      NaN
2012-01-01 00:00:00.750      NaN
2012-01-01 00:00:01.000    204.0
Freq: 250ms, dtype: float64

In [342]: ts[:2].resample("250ms").ffill()
Out[342]: 
2012-01-01 00:00:00.000    308
2012-01-01 00:00:00.250    308
2012-01-01 00:00:00.500    308
2012-01-01 00:00:00.750    308
2012-01-01 00:00:01.000    204
Freq: 250ms, dtype: int64

In [343]: ts[:2].resample("250ms").ffill(limit=2)
Out[343]: 
2012-01-01 00:00:00.000    308.0
2012-01-01 00:00:00.250    308.0
2012-01-01 00:00:00.500    308.0
2012-01-01 00:00:00.750      NaN
2012-01-01 00:00:01.000    204.0
Freq: 250ms, dtype: float64
```

### 희소 리샘플링

희소 시계열은 리샘플링하려는 시간의 양에 비해 점의 수가 훨씬 적은 시계열입니다. 희소 series를 단순하게 업샘플링하면 많은 중간 값이 생성될 수 있습니다. 이 값들을 채우는 방법을 사용하고 싶지 않으면(예: `fill_method`가 `None`) 중간 값은 `NaN`으로 채워집니다.

`resample`은 시간 기반 groupby이므로, 다음은 모두 `NaN`이 아닌 그룹만 효율적으로 리샘플링하는 방법입니다.

```ipython
In [344]: rng = pd.date_range("2014-1-1", periods=100, freq="D") + pd.Timedelta("1s")

In [345]: ts = pd.Series(range(100), index=rng)
```

series의 전체 범위로 리샘플링하려면 다음과 같이 합니다.

```ipython
In [346]: ts.resample("3min").sum()
Out[346]: 
2014-01-01 00:00:00     0
2014-01-01 00:03:00     0
2014-01-01 00:06:00     0
2014-01-01 00:09:00     0
2014-01-01 00:12:00     0
                       ..
2014-04-09 23:48:00     0
2014-04-09 23:51:00     0
2014-04-09 23:54:00     0
2014-04-09 23:57:00     0
2014-04-10 00:00:00    99
Freq: 3min, Length: 47521, dtype: int64
```

대신 다음과 같이 점이 있는 그룹만 리샘플링할 수 있습니다.

```ipython
In [347]: from functools import partial

In [348]: from pandas.tseries.frequencies import to_offset

In [349]: def round(t, freq):
   .....:     freq = to_offset(freq)
   .....:     td = pd.Timedelta(freq)
   .....:     return pd.Timestamp((t.value // td.value) * td.value)
   .....: 

In [350]: ts.groupby(partial(round, freq="3min")).sum()
Out[350]: 
2014-01-01     0
2014-01-02     1
2014-01-03     2
2014-01-04     3
2014-01-05     4
              ..
2014-04-06    95
2014-04-07    96
2014-04-08    97
2014-04-09    98
2014-04-10    99
Length: 100, dtype: int64
```

### 집계

`resample()` 메서드는 `pandas.api.typing.Resampler` 인스턴스를 반환합니다. [집계 API](basics.md#basics-aggregate), [groupby API](groupby.md#groupby-aggregate), [윈도우 API](window.md#window-overview)와 비슷하게 `Resampler`는 선택적으로 리샘플링할 수 있습니다.

`DataFrame`을 리샘플링할 때 기본 동작은 모든 열에 같은 함수를 적용하는 것입니다.

```ipython
In [351]: df = pd.DataFrame(
   .....:     np.random.randn(1000, 3),
   .....:     index=pd.date_range("1/1/2012", freq="s", periods=1000),
   .....:     columns=["A", "B", "C"],
   .....: )
   .....: 

In [352]: r = df.resample("3min")

In [353]: r.mean()
Out[353]: 
                            A         B         C
2012-01-01 00:00:00 -0.033823 -0.121514 -0.081447
2012-01-01 00:03:00  0.056909  0.146731 -0.024320
2012-01-01 00:06:00 -0.058837  0.047046 -0.052021
2012-01-01 00:09:00  0.063123 -0.026158 -0.066533
2012-01-01 00:12:00  0.186340 -0.003144  0.074752
2012-01-01 00:15:00 -0.085954 -0.016287 -0.050046
```

표준 getitem을 사용해 특정 열을 하나 이상 선택할 수 있습니다.

```ipython
In [354]: r["A"].mean()
Out[354]: 
2012-01-01 00:00:00   -0.033823
2012-01-01 00:03:00    0.056909
2012-01-01 00:06:00   -0.058837
2012-01-01 00:09:00    0.063123
2012-01-01 00:12:00    0.186340
2012-01-01 00:15:00   -0.085954
Freq: 3min, Name: A, dtype: float64

In [355]: r[["A", "B"]].mean()
Out[355]: 
                            A         B
2012-01-01 00:00:00 -0.033823 -0.121514
2012-01-01 00:03:00  0.056909  0.146731
2012-01-01 00:06:00 -0.058837  0.047046
2012-01-01 00:09:00  0.063123 -0.026158
2012-01-01 00:12:00  0.186340 -0.003144
2012-01-01 00:15:00 -0.085954 -0.016287
```

집계할 함수의 리스트나 딕셔너리를 전달해 `DataFrame`을 출력할 수 있습니다.

```ipython
In [356]: r["A"].agg(["sum", "mean", "std"])
Out[356]: 
                           sum      mean       std
2012-01-01 00:00:00  -6.088060 -0.033823  1.043263
2012-01-01 00:03:00  10.243678  0.056909  1.058534
2012-01-01 00:06:00 -10.590584 -0.058837  0.949264
2012-01-01 00:09:00  11.362228  0.063123  1.028096
2012-01-01 00:12:00  33.541257  0.186340  0.884586
2012-01-01 00:15:00  -8.595393 -0.085954  1.035476
```

리샘플링된 `DataFrame`에서는 각 열에 적용할 함수의 리스트를 전달할 수 있으며, 계층적 인덱스가 있는 집계 결과가 만들어집니다.

```ipython
In [357]: r.agg(["sum", "mean"])
Out[357]: 
                             A            ...          C          
                           sum      mean  ...        sum      mean
2012-01-01 00:00:00  -6.088060 -0.033823  ... -14.660515 -0.081447
2012-01-01 00:03:00  10.243678  0.056909  ...  -4.377642 -0.024320
2012-01-01 00:06:00 -10.590584 -0.058837  ...  -9.363825 -0.052021
2012-01-01 00:09:00  11.362228  0.063123  ... -11.975895 -0.066533
2012-01-01 00:12:00  33.541257  0.186340  ...  13.455299  0.074752
2012-01-01 00:15:00  -8.595393 -0.085954  ...  -5.004580 -0.050046

[6 rows x 6 columns]
```

`aggregate`에 딕셔너리를 전달하면 `DataFrame`의 열에 서로 다른 집계를 적용할 수 있습니다.

```ipython
In [358]: r.agg({"A": "sum", "B": lambda x: np.std(x, ddof=1)})
Out[358]: 
                             A         B
2012-01-01 00:00:00  -6.088060  1.001294
2012-01-01 00:03:00  10.243678  1.074597
2012-01-01 00:06:00 -10.590584  0.987309
2012-01-01 00:09:00  11.362228  0.944953
2012-01-01 00:12:00  33.541257  1.095025
2012-01-01 00:15:00  -8.595393  1.035312
```

함수 이름은 문자열일 수도 있습니다. 문자열이 유효하려면 리샘플링된 객체에 구현되어 있어야 합니다.

```ipython
In [359]: r.agg({"A": "sum", "B": "std"})
Out[359]: 
                             A         B
2012-01-01 00:00:00  -6.088060  1.001294
2012-01-01 00:03:00  10.243678  1.074597
2012-01-01 00:06:00 -10.590584  0.987309
2012-01-01 00:09:00  11.362228  0.944953
2012-01-01 00:12:00  33.541257  1.095025
2012-01-01 00:15:00  -8.595393  1.035312
```

나아가 각 열에 대해 여러 집계 함수를 따로 지정할 수도 있습니다.

```ipython
In [360]: r.agg({"A": ["sum", "std"], "B": ["mean", "std"]})
Out[360]: 
                             A                   B          
                           sum       std      mean       std
2012-01-01 00:00:00  -6.088060  1.043263 -0.121514  1.001294
2012-01-01 00:03:00  10.243678  1.058534  0.146731  1.074597
2012-01-01 00:06:00 -10.590584  0.949264  0.047046  0.987309
2012-01-01 00:09:00  11.362228  1.028096 -0.026158  0.944953
2012-01-01 00:12:00  33.541257  0.884586 -0.003144  1.095025
2012-01-01 00:15:00  -8.595393  1.035476 -0.016287  1.035312
```

`DataFrame`에 datetime 유사 인덱스가 없지만 프레임의 datetime 유사 열을 기준으로 리샘플링하고 싶다면 `on` 키워드에 그 열을 전달할 수 있습니다.

```ipython
In [361]: df = pd.DataFrame(
   .....:     {"date": pd.date_range("2015-01-01", freq="W", periods=5), "a": np.arange(5)},
   .....:     index=pd.MultiIndex.from_arrays(
   .....:         [[1, 2, 3, 4, 5], pd.date_range("2015-01-01", freq="W", periods=5)],
   .....:         names=["v", "d"],
   .....:     ),
   .....: )
   .....: 

In [362]: df
Out[362]: 
                   date  a
v d                       
1 2015-01-04 2015-01-04  0
2 2015-01-11 2015-01-11  1
3 2015-01-18 2015-01-18  2
4 2015-01-25 2015-01-25  3
5 2015-02-01 2015-02-01  4

In [363]: df.resample("MS", on="date")[["a"]].sum()
Out[363]: 
            a
date         
2015-01-01  6
2015-02-01  4
```

마찬가지로 `MultiIndex`의 datetime 유사 레벨로 리샘플링하고 싶다면 그 이름이나 위치를 `level` 키워드에 전달할 수 있습니다.

```ipython
In [364]: df.resample("MS", level="d")[["a"]].sum()
Out[364]: 
            a
d            
2015-01-01  6
2015-02-01  4
```

### 그룹 순회하기

`Resampler` 객체가 있으면 그룹화된 데이터를 순회하는 것은 매우 자연스러우며 [`itertools.groupby()`](../../python/library/itertools.md#itertools.groupby "(in Python v3.15)")와 비슷하게 동작합니다.

```ipython
In [365]: small = pd.Series(
   .....:     range(6),
   .....:     index=pd.to_datetime(
   .....:         [
   .....:             "2017-01-01T00:00:00",
   .....:             "2017-01-01T00:30:00",
   .....:             "2017-01-01T00:31:00",
   .....:             "2017-01-01T01:00:00",
   .....:             "2017-01-01T03:00:00",
   .....:             "2017-01-01T03:05:00",
   .....:         ]
   .....:     ),
   .....: )
   .....: 

In [366]: resampled = small.resample("h")

In [367]: for name, group in resampled:
   .....:     print("Group: ", name)
   .....:     print("-" * 27)
   .....:     print(group, end="\n\n")
   .....: 
Group:  2017-01-01 00:00:00
---------------------------
2017-01-01 00:00:00    0
2017-01-01 00:30:00    1
2017-01-01 00:31:00    2
dtype: int64

Group:  2017-01-01 01:00:00
---------------------------
2017-01-01 01:00:00    3
dtype: int64

Group:  2017-01-01 02:00:00
---------------------------
Series([], dtype: int64)

Group:  2017-01-01 03:00:00
---------------------------
2017-01-01 03:00:00    4
2017-01-01 03:05:00    5
dtype: int64
```

자세한 내용은 [그룹 순회하기](groupby.md#groupby-iterating-label)이나 [`Resampler.__iter__`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Resampler.__iter__.html#pandas.api.typing.Resampler.__iter__ "(pandasref에서)")를 참고하세요.

### `origin`이나 `offset`을 사용해 구간의 시작 조정하기

그룹화 구간은 시계열 시작점이 속한 날의 시작을 기준으로 조정됩니다. 이는 하루의 배수인 빈도(예: `30D`)나 하루를 균등하게 나누는 빈도(예: `90s`나 `1min`)에서 잘 동작합니다. 이 기준을 만족하지 않는 일부 빈도에서는 불일치가 생길 수 있습니다. 이 동작을 바꾸려면 `origin` 인수로 고정된 Timestamp를 지정할 수 있습니다.

예를 들면 다음과 같습니다.

```ipython
In [368]: start, end = "2000-10-01 23:30:00", "2000-10-02 00:30:00"

In [369]: middle = "2000-10-02 00:00:00"

In [370]: rng = pd.date_range(start, end, freq="7min")

In [371]: ts = pd.Series(np.arange(len(rng)) * 3, index=rng)

In [372]: ts
Out[372]: 
2000-10-01 23:30:00     0
2000-10-01 23:37:00     3
2000-10-01 23:44:00     6
2000-10-01 23:51:00     9
2000-10-01 23:58:00    12
2000-10-02 00:05:00    15
2000-10-02 00:12:00    18
2000-10-02 00:19:00    21
2000-10-02 00:26:00    24
Freq: 7min, dtype: int64
```

여기서 `origin`을 기본값(`'start_day'`)으로 사용하면 `'2000-10-02 00:00:00'` 이후의 결과가 시계열의 시작에 따라 똑같지 않다는 것을 알 수 있습니다.

```ipython
In [373]: ts.resample("17min", origin="start_day").sum()
Out[373]: 
2000-10-01 23:14:00     0
2000-10-01 23:31:00     9
2000-10-01 23:48:00    21
2000-10-02 00:05:00    54
2000-10-02 00:22:00    24
Freq: 17min, dtype: int64

In [374]: ts[middle:end].resample("17min", origin="start_day").sum()
Out[374]: 
2000-10-02 00:00:00    33
2000-10-02 00:17:00    45
Freq: 17min, dtype: int64
```

여기서 `origin`을 `'epoch'`으로 설정하면 시계열의 시작과 관계없이 `'2000-10-02 00:00:00'` 이후의 결과가 똑같다는 것을 알 수 있습니다.

```ipython
In [375]: ts.resample("17min", origin="epoch").sum()
Out[375]: 
2000-10-01 23:18:00     0
2000-10-01 23:35:00    18
2000-10-01 23:52:00    27
2000-10-02 00:09:00    39
2000-10-02 00:26:00    24
Freq: 17min, dtype: int64

In [376]: ts[middle:end].resample("17min", origin="epoch").sum()
Out[376]: 
2000-10-01 23:52:00    15
2000-10-02 00:09:00    39
2000-10-02 00:26:00    24
Freq: 17min, dtype: int64
```

필요하면 `origin`에 사용자 지정 타임스탬프를 사용할 수 있습니다.

```ipython
In [377]: ts.resample("17min", origin="2001-01-01").sum()
Out[377]: 
2000-10-01 23:30:00     9
2000-10-01 23:47:00    21
2000-10-02 00:04:00    54
2000-10-02 00:21:00    24
Freq: 17min, dtype: int64

In [378]: ts[middle:end].resample("17min", origin=pd.Timestamp("2001-01-01")).sum()
Out[378]: 
2000-10-02 00:04:00    54
2000-10-02 00:21:00    24
Freq: 17min, dtype: int64
```

필요하면 기본 `origin`에 더해질 `offset` Timedelta로 구간을 조정할 수 있습니다. 이 시계열에서 다음 두 예제는 같습니다.

```ipython
In [379]: ts.resample("17min", origin="start").sum()
Out[379]: 
2000-10-01 23:30:00     9
2000-10-01 23:47:00    21
2000-10-02 00:04:00    54
2000-10-02 00:21:00    24
Freq: 17min, dtype: int64

In [380]: ts.resample("17min", offset="23h30min").sum()
Out[380]: 
2000-10-01 23:30:00     9
2000-10-01 23:47:00    21
2000-10-02 00:04:00    54
2000-10-02 00:21:00    24
Freq: 17min, dtype: int64
```

마지막 예제에서 `origin`에 `'start'`를 사용한 점에 유의하세요. 이 경우 `origin`은 시계열의 첫 번째 값으로 설정됩니다.

### 역방향 리샘플링

때로는 구간의 시작을 조정하는 대신 구간의 끝을 고정해 주어진 `freq`로 역방향 리샘플링을 해야 합니다. 마지막 값을 마지막 구간의 경계점으로 간주해야 하므로 역방향 리샘플링은 기본적으로 `closed`를 `'right'`로 설정합니다.

`origin`을 `'end'`로 설정할 수 있습니다. 특정 `Timestamp` 인덱스의 값은 현재 `Timestamp`에서 `freq`를 뺀 시점부터 현재 `Timestamp`까지 오른쪽이 닫힌 구간의 리샘플링 결과를 나타냅니다.

```ipython
In [381]: ts.resample('17min', origin='end').sum()
Out[381]: 
2000-10-01 23:35:00     0
2000-10-01 23:52:00    18
2000-10-02 00:09:00    27
2000-10-02 00:26:00    63
Freq: 17min, dtype: int64
```

또한 `'start_day'` 옵션과 대조적으로 `end_day`도 지원됩니다. 이는 가장 큰 `Timestamp`를 자정으로 올림한 시점을 원점으로 설정합니다.

```ipython
In [382]: ts.resample('17min', origin='end_day').sum()
Out[382]: 
2000-10-01 23:38:00     3
2000-10-01 23:55:00    15
2000-10-02 00:12:00    45
2000-10-02 00:29:00    45
Freq: 17min, dtype: int64
```

위 결과에서는 다음 계산에 따라 `2000-10-02 00:29:00`을 마지막 구간의 오른쪽 경계로 사용합니다.

```ipython
In [383]: ceil_mid = rng.max().ceil('D')

In [384]: freq = pd.offsets.Minute(17)

In [385]: bin_res = ceil_mid - freq * ((ceil_mid - rng.max()) // freq)

In [386]: bin_res
Out[386]: Timestamp('2000-10-02 00:29:00')
```

## 시간 범위 표현

pandas에서 규칙적인 시간 간격은 `Period` 객체로 나타내고, `Period` 객체의 시퀀스는 편의 함수 `period_range`로 만들 수 있는 `PeriodIndex`에 모읍니다.

### Period

`Period`는 시간의 범위(예: 하루, 한 달, 한 분기 등)를 나타냅니다. 아래와 같이 빈도 별칭을 사용해 `freq` 키워드로 범위를 지정할 수 있습니다. `freq`는 `Period`의 범위를 나타내므로 “-3D”처럼 음수일 수 없습니다.

```ipython
In [387]: pd.Period("2012", freq="Y-DEC")
Out[387]: Period('2012', 'Y-DEC')

In [388]: pd.Period("2012-1-1", freq="D")
Out[388]: Period('2012-01-01', 'D')

In [389]: pd.Period("2012-1-1 19:00", freq="h")
Out[389]: Period('2012-01-01 19:00', 'h')

In [390]: pd.Period("2012-1-1 19:00", freq="5h")
Out[390]: Period('2012-01-01 19:00', '5h')
```

기간에 정수를 더하거나 빼면 기간이 자체 빈도만큼 이동합니다. `freq`(범위)가 다른 `Period` 사이의 산술은 허용되지 않습니다.

```ipython
In [391]: p = pd.Period("2012", freq="Y-DEC")

In [392]: p + 1
Out[392]: Period('2013', 'Y-DEC')

In [393]: p - 3
Out[393]: Period('2009', 'Y-DEC')

In [394]: p = pd.Period("2012-01", freq="2M")

In [395]: p + 2
Out[395]: Period('2012-05', '2M')

In [396]: p - 1
Out[396]: Period('2011-11', '2M')

In [397]: p == pd.Period("2012-01", freq="3M")
Out[397]: False
```

`Period`의 빈도가 일별 이상(`D`, `h`, `min`, `s`, `ms`, `us`, `ns`)이면, 결과가 같은 빈도를 가질 수 있는 경우 `offsets`와 `timedelta` 유사 객체를 더할 수 있습니다. 그렇지 않으면 `ValueError`가 발생합니다.

```ipython
In [398]: p = pd.Period("2014-07-01 09:00", freq="h")

In [399]: p + pd.offsets.Hour(2)
Out[399]: Period('2014-07-01 11:00', 'h')

In [400]: p + datetime.timedelta(minutes=120)
Out[400]: Period('2014-07-01 11:00', 'h')

In [401]: p + np.timedelta64(7200, "s")
Out[401]: Period('2014-07-01 11:00', 'h')
```

```ipython
In [402]: p + pd.offsets.Minute(5)
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
File pandas/_libs/tslibs/period.pyx:2241, in pandas._libs.tslibs.period._Period._add_timedeltalike_scalar()
-> 2241 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/timedeltas.pyx:300, in pandas._libs.tslibs.timedeltas.delta_to_nanoseconds()
--> 300 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/np_datetime.pyx:827, in pandas._libs.tslibs.np_datetime.convert_reso()
--> 827 'Could not get source, probably due dynamically evaluated source code.'
ValueError: Cannot losslessly convert units

The above exception was the direct cause of the following exception:

IncompatibleFrequency                     Traceback (most recent call last)
Cell In[402], line 1
----> 1 p + pd.offsets.Minute(5)

File pandas/_libs/tslibs/period.pyx:2262, in pandas._libs.tslibs.period._Period.__add__()
-> 2262 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/period.pyx:2243, in pandas._libs.tslibs.period._Period._add_timedeltalike_scalar()
-> 2243 'Could not get source, probably due dynamically evaluated source code.'
IncompatibleFrequency: Input cannot be converted to Period(freq=h)
```

`Period`의 빈도가 다른 것이면 같은 `offsets`만 더할 수 있습니다. 그렇지 않으면 `ValueError`가 발생합니다.

```ipython
In [403]: p = pd.Period("2014-07", freq="M")

In [404]: p + pd.offsets.MonthEnd(3)
Out[404]: Period('2014-10', 'M')
```

```ipython
In [405]: p + pd.offsets.MonthBegin(3)
---------------------------------------------------------------------------
IncompatibleFrequency                     Traceback (most recent call last)
Cell In[405], line 1
----> 1 p + pd.offsets.MonthBegin(3)

File pandas/_libs/tslibs/period.pyx:2264, in pandas._libs.tslibs.period._Period.__add__()
-> 2264 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/period.pyx:2254, in pandas._libs.tslibs.period._Period._add_offset()
-> 2254 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/tslibs/period.pyx:2047, in pandas._libs.tslibs.period.PeriodMixin._require_matching_unit()
-> 2047 'Could not get source, probably due dynamically evaluated source code.'
IncompatibleFrequency: Input has different freq=3MS from Period(freq=M)
```

빈도가 같은 `Period` 인스턴스의 차이를 구하면 그 사이의 빈도 단위 수를 반환합니다.

```ipython
In [406]: pd.Period("2012", freq="Y-DEC") - pd.Period("2002", freq="Y-DEC")
Out[406]: <10 * YearEnds: month=12>
```

### PeriodIndex와 period_range

`Period` 객체의 규칙적인 시퀀스는 `period_range` 편의 함수로 구성할 수 있는 `PeriodIndex`에 모을 수 있습니다.

```ipython
In [407]: prng = pd.period_range("1/1/2011", "1/1/2012", freq="M")

In [408]: prng
Out[408]: 
PeriodIndex(['2011-01', '2011-02', '2011-03', '2011-04', '2011-05', '2011-06',
             '2011-07', '2011-08', '2011-09', '2011-10', '2011-11', '2011-12',
             '2012-01'],
            dtype='period[M]')
```

`PeriodIndex` 생성자를 직접 사용할 수도 있습니다.

```ipython
In [409]: pd.PeriodIndex(["2011-1", "2011-2", "2011-3"], freq="M")
Out[409]: PeriodIndex(['2011-01', '2011-02', '2011-03'], dtype='period[M]')
```

배수 빈도를 전달하면 범위가 배수인 `Period`의 시퀀스를 출력합니다.

```ipython
In [410]: pd.period_range(start="2014-01", freq="3M", periods=4)
Out[410]: PeriodIndex(['2014-01', '2014-04', '2014-07', '2014-10'], dtype='period[3M]')
```

`start`나 `end`가 `Period` 객체이면, `PeriodIndex` 생성자의 빈도와 일치하는 빈도의 `PeriodIndex`를 만드는 고정 끝점으로 사용됩니다.

```ipython
In [411]: pd.period_range(
   .....:     start=pd.Period("2017Q1", freq="Q"), end=pd.Period("2017Q2", freq="Q"), freq="M"
   .....: )
   .....: 
Out[411]: PeriodIndex(['2017-03', '2017-04', '2017-05', '2017-06'], dtype='period[M]')
```

`DatetimeIndex`와 마찬가지로 `PeriodIndex`도 pandas 객체를 인덱싱하는 데 사용할 수 있습니다.

```ipython
In [412]: ps = pd.Series(np.random.randn(len(prng)), prng)

In [413]: ps
Out[413]: 
2011-01   -2.916901
2011-02    0.514474
2011-03    1.346470
2011-04    0.816397
2011-05    2.258648
2011-06    0.494789
2011-07    0.301239
2011-08    0.464776
2011-09   -1.393581
2011-10    0.056780
2011-11    0.197035
2011-12    2.261385
2012-01   -0.329583
Freq: M, dtype: float64
```

`PeriodIndex`는 `Period`와 같은 규칙으로 덧셈과 뺄셈을 지원합니다.

```ipython
In [414]: idx = pd.period_range("2014-07-01 09:00", periods=5, freq="h")

In [415]: idx
Out[415]: 
PeriodIndex(['2014-07-01 09:00', '2014-07-01 10:00', '2014-07-01 11:00',
             '2014-07-01 12:00', '2014-07-01 13:00'],
            dtype='period[h]')

In [416]: idx + pd.offsets.Hour(2)
Out[416]: 
PeriodIndex(['2014-07-01 11:00', '2014-07-01 12:00', '2014-07-01 13:00',
             '2014-07-01 14:00', '2014-07-01 15:00'],
            dtype='period[h]')

In [417]: idx = pd.period_range("2014-07", periods=5, freq="M")

In [418]: idx
Out[418]: 
PeriodIndex(['2014-07', '2014-08', '2014-09', '2014-10', '2014-11'],
            dtype='period[M]')

In [419]: idx + pd.offsets.MonthEnd(3)
Out[419]: 
PeriodIndex(['2014-10', '2014-11', '2014-12', '2015-01', '2015-02'],
            dtype='period[M]')
```

`PeriodIndex`에는 `period`라는 자체 dtype이 있습니다. [Period dtype](#timeseries-period-dtype)을 참고하세요.

### Period dtype

`PeriodIndex`에는 사용자 정의 `period` dtype이 있습니다. 이는 [시간대 정보가 있는 dtype](#timeseries-timezone-series)(`datetime64[ns, tz]`)과 비슷한 pandas 확장 dtype입니다.

`period` dtype은 `freq` 어트리뷰트를 가지며, [빈도 문자열](#timeseries-period-aliases)을 사용해 `period[D]`나 `period[M]`처럼 `period[freq]`로 표현됩니다.

```ipython
In [420]: pi = pd.period_range("2016-01-01", periods=3, freq="M")

In [421]: pi
Out[421]: PeriodIndex(['2016-01', '2016-02', '2016-03'], dtype='period[M]')

In [422]: pi.dtype
Out[422]: period[M]
```

`period` dtype은 `.astype(...)`에 사용할 수 있습니다. 이를 통해 `.asfreq()`처럼 `PeriodIndex`의 `freq`를 바꾸고, `to_period()`처럼 `DatetimeIndex`를 `PeriodIndex`로 변환할 수 있습니다.

```ipython
# change monthly freq to daily freq
In [423]: pi.astype("period[D]")
Out[423]: PeriodIndex(['2016-01-31', '2016-02-29', '2016-03-31'], dtype='period[D]')

# convert to DatetimeIndex
In [424]: pi.astype("datetime64[ns]")
Out[424]: 
DatetimeIndex(['2016-01-01', '2016-02-01', '2016-03-01'],
              dtype='datetime64[ns]', freq=None)

# convert to PeriodIndex
In [425]: dti = pd.date_range("2011-01-01", freq="ME", periods=3)

In [426]: dti
Out[426]: 
DatetimeIndex(['2011-01-31', '2011-02-28', '2011-03-31'],
              dtype='datetime64[us]', freq='ME')

In [427]: dti.astype("period[M]")
Out[427]: PeriodIndex(['2011-01', '2011-02', '2011-03'], dtype='period[M]')
```

### PeriodIndex의 부분 문자열 인덱싱

이제 PeriodIndex는 단조롭지 않은 인덱스에서 부분 문자열 슬라이싱을 지원합니다.

`DatetimeIndex`와 같은 방식으로 `PeriodIndex`가 있는 `Series`와 `DataFrame`에 날짜와 문자열을 전달할 수 있습니다. 자세한 내용은 [DatetimeIndex 부분 문자열 인덱싱](#timeseries-partialindexing)을 참고하세요.

```ipython
In [428]: ps["2011-01"]
Out[428]: np.float64(-2.9169013294054507)

In [429]: ps[datetime.datetime(2011, 12, 25):]
Out[429]: 
2011-12    2.261385
2012-01   -0.329583
Freq: M, dtype: float64

In [430]: ps["10/31/2011":"12/31/2011"]
Out[430]: 
2011-10    0.056780
2011-11    0.197035
2011-12    2.261385
Freq: M, dtype: float64
```

`PeriodIndex`보다 낮은 빈도를 나타내는 문자열을 전달하면 부분 슬라이싱된 데이터를 반환합니다.

```ipython
In [431]: ps["2011"]
Out[431]: 
2011-01   -2.916901
2011-02    0.514474
2011-03    1.346470
2011-04    0.816397
2011-05    2.258648
2011-06    0.494789
2011-07    0.301239
2011-08    0.464776
2011-09   -1.393581
2011-10    0.056780
2011-11    0.197035
2011-12    2.261385
Freq: M, dtype: float64

In [432]: dfp = pd.DataFrame(
   .....:     np.random.randn(600, 1),
   .....:     columns=["A"],
   .....:     index=pd.period_range("2013-01-01 9:00", periods=600, freq="min"),
   .....: )
   .....: 

In [433]: dfp
Out[433]: 
                         A
2013-01-01 09:00 -0.538468
2013-01-01 09:01 -1.365819
2013-01-01 09:02 -0.969051
2013-01-01 09:03 -0.331152
2013-01-01 09:04 -0.245334
...                    ...
2013-01-01 18:55  0.522460
2013-01-01 18:56  0.118710
2013-01-01 18:57  0.167517
2013-01-01 18:58  0.922883
2013-01-01 18:59  1.721104

[600 rows x 1 columns]

In [434]: dfp.loc["2013-01-01 10h"]
Out[434]: 
                         A
2013-01-01 10:00 -0.308975
2013-01-01 10:01  0.542520
2013-01-01 10:02  1.061068
2013-01-01 10:03  0.754005
2013-01-01 10:04  0.352933
...                    ...
2013-01-01 10:55 -0.865621
2013-01-01 10:56 -1.167818
2013-01-01 10:57 -2.081748
2013-01-01 10:58 -0.527146
2013-01-01 10:59  0.802298

[60 rows x 1 columns]
```

`DatetimeIndex`와 마찬가지로 결과에 끝점이 포함됩니다. 아래 예제는 10:00부터 11:59까지의 데이터를 슬라이싱합니다.

```ipython
In [435]: dfp["2013-01-01 10h":"2013-01-01 11h"]
Out[435]: 
                         A
2013-01-01 10:00 -0.308975
2013-01-01 10:01  0.542520
2013-01-01 10:02  1.061068
2013-01-01 10:03  0.754005
2013-01-01 10:04  0.352933
...                    ...
2013-01-01 11:55 -0.590204
2013-01-01 11:56  1.539990
2013-01-01 11:57 -1.224826
2013-01-01 11:58  0.578798
2013-01-01 11:59 -0.685496

[120 rows x 1 columns]
```

### PeriodIndex의 빈도 변환과 리샘플링

`Period`와 `PeriodIndex`의 빈도는 `asfreq` 메서드로 변환할 수 있습니다. 12월에 끝나는 2011 회계 연도부터 시작해 봅시다.

```ipython
In [436]: p = pd.Period("2011", freq="Y-DEC")

In [437]: p
Out[437]: Period('2011', 'Y-DEC')
```

이를 월별 빈도로 변환할 수 있습니다. `how` 매개변수를 사용하면 시작 월을 반환할지 끝 월을 반환할지 지정할 수 있습니다.

```ipython
In [438]: p.asfreq("M", how="start")
Out[438]: Period('2011-01', 'M')

In [439]: p.asfreq("M", how="end")
Out[439]: Period('2011-12', 'M')
```

편의를 위해 축약형 ‘s’와 ‘e’가 제공됩니다.

```ipython
In [440]: p.asfreq("M", "s")
Out[440]: Period('2011-01', 'M')

In [441]: p.asfreq("M", "e")
Out[441]: Period('2011-12', 'M')
```

“상위 기간”(예: 연별 빈도는 분기별 빈도의 상위 기간)으로 변환하면 입력 기간을 포함하는 상위 기간이 자동으로 반환됩니다.

```ipython
In [442]: p = pd.Period("2011-12", freq="M")

In [443]: p.asfreq("Y-NOV")
Out[443]: Period('2012', 'Y-NOV')
```

한 해가 11월에 끝나는 연별 빈도로 변환했으므로, 2011년 12월의 월별 기간은 실제로 2012 Y-NOV 기간에 속한다는 점에 유의하세요.

고정 빈도를 사용한 기간 변환은 경제, 경영, 다른 분야에서 흔한 여러 분기별 데이터를 다루는 데 특히 유용합니다. 많은 조직이 회계 연도가 시작하고 끝나는 달을 기준으로 분기를 정의합니다. 따라서 2011년 1분기는 2010년에 시작할 수도 있고 2011년이 몇 달 지난 뒤에 시작할 수도 있습니다. 고정 빈도를 통해 pandas는 `Q-JAN`부터 `Q-DEC`까지 모든 분기별 빈도에서 동작합니다.

`Q-DEC`는 일반적인 달력 분기를 정의합니다.

```ipython
In [444]: p = pd.Period("2012Q1", freq="Q-DEC")

In [445]: p.asfreq("D", "s")
Out[445]: Period('2012-01-01', 'D')

In [446]: p.asfreq("D", "e")
Out[446]: Period('2012-03-31', 'D')
```

`Q-MAR`는 3월에 끝나는 회계 연도를 정의합니다.

```ipython
In [447]: p = pd.Period("2011Q4", freq="Q-MAR")

In [448]: p.asfreq("D", "s")
Out[448]: Period('2011-01-01', 'D')

In [449]: p.asfreq("D", "e")
Out[449]: Period('2011-03-31', 'D')
```

## 표현 사이의 변환

타임스탬프가 있는 데이터는 `to_period`를 사용해 PeriodIndex가 있는 데이터로, 그 반대는 `to_timestamp`를 사용해 변환할 수 있습니다.

```ipython
In [450]: rng = pd.date_range("1/1/2012", periods=5, freq="ME")

In [451]: ts = pd.Series(np.random.randn(len(rng)), index=rng)

In [452]: ts
Out[452]: 
2012-01-31    1.931253
2012-02-29   -0.184594
2012-03-31    0.249656
2012-04-30   -0.978151
2012-05-31   -0.873389
Freq: ME, dtype: float64

In [453]: ps = ts.to_period()

In [454]: ps
Out[454]: 
2012-01    1.931253
2012-02   -0.184594
2012-03    0.249656
2012-04   -0.978151
2012-05   -0.873389
Freq: M, dtype: float64

In [455]: ps.to_timestamp()
Out[455]: 
2012-01-01    1.931253
2012-02-01   -0.184594
2012-03-01    0.249656
2012-04-01   -0.978151
2012-05-01   -0.873389
Freq: MS, dtype: float64
```

‘s’와 ‘e’를 사용해 기간의 시작이나 끝의 타임스탬프를 반환할 수 있다는 점을 기억하세요.

```ipython
In [456]: ps.to_timestamp("D", how="s")
Out[456]: 
2012-01-01    1.931253
2012-02-01   -0.184594
2012-03-01    0.249656
2012-04-01   -0.978151
2012-05-01   -0.873389
Freq: MS, dtype: float64
```

기간과 타임스탬프를 상호 변환하면 편리한 산술 함수를 사용할 수 있습니다. 다음 예제에서는 한 해가 11월에 끝나는 분기별 빈도를 분기 말 다음 달의 말일 오전 9시로 변환합니다.

```ipython
In [457]: prng = pd.period_range("1990Q1", "2000Q4", freq="Q-NOV")

In [458]: ts = pd.Series(np.random.randn(len(prng)), prng)

In [459]: ts.index = (prng.asfreq("M", "e") + 1).asfreq("h", "s") + 9

In [460]: ts.head()
Out[460]: 
1990-03-01 09:00   -0.109291
1990-06-01 09:00   -0.637235
1990-09-01 09:00   -1.735925
1990-12-01 09:00    2.096946
1991-03-01 09:00   -1.039926
Freq: h, dtype: float64
```

## 범위를 벗어난 시간 범위 표현하기

`Timestamp` 경계를 벗어난 데이터가 있다면([타임스탬프의 한계](#timeseries-timestamp-limits) 참고), `PeriodIndex`나 `Periods`의 `Series`를 사용해 계산할 수 있습니다.

```ipython
In [461]: span = pd.period_range("1215-01-01", "1381-01-01", freq="D")

In [462]: span
Out[462]: 
PeriodIndex(['1215-01-01', '1215-01-02', '1215-01-03', '1215-01-04',
             '1215-01-05', '1215-01-06', '1215-01-07', '1215-01-08',
             '1215-01-09', '1215-01-10',
             ...
             '1380-12-23', '1380-12-24', '1380-12-25', '1380-12-26',
             '1380-12-27', '1380-12-28', '1380-12-29', '1380-12-30',
             '1380-12-31', '1381-01-01'],
            dtype='period[D]', length=60632)
```

`int64` 기반 YYYYMMDD 표현에서 변환하려면 다음과 같이 합니다.

```ipython
In [463]: s = pd.Series([20121231, 20141130, 99991231])

In [464]: s
Out[464]: 
0    20121231
1    20141130
2    99991231
dtype: int64

In [465]: def conv(x):
   .....:     return pd.Period(year=x // 10000, month=x // 100 % 100, day=x % 100, freq="D")
   .....: 

In [466]: s.apply(conv)
Out[466]: 
0    2012-12-31
1    2014-11-30
2    9999-12-31
dtype: period[D]

In [467]: s.apply(conv)[2]
Out[467]: Period('9999-12-31', 'D')
```

이들은 `PeriodIndex`로 쉽게 변환할 수 있습니다.

```ipython
In [468]: span = pd.PeriodIndex(s.apply(conv))

In [469]: span
Out[469]: PeriodIndex(['2012-12-31', '2014-11-30', '9999-12-31'], dtype='period[D]')
```

## 시간대 처리

pandas는 `zoneinfo`, `pytz`, `dateutil` 라이브러리나 표준 라이브러리의 [`datetime.timezone`](../../python/library/datetime.md#datetime.timezone "(in Python v3.15)") 객체를 사용해 여러 시간대의 타임스탬프를 다루는 풍부한 지원을 제공합니다.

### 시간대 다루기

기본적으로 pandas 객체에는 시간대 정보가 없습니다.

```ipython
In [470]: rng = pd.date_range("3/6/2012 00:00", periods=15, freq="D")

In [471]: rng.tz is None
Out[471]: True
```

이 날짜들을 시간대로 현지화하려면(시간대 정보가 없는 날짜에 특정 시간대를 할당하려면) `tz_localize` 메서드나 [`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)"), [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)"), [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")의 `tz` 키워드 인수를 사용할 수 있습니다. `zoneinfo`, `pytz`, `dateutil` 시간대 객체나 Olson 시간대 데이터베이스 문자열을 전달할 수 있습니다. Olson 시간대 문자열은 기본적으로 `zoneinfo` 시간대 객체를 반환합니다. `dateutil` 시간대 객체를 반환하려면 문자열 앞에 `dateutil/`을 붙이세요.

- `zoneinfo`의 경우 사용할 수 있는 시간대 목록은 [`zoneinfo.available_timezones()`](../../python/library/zoneinfo.md#zoneinfo.available_timezones "(in Python v3.15)")에서 얻을 수 있습니다.
- `pytz`가 설치되어 있으면(선택 사항) `pytz.all_timezones`를 사용해 흔한(그리고 덜 흔한) 시간대의 목록을 찾을 수 있습니다.
- `dateutil`은 OS 시간대를 사용하므로 사용할 수 있는 고정된 목록이 없습니다. 흔한 시간대의 이름은 `zoneinfo`와 같습니다.

```ipython
In [472]: import dateutil

In [473]: from zoneinfo import ZoneInfo

# zoneinfo (default when using Olson strings)
In [474]: rng_zi = pd.date_range("3/6/2012 00:00", periods=3, freq="D", tz="Europe/London")

In [475]: rng_zi.tz
Out[475]: zoneinfo.ZoneInfo(key='Europe/London')

# dateutil
In [476]: rng_dateutil = pd.date_range("3/6/2012 00:00", periods=3, freq="D")

In [477]: rng_dateutil = rng_dateutil.tz_localize("dateutil/Europe/London")

In [478]: rng_dateutil.tz
Out[478]: tzfile('/usr/share/zoneinfo/Europe/London')

# dateutil - utc special case
In [479]: rng_utc = pd.date_range(
   .....:     "3/6/2012 00:00",
   .....:     periods=3,
   .....:     freq="D",
   .....:     tz=dateutil.tz.tzutc(),
   .....: )
   .....: 

In [480]: rng_utc.tz
Out[480]: tzutc()
```

```ipython
# datetime.timezone
In [481]: rng_utc = pd.date_range(
   .....:     "3/6/2012 00:00",
   .....:     periods=3,
   .....:     freq="D",
   .....:     tz=datetime.timezone.utc,
   .....: )
   .....: 

In [482]: rng_utc.tz
Out[482]: datetime.timezone.utc
```

`UTC` 시간대는 `dateutil`에서 특수한 경우이며 `dateutil.tz.tzutc`의 인스턴스로 명시적으로 구성해야 한다는 점에 유의하세요. 다른 시간대 객체도 먼저 명시적으로 구성할 수 있습니다.

```ipython
# zoneinfo
In [483]: tz_zi = ZoneInfo("Europe/London")

In [484]: rng_zi = pd.date_range("3/6/2012 00:00", periods=3, freq="D")

In [485]: rng_zi = rng_zi.tz_localize(tz_zi)

In [486]: rng_zi.tz == tz_zi
Out[486]: True

# dateutil
In [487]: tz_dateutil = dateutil.tz.gettz("Europe/London")

In [488]: rng_dateutil = pd.date_range("3/6/2012 00:00", periods=3, freq="D", tz=tz_dateutil)

In [489]: rng_dateutil.tz == tz_dateutil
Out[489]: True
```

시간대 정보가 있는 pandas 객체를 한 시간대에서 다른 시간대로 변환하려면 `tz_convert` 메서드를 사용할 수 있습니다.

```ipython
In [490]: rng_zi.tz_convert("US/Eastern")
Out[490]: 
DatetimeIndex(['2012-03-05 19:00:00-05:00', '2012-03-06 19:00:00-05:00',
               '2012-03-07 19:00:00-05:00'],
              dtype='datetime64[us, US/Eastern]', freq=None)
```

경고

시간대 라이브러리 사이의 변환에 주의하세요. 일부 시간대는 라이브러리마다 정의가 다를 수 있습니다. 이는 `US/Eastern` 같은 ‘표준’ 시간대보다 흔하지 않은 시간대에서 더 문제가 됩니다.

경고

시간대 라이브러리의 버전 사이에서 시간대 정의가 같다고 간주되지 않을 수 있다는 점에 유의하세요. 이로 인해 한 버전을 사용해 현지화하고 저장한 데이터를 다른 버전으로 연산할 때 문제가 생길 수 있습니다. 이러한 상황을 처리하는 방법은 [여기](io.md#io-hdf5-notes)를 참고하세요.

경고

시간대의 UTC 오프셋은 해당 정부가 바꿀 수 있으므로, 미래의 시간에 대해서는 어떤 시간대 라이브러리도 시간대(및 UTC) 사이의 올바른 변환을 보장할 수 없다는 점에 유의하세요.

내부적으로 모든 타임스탬프는 UTC로 저장됩니다. 시간대 정보가 있는 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")나 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")의 값에서 필드(일, 시, 분 등)는 그 시간대로 현지화됩니다. 그러나 UTC 값이 같은 타임스탬프는 시간대가 다르더라도 여전히 같다고 간주됩니다.

```ipython
In [491]: rng_eastern = rng_utc.tz_convert("US/Eastern")

In [492]: rng_berlin = rng_utc.tz_convert("Europe/Berlin")

In [493]: rng_eastern[2]
Out[493]: Timestamp('2012-03-07 19:00:00-0500', tz='US/Eastern')

In [494]: rng_berlin[2]
Out[494]: Timestamp('2012-03-08 01:00:00+0100', tz='Europe/Berlin')

In [495]: rng_eastern[2] == rng_berlin[2]
Out[495]: True
```

시간대가 다른 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 사이의 연산은 UTC 타임스탬프를 기준으로 데이터를 정렬하여 UTC [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 산출합니다.

```ipython
In [496]: ts_utc = pd.Series(range(3), pd.date_range("20130101", periods=3, tz="UTC"))

In [497]: eastern = ts_utc.tz_convert("US/Eastern")

In [498]: berlin = ts_utc.tz_convert("Europe/Berlin")

In [499]: result = eastern + berlin

In [500]: result
Out[500]: 
2013-01-01 00:00:00+00:00    0
2013-01-02 00:00:00+00:00    2
2013-01-03 00:00:00+00:00    4
dtype: int64

In [501]: result.index
Out[501]: 
DatetimeIndex(['2013-01-01 00:00:00+00:00', '2013-01-02 00:00:00+00:00',
               '2013-01-03 00:00:00+00:00'],
              dtype='datetime64[us, UTC]', freq=None)
```

시간대 정보를 제거하려면 `tz_localize(None)`이나 `tz_convert(None)`을 사용하세요. `tz_localize(None)`은 현지 시간 표현을 남기고 시간대를 제거합니다. `tz_convert(None)`은 UTC 시간으로 변환한 뒤 시간대를 제거합니다.

```ipython
In [502]: didx = pd.date_range(start="2014-08-01 09:00", freq="h", periods=3, tz="US/Eastern")

In [503]: didx
Out[503]: 
DatetimeIndex(['2014-08-01 09:00:00-04:00', '2014-08-01 10:00:00-04:00',
               '2014-08-01 11:00:00-04:00'],
              dtype='datetime64[us, US/Eastern]', freq='h')

In [504]: didx.tz_localize(None)
Out[504]: 
DatetimeIndex(['2014-08-01 09:00:00', '2014-08-01 10:00:00',
               '2014-08-01 11:00:00'],
              dtype='datetime64[us]', freq=None)

In [505]: didx.tz_convert(None)
Out[505]: 
DatetimeIndex(['2014-08-01 13:00:00', '2014-08-01 14:00:00',
               '2014-08-01 15:00:00'],
              dtype='datetime64[us]', freq='h')

# tz_convert(None) is identical to tz_convert('UTC').tz_localize(None)
In [506]: didx.tz_convert("UTC").tz_localize(None)
Out[506]: 
DatetimeIndex(['2014-08-01 13:00:00', '2014-08-01 14:00:00',
               '2014-08-01 15:00:00'],
              dtype='datetime64[us]', freq=None)
```

### Fold

모호한 시간에 대해 pandas는 키워드 전용 fold 인수를 명시적으로 지정하는 것을 지원합니다. 일광 절약 시간 때문에 여름 시간에서 겨울 시간으로 바뀔 때 하나의 벽시계 시간이 두 번 나타날 수 있습니다. fold는 datetime 유사 객체가 벽시계가 모호한 시간에 도달하는 첫 번째(0)에 해당하는지 두 번째(1)에 해당하는지를 나타냅니다. fold는 시간대 정보가 없는 `datetime.datetime`에서 구성할 때(자세한 내용은 [datetime 문서](https://docs.python.org/3/library/datetime.html) 참고), [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")에서 구성할 때, 구성 요소로 구성할 때(아래 참고)만 지원됩니다. fold는 `zoneinfo`와 `dateutil` 시간대에서 지원됩니다. 모호한 datetime을 현지화할 때 처리 방법을 직접 제어해야 한다면 [`Timestamp.tz_localize()`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.tz_localize.html#pandas.Timestamp.tz_localize "(pandasref에서)")를 사용하는 것을 권장합니다.

```ipython
In [507]: pd.Timestamp(
   .....:     datetime.datetime(2019, 10, 27, 1, 30, 0, 0),
   .....:     tz="dateutil/Europe/London",
   .....:     fold=0,
   .....: )
   .....: 
Out[507]: Timestamp('2019-10-27 01:30:00+0100', tz='dateutil/Europe/London')

In [508]: pd.Timestamp(
   .....:     year=2019,
   .....:     month=10,
   .....:     day=27,
   .....:     hour=1,
   .....:     minute=30,
   .....:     tz="dateutil/Europe/London",
   .....:     fold=1,
   .....: )
   .....: 
Out[508]: Timestamp('2019-10-27 01:30:00+0000', tz='dateutil/Europe/London')
```

### 현지화할 때의 모호한 시간

현지 시간대의 일광 절약 시간(DST) 때문에 하루 안에 어떤 시간이 두 번 나타나므로(“시계를 뒤로 돌림”) `tz_localize`는 타임스탬프의 UTC 오프셋을 결정하지 못할 수 있습니다. 다음 옵션을 사용할 수 있습니다.

- `'raise'`: `ValueError`를 발생시킵니다(기본 동작)
- `'infer'`: 타임스탬프의 단조성에 기반해 올바른 오프셋을 결정하려고 시도합니다
- `'NaT'`: 모호한 시간을 `NaT`로 대체합니다
- `bool`: `True`는 DST 시간을, `False`는 DST가 아닌 시간을 나타냅니다. 시간의 시퀀스에 대해 `bool` 값의 배열 유사 객체가 지원됩니다.

```ipython
In [509]: rng_hourly = pd.DatetimeIndex(
   .....:     ["11/06/2011 00:00", "11/06/2011 01:00", "11/06/2011 01:00", "11/06/2011 02:00"]
   .....: )
   .....:
```

다음은 모호한 시간(`'11/06/2011 01:00'`)이 있으므로 실패합니다

```ipython
In [510]: rng_hourly.tz_localize('US/Eastern')
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[510], line 1
----> 1 rng_hourly.tz_localize('US/Eastern')

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/datetimes.py:1709, in DatetimeIndex.tz_localize(self, tz, ambiguous, nonexistent)
   1568 """
   1569 Localize tz-naive Datetime Array/Index to tz-aware Datetime Array/Index.
   1570 
   (...)   1706 dtype: datetime64[ns, Europe/Warsaw]
   1707 """  # noqa: E501
   1708 freq = self._freq
-> 1709 arr = self._data.tz_localize(tz, ambiguous, nonexistent)
   1710 result = type(self)._simple_new(arr, name=self.name)
   1711 if timezones.is_utc(arr.tz) or (len(arr) == 1 and arr[0] is not NaT):
   1712     # we can preserve freq
   1713     # TODO: Also for fixed-offsets

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/arrays/_mixins.py:82, in ravel_compat.<locals>.method(self, *args, **kwargs)
     79 @wraps(meth)
     80 def method(self, *args, **kwargs):
     81     if self.ndim == 1:
---> 82         return meth(self, *args, **kwargs)
     84     flags = self._ndarray.flags
     85     flat = self.ravel("K")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/arrays/datetimes.py:1115, in DatetimeArray.tz_localize(self, tz, ambiguous, nonexistent)
   1112     tz = timezones.maybe_get_tz(tz)
   1113     # Convert to UTC
-> 1115     new_dates = tzconversion.tz_localize_to_utc(
   1116         self.asi8,
   1117         tz,
   1118         ambiguous=ambiguous,
   1119         nonexistent=nonexistent,
   1120         creso=self._creso,
   1121     )
   1122 new_dates_dt64 = new_dates.view(f"M8[{self.unit}]")
   1123 dtype = tz_to_dtype(tz, unit=self.unit)

File pandas/_libs/tslibs/tzconversion.pyx:441, in pandas._libs.tslibs.tzconversion.tz_localize_to_utc()
--> 441 'Could not get source, probably due dynamically evaluated source code.'
ValueError: Cannot infer dst time from 2011-11-06 01:00:00, try using the 'ambiguous' argument
```

다음을 지정해 이 모호한 시간을 처리하세요.

```ipython
In [511]: rng_hourly.tz_localize("US/Eastern", ambiguous="infer")
Out[511]: 
DatetimeIndex(['2011-11-06 00:00:00-04:00', '2011-11-06 01:00:00-04:00',
               '2011-11-06 01:00:00-05:00', '2011-11-06 02:00:00-05:00'],
              dtype='datetime64[us, US/Eastern]', freq=None)

In [512]: rng_hourly.tz_localize("US/Eastern", ambiguous="NaT")
Out[512]: 
DatetimeIndex(['2011-11-06 00:00:00-04:00', 'NaT', 'NaT',
               '2011-11-06 02:00:00-05:00'],
              dtype='datetime64[us, US/Eastern]', freq=None)

In [513]: rng_hourly.tz_localize("US/Eastern", ambiguous=[True, True, False, False])
Out[513]: 
DatetimeIndex(['2011-11-06 00:00:00-04:00', '2011-11-06 01:00:00-04:00',
               '2011-11-06 01:00:00-05:00', '2011-11-06 02:00:00-05:00'],
              dtype='datetime64[us, US/Eastern]', freq=None)
```

### 현지화할 때의 존재하지 않는 시간

DST 전환은 현지 시간을 1시간 앞으로 이동해 존재하지 않는 현지 시간을 만들 수도 있습니다(“시계를 앞으로 돌림”). 존재하지 않는 시간이 있는 시계열을 현지화하는 동작은 `nonexistent` 인수로 제어할 수 있습니다. 다음 옵션을 사용할 수 있습니다.

- `'raise'`: `ValueError`를 발생시킵니다(기본 동작)
- `'NaT'`: 존재하지 않는 시간을 `NaT`로 대체합니다
- `'shift_forward'`: 존재하지 않는 시간을 가장 가까운 실제 시간까지 앞으로 이동합니다
- `'shift_backward'`: 존재하지 않는 시간을 가장 가까운 실제 시간까지 뒤로 이동합니다
- timedelta 객체: 존재하지 않는 시간을 timedelta 길이만큼 이동합니다

```ipython
In [514]: dti = pd.date_range(start="2015-03-29 02:30:00", periods=3, freq="h")

# 2:30 is a nonexistent time
```

존재하지 않는 시간을 현지화하면 기본적으로 오류가 발생합니다.

```ipython
In [515]: dti.tz_localize('Europe/Warsaw')
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[515], line 1
----> 1 dti.tz_localize('Europe/Warsaw')

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/datetimes.py:1709, in DatetimeIndex.tz_localize(self, tz, ambiguous, nonexistent)
   1568 """
   1569 Localize tz-naive Datetime Array/Index to tz-aware Datetime Array/Index.
   1570 
   (...)   1706 dtype: datetime64[ns, Europe/Warsaw]
   1707 """  # noqa: E501
   1708 freq = self._freq
-> 1709 arr = self._data.tz_localize(tz, ambiguous, nonexistent)
   1710 result = type(self)._simple_new(arr, name=self.name)
   1711 if timezones.is_utc(arr.tz) or (len(arr) == 1 and arr[0] is not NaT):
   1712     # we can preserve freq
   1713     # TODO: Also for fixed-offsets

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/arrays/_mixins.py:82, in ravel_compat.<locals>.method(self, *args, **kwargs)
     79 @wraps(meth)
     80 def method(self, *args, **kwargs):
     81     if self.ndim == 1:
---> 82         return meth(self, *args, **kwargs)
     84     flags = self._ndarray.flags
     85     flat = self.ravel("K")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/arrays/datetimes.py:1115, in DatetimeArray.tz_localize(self, tz, ambiguous, nonexistent)
   1112     tz = timezones.maybe_get_tz(tz)
   1113     # Convert to UTC
-> 1115     new_dates = tzconversion.tz_localize_to_utc(
   1116         self.asi8,
   1117         tz,
   1118         ambiguous=ambiguous,
   1119         nonexistent=nonexistent,
   1120         creso=self._creso,
   1121     )
   1122 new_dates_dt64 = new_dates.view(f"M8[{self.unit}]")
   1123 dtype = tz_to_dtype(tz, unit=self.unit)

File pandas/_libs/tslibs/tzconversion.pyx:530, in pandas._libs.tslibs.tzconversion.tz_localize_to_utc()
--> 530 'Could not get source, probably due dynamically evaluated source code.'
ValueError: 2015-03-29 02:30:00 is a nonexistent time due to daylight savings time. Try using the 'nonexistent' argument.
```

존재하지 않는 시간을 `NaT`로 변환하거나 시간을 이동합니다.

```ipython
In [516]: dti
Out[516]: 
DatetimeIndex(['2015-03-29 02:30:00', '2015-03-29 03:30:00',
               '2015-03-29 04:30:00'],
              dtype='datetime64[us]', freq='h')

In [517]: dti.tz_localize("Europe/Warsaw", nonexistent="shift_forward")
Out[517]: 
DatetimeIndex(['2015-03-29 03:00:00+02:00', '2015-03-29 03:30:00+02:00',
               '2015-03-29 04:30:00+02:00'],
              dtype='datetime64[us, Europe/Warsaw]', freq=None)

In [518]: dti.tz_localize("Europe/Warsaw", nonexistent="shift_backward")
Out[518]: 
DatetimeIndex(['2015-03-29 01:59:59.999999+01:00',
                      '2015-03-29 03:30:00+02:00',
                      '2015-03-29 04:30:00+02:00'],
              dtype='datetime64[us, Europe/Warsaw]', freq=None)

In [519]: dti.tz_localize("Europe/Warsaw", nonexistent=pd.Timedelta(1, unit="h"))
Out[519]: 
DatetimeIndex(['2015-03-29 03:30:00+02:00', '2015-03-29 03:30:00+02:00',
               '2015-03-29 04:30:00+02:00'],
              dtype='datetime64[us, Europe/Warsaw]', freq=None)

In [520]: dti.tz_localize("Europe/Warsaw", nonexistent="NaT")
Out[520]: 
DatetimeIndex(['NaT', '2015-03-29 03:30:00+02:00',
               '2015-03-29 04:30:00+02:00'],
              dtype='datetime64[us, Europe/Warsaw]', freq=None)
```

### 시간대가 있는 Series의 연산

시간대 정보가 **없는** 값의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 `datetime64[us]` dtype으로 표현됩니다.

```ipython
In [521]: s_naive = pd.Series(pd.date_range("20130101", periods=3))

In [522]: s_naive
Out[522]: 
0   2013-01-01
1   2013-01-02
2   2013-01-03
dtype: datetime64[us]
```

시간대 정보가 **있는** 값의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 `datetime64[us, tz]` dtype으로 표현되며, 여기서 `tz`는 시간대입니다

```ipython
In [523]: s_aware = pd.Series(pd.date_range("20130101", periods=3, tz="US/Eastern"))

In [524]: s_aware
Out[524]: 
0   2013-01-01 00:00:00-05:00
1   2013-01-02 00:00:00-05:00
2   2013-01-03 00:00:00-05:00
dtype: datetime64[us, US/Eastern]
```

이 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 시간대 정보는 모두 `.dt` 접근자로 조작할 수 있습니다. [dt 접근자 섹션](basics.md#basics-dt-accessors)을 참고하세요.

예를 들어 시간대 정보가 없는 타임스탬프를 현지화하고 시간대 정보가 있는 것으로 변환하려면 다음과 같이 합니다.

```ipython
In [525]: s_naive.dt.tz_localize("UTC").dt.tz_convert("US/Eastern")
Out[525]: 
0   2012-12-31 19:00:00-05:00
1   2013-01-01 19:00:00-05:00
2   2013-01-02 19:00:00-05:00
dtype: datetime64[us, US/Eastern]
```

시간대 정보는 `astype` 메서드로도 조작할 수 있습니다. 이 메서드는 시간대 정보가 있는 서로 다른 dtype 사이에서 변환할 수 있습니다.

```ipython
# convert to a new time zone
In [526]: s_aware.astype("datetime64[us, CET]")
Out[526]: 
0   2013-01-01 06:00:00+01:00
1   2013-01-02 06:00:00+01:00
2   2013-01-03 06:00:00+01:00
dtype: datetime64[us, CET]
```

참고

`Series`에 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를 사용하면 데이터의 NumPy 배열을 반환합니다. NumPy는 (현지 시간대로 *출력하더라도*!) 현재 시간대를 지원하지 않으므로, 시간대 정보가 있는 데이터에 대해서는 Timestamp의 object 배열이 반환됩니다.

```ipython
In [527]: s_naive.to_numpy()
Out[527]: 
array(['2013-01-01T00:00:00.000000', '2013-01-02T00:00:00.000000',
       '2013-01-03T00:00:00.000000'], dtype='datetime64[us]')

In [528]: s_aware.to_numpy()
Out[528]: 
array([Timestamp('2013-01-01 00:00:00-0500', tz='US/Eastern'),
       Timestamp('2013-01-02 00:00:00-0500', tz='US/Eastern'),
       Timestamp('2013-01-03 00:00:00-0500', tz='US/Eastern')],
      dtype=object)
```

이 object dtype 기본값은 네이티브 `datetime64` 배열보다 상당히 느리고 메모리를 더 많이 사용합니다. 더 나은 성능을 위해 명시적인 `dtype`을 전달하세요.

```ipython
In [529]: s_aware.to_numpy(dtype="datetime64[us]")
Out[529]: 
array(['2013-01-01T05:00:00.000000', '2013-01-02T05:00:00.000000',
       '2013-01-03T05:00:00.000000'], dtype='datetime64[us]')
```

이는 UTC로 변환하고 시간대를 삭제하여 네이티브 `datetime64` 배열을 반환합니다. (예컨대 Series로 다시 변환할 때) 요소별 시간대 정보를 보존해야 하면 `dtype=object`를 명시적으로 사용하세요.

```ipython
In [530]: pd.Series(s_aware.to_numpy(dtype=object))
Out[530]: 
0   2013-01-01 00:00:00-05:00
1   2013-01-02 00:00:00-05:00
2   2013-01-03 00:00:00-05:00
dtype: datetime64[us, US/Eastern]
```
