<!-- 원문: https://pandas.pydata.org/docs/user_guide/timedeltas.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 시간 차이(timedelta)

timedelta는 시간의 차이이며 일, 시, 분, 초 같은 차이 단위로 표현합니다. 양수일 수도 있고 음수일 수도 있습니다.

`Timedelta`는 `datetime.timedelta`의 서브클래스이며 비슷하게 동작하지만, `np.timedelta64` 타입과의 호환성과 여러 가지 자체 표현, 파싱, 어트리뷰트를 제공합니다.

## 파싱

[ISO 8601 Duration](https://en.wikipedia.org/wiki/ISO_8601#Durations) 문자열을 포함한 여러 인수로 `Timedelta` 스칼라를 구성할 수 있습니다.

```ipython
In [1]: import datetime

# strings
In [2]: pd.Timedelta("1 days")
Out[2]: Timedelta('1 days 00:00:00')

In [3]: pd.Timedelta("1 days 00:00:00")
Out[3]: Timedelta('1 days 00:00:00')

In [4]: pd.Timedelta("1 days 2 hours")
Out[4]: Timedelta('1 days 02:00:00')

In [5]: pd.Timedelta("-1 days 2 min 3us")
Out[5]: Timedelta('-2 days +23:57:59.999997')

# like datetime.timedelta
# note: these MUST be specified as keyword arguments
In [6]: pd.Timedelta(days=1, seconds=1)
Out[6]: Timedelta('1 days 00:00:01')

# integers with a unit
In [7]: pd.Timedelta(1, unit="D")
Out[7]: Timedelta('1 days 00:00:00')

# from a datetime.timedelta/np.timedelta64
In [8]: pd.Timedelta(datetime.timedelta(days=1, seconds=1))
Out[8]: Timedelta('1 days 00:00:01')

In [9]: pd.Timedelta(np.timedelta64(1, "ms"))
Out[9]: Timedelta('0 days 00:00:00.001000')

# negative Timedeltas have this string repr
# to be more consistent with datetime.timedelta conventions
In [10]: pd.Timedelta("-1us")
Out[10]: Timedelta('-1 days +23:59:59.999999')

# a NaT
In [11]: pd.Timedelta("nan")
Out[11]: NaT

In [12]: pd.Timedelta("nat")
Out[12]: NaT

# ISO 8601 Duration strings
In [13]: pd.Timedelta("P0DT0H1M0S")
Out[13]: Timedelta('0 days 00:01:00')

In [14]: pd.Timedelta("P0DT0H0M0.000000123S")
Out[14]: Timedelta('0 days 00:00:00.000000123')
```

[DateOffset](timeseries.md#timeseries-offsets)(`Hour, Minute, Second, Milli, Micro, Nano`)도 구성에 사용할 수 있습니다.

```ipython
In [15]: pd.Timedelta(pd.offsets.Second(2))
Out[15]: Timedelta('0 days 00:00:02')
```

나아가 스칼라 사이의 연산은 또 다른 스칼라 `Timedelta`를 산출합니다.

```ipython
In [16]: pd.Timedelta(pd.offsets.Hour(48)) + pd.Timedelta(pd.offsets.Second(2)) + pd.Timedelta(
   ....:     "00:00:00.000123"
   ....: )
   ....: 
Out[16]: Timedelta('2 days 00:00:02.000123')
```

### to_timedelta

최상위 `pd.to_timedelta`를 사용하면 인식되는 timedelta 형식/값의 스칼라, 배열, 리스트, Series를 `Timedelta` 타입으로 변환할 수 있습니다. 입력이 Series이면 Series를, 스칼라와 비슷하면 스칼라를 구성하고, 그렇지 않으면 `TimedeltaIndex`를 출력합니다.

단일 문자열을 Timedelta로 파싱할 수 있습니다.

```ipython
In [17]: pd.to_timedelta("1 days 06:05:01.00003")
Out[17]: Timedelta('1 days 06:05:01.000030')

In [18]: pd.to_timedelta("15.5us")
Out[18]: Timedelta('0 days 00:00:00.000015500')
```

또는 문자열의 리스트/배열을 파싱할 수 있습니다.

```ipython
In [19]: pd.to_timedelta(["1 days 06:05:01.00003", "15.5us", "nan"])
Out[19]: 
TimedeltaIndex(['1 days 06:05:01.000030000', '0 days 00:00:00.000015500', NaT],
               dtype='timedelta64[ns]', freq=None)
```

`unit` 키워드 인수는 입력이 숫자일 때 Timedelta의 단위를 지정합니다.

```ipython
In [20]: pd.to_timedelta(np.arange(5), unit="s")
Out[20]: 
TimedeltaIndex(['0 days 00:00:00', '0 days 00:00:01', '0 days 00:00:02',
                '0 days 00:00:03', '0 days 00:00:04'],
               dtype='timedelta64[us]', freq=None)

In [21]: pd.to_timedelta(np.arange(5), unit="D")
Out[21]: 
TimedeltaIndex(['0 days', '1 days', '2 days', '3 days', '4 days'],
               dtype='timedelta64[us]', freq=None)
```

경고

문자열이나 문자열의 배열을 입력으로 전달하면 `unit` 키워드 인수는 무시됩니다. 단위 없는 문자열을 전달하면 기본 단위인 나노초로 간주합니다.

### Timedelta의 한계

[`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)")는 시간을 나타내는 데 64비트 정수를 사용하므로 나타낼 수 있는 범위는 선택한 해상도(`unit`)에 따라 다릅니다. 클래스 수준의 어트리뷰트 [`Timedelta.min`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.min.html#pandas.Timedelta.min "(pandasref에서)"), [`Timedelta.max`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.max.html#pandas.Timedelta.max "(pandasref에서)"), [`Timedelta.resolution`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.resolution.html#pandas.Timedelta.resolution "(pandasref에서)")은 기본적으로 나노초의 한계를 나타냅니다.

```ipython
In [22]: pd.Timedelta.min
Out[22]: Timedelta('-106752 days +00:12:43.145224193')

In [23]: pd.Timedelta.max
Out[23]: Timedelta('106751 days 23:47:16.854775807')

In [24]: pd.Timedelta.resolution
Out[24]: Timedelta('0 days 00:00:00.000000001')
```

[`Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)") *인스턴스*에서 같은 어트리뷰트는 그 인스턴스 해상도의 경계와 간격 크기를 나타냅니다.

```ipython
In [25]: td = pd.Timedelta(1, unit="s")

In [26]: td.min
Out[26]: Timedelta('-106751992 days +19:59:05.224193')

In [27]: td.max
Out[27]: Timedelta('106751991 days 04:00:54.775807')

In [28]: td.resolution
Out[28]: Timedelta('0 days 00:00:00.000001')
```

서로 다른 해상도는 [`Timedelta.as_unit()`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.as_unit.html#pandas.Timedelta.as_unit "(pandasref에서)")으로 상호 변환할 수 있습니다.

## 연산

Series/DataFrame에 대해 연산할 수 있으며, `datetime64[ns]` Series나 `Timestamps`에 대한 뺄셈 연산으로 `timedelta64[ns]` Series를 구성할 수 있습니다.

```ipython
In [29]: s = pd.Series(pd.date_range("2012-1-1", periods=3, freq="D"))

In [30]: td = pd.Series([pd.Timedelta(days=i) for i in range(3)])

In [31]: df = pd.DataFrame({"A": s, "B": td})

In [32]: df
Out[32]: 
           A      B
0 2012-01-01 0 days
1 2012-01-02 1 days
2 2012-01-03 2 days

In [33]: df["C"] = df["A"] + df["B"]

In [34]: df
Out[34]: 
           A      B          C
0 2012-01-01 0 days 2012-01-01
1 2012-01-02 1 days 2012-01-03
2 2012-01-03 2 days 2012-01-05

In [35]: df.dtypes
Out[35]: 
A     datetime64[us]
B    timedelta64[us]
C     datetime64[us]
dtype: object

In [36]: s - s.max()
Out[36]: 
0   -2 days
1   -1 days
2    0 days
dtype: timedelta64[us]

In [37]: s - datetime.datetime(2011, 1, 1, 3, 5)
Out[37]: 
0   364 days 20:55:00
1   365 days 20:55:00
2   366 days 20:55:00
dtype: timedelta64[us]

In [38]: s + datetime.timedelta(minutes=5)
Out[38]: 
0   2012-01-01 00:05:00
1   2012-01-02 00:05:00
2   2012-01-03 00:05:00
dtype: datetime64[us]

In [39]: s + pd.offsets.Minute(5)
Out[39]: 
0   2012-01-01 00:05:00
1   2012-01-02 00:05:00
2   2012-01-03 00:05:00
dtype: datetime64[us]

In [40]: s + pd.offsets.Minute(5) + pd.offsets.Milli(5)
Out[40]: 
0   2012-01-01 00:05:00.005
1   2012-01-02 00:05:00.005
2   2012-01-03 00:05:00.005
dtype: datetime64[us]
```

`timedelta64[ns]` series의 스칼라를 사용한 연산:

```ipython
In [41]: y = s - s[0]

In [42]: y
Out[42]: 
0   0 days
1   1 days
2   2 days
dtype: timedelta64[us]
```

`NaT` 값이 있는 timedelta Series가 지원됩니다.

```ipython
In [43]: y = s - s.shift()

In [44]: y
Out[44]: 
0      NaT
1   1 days
2   1 days
dtype: timedelta64[us]
```

datetime과 마찬가지로 `np.nan`을 사용해 요소를 `NaT`로 설정할 수 있습니다.

```ipython
In [45]: y[1] = np.nan

In [46]: y
Out[46]: 
0      NaT
1      NaT
2   1 days
dtype: timedelta64[us]
```

피연산자는 반대 순서로 나올 수도 있습니다(단일 객체와 Series의 연산).

```ipython
In [47]: s.max() - s
Out[47]: 
0   2 days
1   1 days
2   0 days
dtype: timedelta64[us]

In [48]: datetime.datetime(2011, 1, 1, 3, 5) - s
Out[48]: 
0   -365 days +03:05:00
1   -366 days +03:05:00
2   -367 days +03:05:00
dtype: timedelta64[us]

In [49]: datetime.timedelta(minutes=5) + s
Out[49]: 
0   2012-01-01 00:05:00
1   2012-01-02 00:05:00
2   2012-01-03 00:05:00
dtype: datetime64[us]
```

프레임에서 `min, max`와 이에 대응하는 `idxmin, idxmax` 연산이 지원됩니다.

```ipython
In [50]: A = s - pd.Timestamp("20120101") - pd.Timedelta("00:05:05")

In [51]: B = s - pd.Series(pd.date_range("2012-1-2", periods=3, freq="D"))

In [52]: df = pd.DataFrame({"A": A, "B": B})

In [53]: df
Out[53]: 
                  A       B
0 -1 days +23:54:55 -1 days
1   0 days 23:54:55 -1 days
2   1 days 23:54:55 -1 days

In [54]: df.min()
Out[54]: 
A   -1 days +23:54:55
B   -1 days +00:00:00
dtype: timedelta64[us]

In [55]: df.min(axis=1)
Out[55]: 
0   -1 days
1   -1 days
2   -1 days
dtype: timedelta64[us]

In [56]: df.idxmin()
Out[56]: 
A    0
B    0
dtype: int64

In [57]: df.idxmax()
Out[57]: 
A    2
B    0
dtype: int64
```

`min, max, idxmin, idxmax` 연산은 Series에서도 지원됩니다. 스칼라 결과는 `Timedelta`입니다.

```ipython
In [58]: df.min().max()
Out[58]: Timedelta('-1 days +23:54:55')

In [59]: df.min(axis=1).min()
Out[59]: Timedelta('-1 days +00:00:00')

In [60]: df.min().idxmax()
Out[60]: 'A'

In [61]: df.min(axis=1).idxmin()
Out[61]: 0
```

timedelta에 fillna를 사용할 수 있으며, timedelta를 전달해 특정 값을 얻습니다.

```ipython
In [62]: y.fillna(pd.Timedelta(0))
Out[62]: 
0   0 days
1   0 days
2   1 days
dtype: timedelta64[us]

In [63]: y.fillna(pd.Timedelta(10, unit="s"))
Out[63]: 
0   0 days 00:00:10
1   0 days 00:00:10
2   1 days 00:00:00
dtype: timedelta64[us]

In [64]: y.fillna(pd.Timedelta("-1 days, 00:00:05"))
Out[64]: 
0   -1 days +00:00:05
1   -1 days +00:00:05
2     1 days 00:00:00
dtype: timedelta64[us]
```

`Timedeltas`의 부호를 바꾸거나, 곱하거나, `abs`를 사용할 수도 있습니다.

```ipython
In [65]: td1 = pd.Timedelta("-1 days 2 hours 3 seconds")

In [66]: td1
Out[66]: Timedelta('-2 days +21:59:57')

In [67]: -1 * td1
Out[67]: Timedelta('1 days 02:00:03')

In [68]: -td1
Out[68]: Timedelta('1 days 02:00:03')

In [69]: abs(td1)
Out[69]: Timedelta('1 days 02:00:03')
```

## 축소

`timedelta64[ns]`에 대한 숫자 축소 연산은 `Timedelta` 객체를 반환합니다. 평소와 같이 평가 중에 `NaT`는 건너뜁니다.

```ipython
In [70]: y2 = pd.Series(
   ....:     pd.to_timedelta(["-1 days +00:00:05", "nat", "-1 days +00:00:05", "1 days"])
   ....: )
   ....: 

In [71]: y2
Out[71]: 
0   -1 days +00:00:05
1                 NaT
2   -1 days +00:00:05
3     1 days 00:00:00
dtype: timedelta64[us]

In [72]: y2.mean()
Out[72]: Timedelta('-1 days +16:00:03.333334')

In [73]: y2.median()
Out[73]: Timedelta('-1 days +00:00:05')

In [74]: y2.quantile(0.1)
Out[74]: Timedelta('-1 days +00:00:05')

In [75]: y2.sum()
Out[75]: Timedelta('-1 days +00:00:10')
```

## 빈도 변환

timedelta Series, `TimedeltaIndex`, `Timedelta`는 특정 timedelta dtype으로 astype하여 다른 빈도로 변환할 수 있습니다.

```ipython
In [76]: december = pd.Series(pd.date_range("20121201", periods=4))

In [77]: january = pd.Series(pd.date_range("20130101", periods=4))

In [78]: td = january - december

In [79]: td[2] += datetime.timedelta(minutes=5, seconds=3)

In [80]: td[3] = np.nan

In [81]: td
Out[81]: 
0   31 days 00:00:00
1   31 days 00:00:00
2   31 days 00:05:03
3                NaT
dtype: timedelta64[us]

# to seconds
In [82]: td.astype("timedelta64[s]")
Out[82]: 
0   31 days 00:00:00
1   31 days 00:00:00
2   31 days 00:05:03
3                NaT
dtype: timedelta64[s]
```

지원되는 “s”, “ms”, “us”, “ns” 외의 timedelta64 해상도에 대해서는 다른 timedelta 객체로 나누는 것이 대안입니다. NumPy 스칼라로 나누는 것은 참 나눗셈이지만 astype은 내림 나눗셈과 같다는 점에 유의하세요.

```ipython
# to days
In [83]: td / np.timedelta64(1, "D")
Out[83]: 
0    31.000000
1    31.000000
2    31.003507
3          NaN
dtype: float64
```

`timedelta64[ns]` Series를 정수나 정수 Series로 나누거나 곱하면 dtype이 `timedelta64[ns]`인 또 다른 Series가 나옵니다.

```ipython
In [84]: td * -1
Out[84]: 
0   -31 days +00:00:00
1   -31 days +00:00:00
2   -32 days +23:54:57
3                  NaT
dtype: timedelta64[us]

In [85]: td * pd.Series([1, 2, 3, 4])
Out[85]: 
0   31 days 00:00:00
1   62 days 00:00:00
2   93 days 00:15:09
3                NaT
dtype: timedelta64[us]
```

숫자로 곱하거나 나누면 timedelta 피연산자의 해상도(`unit`)가 유지됩니다. 결과가 그 단위의 정수배가 아니면 소수 부분이 0을 향해 잘리므로, 거친 해상도에서는 정밀도가 조용히 손실될 수 있습니다.

```ipython
In [86]: td_s = pd.Timedelta(1, unit="s").as_unit("s")

In [87]: td_s.unit
Out[87]: 's'

In [88]: td_s / 2
Out[88]: Timedelta('0 days 00:00:00')

In [89]: td_s * 1.99
Out[89]: Timedelta('0 days 00:00:01')

In [90]: ser_s = pd.Series([1, 2, 3], dtype="timedelta64[s]")

In [91]: ser_s / 2
Out[91]: 
0   0 days 00:00:00
1   0 days 00:00:01
2   0 days 00:00:01
dtype: timedelta64[s]
```

소수 부분이 중요하면 연산 전에 [`Timedelta.as_unit()`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.as_unit.html#pandas.Timedelta.as_unit "(pandasref에서)")이나 [`Series.dt.as_unit()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.as_unit.html#pandas.Series.dt.as_unit "(pandasref에서)")으로 더 세밀한 해상도로 변환하거나, 내림 나눗셈(`//`)을 사용해 반올림을 명시하세요.

```ipython
In [92]: td_s.as_unit("ms") / 2
Out[92]: Timedelta('0 days 00:00:00.500000')

In [93]: ser_s.dt.as_unit("ms") / 2
Out[93]: 
0   0 days 00:00:00.500000
1   0 days 00:00:01.000000
2   0 days 00:00:01.500000
dtype: timedelta64[ms]
```

해상도가 다른 timedelta 유사 또는 datetime 유사 피연산자 사이의 덧셈과 뺄셈은 두 해상도 중 더 세밀한 것을 반환하므로 이 연산에서는 정밀도가 손실되지 않습니다.

```ipython
In [94]: td_ms = pd.Timedelta(500, unit="ms").as_unit("ms")

In [95]: td_s + td_ms
Out[95]: Timedelta('0 days 00:00:01.500000')

In [96]: (td_s + td_ms).unit
Out[96]: 'ms'
```

`timedelta64[ns]` Series를 스칼라 `Timedelta`로 반올림 나눗셈(내림 나눗셈)하면 정수의 series가 나옵니다.

```ipython
In [97]: td // pd.Timedelta(days=3, hours=4)
Out[97]: 
0    9.0
1    9.0
2    9.0
3    NaN
dtype: float64

In [98]: pd.Timedelta(days=3, hours=4) // td
Out[98]: 
0    0.0
1    0.0
2    0.0
3    NaN
dtype: float64
```

`Timedelta`에는 다른 timedelta 유사 객체나 숫자 인수와 연산할 때의 mod(%)와 divmod 연산이 정의되어 있습니다.

```ipython
In [99]: pd.Timedelta(hours=37) % datetime.timedelta(hours=2)
Out[99]: Timedelta('0 days 01:00:00')

# divmod against a timedelta-like returns a pair (int, Timedelta)
In [100]: divmod(datetime.timedelta(hours=2), pd.Timedelta(minutes=11))
Out[100]: (10, Timedelta('0 days 00:10:00'))

# divmod against a numeric returns a pair (Timedelta, Timedelta)
In [101]: divmod(pd.Timedelta(hours=25), 86400000000000)
Out[101]: (Timedelta('0 days 00:00:00'), Timedelta('1 days 01:00:00'))
```

## 어트리뷰트

`days,seconds,microseconds,nanoseconds` 어트리뷰트를 사용해 `Timedelta`나 `TimedeltaIndex`의 여러 구성 요소에 직접 접근할 수 있습니다. 이들은 `datetime.timedelta`가 반환하는 값과 똑같습니다. 예를 들어 `.seconds` 어트리뷰트는 0 이상 1일 미만의 초 수를 나타냅니다. 이들의 부호는 `Timedelta`에 부호가 있는지에 따릅니다.

이 연산들은 `Series`의 `.dt` 프로퍼티를 통해 직접 접근할 수도 있습니다.

참고

이 어트리뷰트들은 `Timedelta`의 표시된 값이 아니라는 점에 유의하세요. 표시된 값을 가져오려면 `.components`를 사용하세요.

`Series`의 경우:

```ipython
In [102]: td.dt.days
Out[102]: 
0    31.0
1    31.0
2    31.0
3     NaN
dtype: float64

In [103]: td.dt.seconds
Out[103]: 
0      0.0
1      0.0
2    303.0
3      NaN
dtype: float64
```

스칼라 `Timedelta`의 필드 값에 직접 접근할 수 있습니다.

```ipython
In [104]: tds = pd.Timedelta("31 days 5 min 3 sec")

In [105]: tds.days
Out[105]: 31

In [106]: tds.seconds
Out[106]: 303

In [107]: (-tds).seconds
Out[107]: 86097
```

`.components` 프로퍼티를 사용하면 timedelta의 축약된 형태에 접근할 수 있습니다. 이는 `Series`와 비슷하게 인덱싱된 `DataFrame`을 반환합니다. 이들은 `Timedelta`의 *표시된* 값입니다.

```ipython
In [108]: td.dt.components
Out[108]: 
   days  hours  minutes  seconds  milliseconds  microseconds  nanoseconds
0  31.0    0.0      0.0      0.0           0.0           0.0          0.0
1  31.0    0.0      0.0      0.0           0.0           0.0          0.0
2  31.0    0.0      5.0      3.0           0.0           0.0          0.0
3   NaN    NaN      NaN      NaN           NaN           NaN          NaN

In [109]: td.dt.components.seconds
Out[109]: 
0    0.0
1    0.0
2    3.0
3    NaN
Name: seconds, dtype: float64
```

`.isoformat` 메서드를 사용해 `Timedelta`를 [ISO 8601 Duration](https://en.wikipedia.org/wiki/ISO_8601#Durations) 문자열로 변환할 수 있습니다

```ipython
In [110]: pd.Timedelta(
   .....:     days=6, minutes=50, seconds=3, milliseconds=10, microseconds=10, nanoseconds=12
   .....: ).isoformat()
   .....: 
Out[110]: 'P6DT0H50M3.010010012S'
```

## TimedeltaIndex

시간 차이가 있는 인덱스를 생성하려면 [`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html#pandas.TimedeltaIndex "(pandasref에서)")나 [`timedelta_range()`](https://pandas.pydata.org/docs/reference/api/pandas.timedelta_range.html#pandas.timedelta_range "(pandasref에서)") 생성자를 사용할 수 있습니다.

`TimedeltaIndex`에는 문자열 유사 객체, `Timedelta`, `timedelta`, `np.timedelta64` 객체를 전달할 수 있습니다. `np.nan/pd.NaT/nat`을 전달하면 결측값을 나타냅니다.

```ipython
In [111]: pd.TimedeltaIndex(
   .....:     [
   .....:         "1 days",
   .....:         "1 days, 00:00:05",
   .....:         np.timedelta64(2, "D"),
   .....:         datetime.timedelta(days=2, seconds=2),
   .....:     ]
   .....: )
   .....: 
Out[111]: 
TimedeltaIndex(['1 days 00:00:00', '1 days 00:00:05', '2 days 00:00:00',
                '2 days 00:00:02'],
               dtype='timedelta64[us]', freq=None)
```

만들 때 추론된 빈도를 인덱스의 빈도로 설정하려면 문자열 ‘infer’를 전달할 수 있습니다.

```ipython
In [112]: pd.TimedeltaIndex(["0 days", "10 days", "20 days"], freq="infer")
Out[112]: 
TimedeltaIndex(['0 days', '10 days', '20 days'], dtype='timedelta64[us]',
               freq='10D')
```

### 시간 차이의 범위 생성하기

[`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)")와 비슷하게 [`timedelta_range()`](https://pandas.pydata.org/docs/reference/api/pandas.timedelta_range.html#pandas.timedelta_range "(pandasref에서)")를 사용해 규칙적인 범위의 `TimedeltaIndex`를 구성할 수 있습니다. `timedelta_range`의 기본 빈도는 달력상의 하루입니다.

```ipython
In [113]: pd.timedelta_range(start="1 days", periods=5)
Out[113]: 
TimedeltaIndex(['1 days', '2 days', '3 days', '4 days', '5 days'],
               dtype='timedelta64[us]', freq='D')
```

`timedelta_range`에서는 `start`, `end`, `periods`의 여러 조합을 사용할 수 있습니다.

```ipython
In [114]: pd.timedelta_range(start="1 days", end="5 days")
Out[114]: 
TimedeltaIndex(['1 days', '2 days', '3 days', '4 days', '5 days'],
               dtype='timedelta64[us]', freq='D')

In [115]: pd.timedelta_range(end="10 days", periods=4)
Out[115]: 
TimedeltaIndex(['7 days', '8 days', '9 days', '10 days'],
               dtype='timedelta64[us]', freq='D')
```

`freq` 매개변수에는 다양한 [빈도 별칭](timeseries.md#timeseries-offset-aliases)을 전달할 수 있습니다.

```ipython
In [116]: pd.timedelta_range(start="1 days", end="2 days", freq="30min")
Out[116]: 
TimedeltaIndex(['1 days 00:00:00', '1 days 00:30:00', '1 days 01:00:00',
                '1 days 01:30:00', '1 days 02:00:00', '1 days 02:30:00',
                '1 days 03:00:00', '1 days 03:30:00', '1 days 04:00:00',
                '1 days 04:30:00', '1 days 05:00:00', '1 days 05:30:00',
                '1 days 06:00:00', '1 days 06:30:00', '1 days 07:00:00',
                '1 days 07:30:00', '1 days 08:00:00', '1 days 08:30:00',
                '1 days 09:00:00', '1 days 09:30:00', '1 days 10:00:00',
                '1 days 10:30:00', '1 days 11:00:00', '1 days 11:30:00',
                '1 days 12:00:00', '1 days 12:30:00', '1 days 13:00:00',
                '1 days 13:30:00', '1 days 14:00:00', '1 days 14:30:00',
                '1 days 15:00:00', '1 days 15:30:00', '1 days 16:00:00',
                '1 days 16:30:00', '1 days 17:00:00', '1 days 17:30:00',
                '1 days 18:00:00', '1 days 18:30:00', '1 days 19:00:00',
                '1 days 19:30:00', '1 days 20:00:00', '1 days 20:30:00',
                '1 days 21:00:00', '1 days 21:30:00', '1 days 22:00:00',
                '1 days 22:30:00', '1 days 23:00:00', '1 days 23:30:00',
                '2 days 00:00:00'],
               dtype='timedelta64[us]', freq='30min')

In [117]: pd.timedelta_range(start="1 days", periods=5, freq="2D5h")
Out[117]: 
TimedeltaIndex(['1 days 00:00:00', '3 days 05:00:00', '5 days 10:00:00',
                '7 days 15:00:00', '9 days 20:00:00'],
               dtype='timedelta64[us]', freq='53h')
```

`start`, `end`, `periods`를 지정하면 `start`부터 `end`까지(양 끝 포함) 균등한 간격의 timedelta 범위가 생성되며, 결과 `TimedeltaIndex`의 요소 수는 `periods`입니다.

```ipython
In [118]: pd.timedelta_range("0 days", "4 days", periods=5)
Out[118]: 
TimedeltaIndex(['0 days', '1 days', '2 days', '3 days', '4 days'],
               dtype='timedelta64[us]', freq=None)

In [119]: pd.timedelta_range("0 days", "4 days", periods=10)
Out[119]: 
TimedeltaIndex(['0 days 00:00:00', '0 days 10:40:00', '0 days 21:20:00',
                '1 days 08:00:00', '1 days 18:40:00', '2 days 05:20:00',
                '2 days 16:00:00', '3 days 02:40:00', '3 days 13:20:00',
                '4 days 00:00:00'],
               dtype='timedelta64[us]', freq=None)
```

### TimedeltaIndex 사용하기

다른 datetime 유사 인덱스인 `DatetimeIndex` 및 `PeriodIndex`와 비슷하게 `TimedeltaIndex`를 pandas 객체의 인덱스로 사용할 수 있습니다.

```ipython
In [120]: s = pd.Series(
   .....:     np.arange(100),
   .....:     index=pd.timedelta_range("1 days", periods=100, freq="h"),
   .....: )
   .....: 

In [121]: s
Out[121]: 
1 days 00:00:00     0
1 days 01:00:00     1
1 days 02:00:00     2
1 days 03:00:00     3
1 days 04:00:00     4
                   ..
4 days 23:00:00    95
5 days 00:00:00    96
5 days 01:00:00    97
5 days 02:00:00    98
5 days 03:00:00    99
Freq: h, Length: 100, dtype: int64
```

선택은 비슷하게 동작하며, 문자열 유사 객체와 슬라이스는 강제 변환됩니다.

```ipython
In [122]: s["1 day":"2 day"]
Out[122]: 
1 days 00:00:00     0
1 days 01:00:00     1
1 days 02:00:00     2
1 days 03:00:00     3
1 days 04:00:00     4
                   ..
2 days 19:00:00    43
2 days 20:00:00    44
2 days 21:00:00    45
2 days 22:00:00    46
2 days 23:00:00    47
Freq: h, Length: 48, dtype: int64

In [123]: s["1 day 01:00:00"]
Out[123]: np.int64(1)

In [124]: s[pd.Timedelta("1 day 1h")]
Out[124]: np.int64(1)
```

나아가 부분 문자열 선택을 사용할 수 있으며 범위는 추론됩니다.

```ipython
In [125]: s["1 day":"1 day 5 hours"]
Out[125]: 
1 days 00:00:00    0
1 days 01:00:00    1
1 days 02:00:00    2
1 days 03:00:00    3
1 days 04:00:00    4
1 days 05:00:00    5
Freq: h, dtype: int64
```

### 연산

마지막으로 `TimedeltaIndex`와 `DatetimeIndex`를 조합하면 NaT를 보존하는 특정 조합 연산을 할 수 있습니다.

```ipython
In [126]: tdi = pd.TimedeltaIndex(["1 days", pd.NaT, "2 days"])

In [127]: tdi.to_list()
Out[127]: [Timedelta('1 days 00:00:00'), NaT, Timedelta('2 days 00:00:00')]

In [128]: dti = pd.date_range("20130101", periods=3)

In [129]: dti.to_list()
Out[129]: 
[Timestamp('2013-01-01 00:00:00'),
 Timestamp('2013-01-02 00:00:00'),
 Timestamp('2013-01-03 00:00:00')]

In [130]: (dti + tdi).to_list()
Out[130]: [Timestamp('2013-01-02 00:00:00'), NaT, Timestamp('2013-01-05 00:00:00')]

In [131]: (dti - tdi).to_list()
Out[131]: [Timestamp('2012-12-31 00:00:00'), NaT, Timestamp('2013-01-01 00:00:00')]
```

### 변환

위에서 `Series`의 빈도를 변환한 것과 비슷하게 이 인덱스들을 변환해 다른 Index를 산출할 수 있습니다.

```ipython
In [132]: tdi / np.timedelta64(1, "s")
Out[132]: Index([86400.0, nan, 172800.0], dtype='float64')

In [133]: tdi.astype("timedelta64[s]")
Out[133]: TimedeltaIndex(['1 days', NaT, '2 days'], dtype='timedelta64[s]', freq=None)
```

스칼라 타입 연산도 동작합니다. 이들은 *다른* 타입의 인덱스를 반환할 수 있습니다.

```ipython
# adding or timedelta and date -> datelike
In [134]: tdi + pd.Timestamp("20130101")
Out[134]: 
DatetimeIndex(['2013-01-02', 'NaT', '2013-01-03'], dtype='datetime64[us]',
              freq=None)

# subtraction of a date and a timedelta -> datelike
# note that trying to subtract a date from a Timedelta will raise an exception
In [135]: (pd.Timestamp("20130101") - tdi).to_list()
Out[135]: [Timestamp('2012-12-31 00:00:00'), NaT, Timestamp('2012-12-30 00:00:00')]

# timedelta + timedelta -> timedelta
In [136]: tdi + pd.Timedelta("10 days")
Out[136]: TimedeltaIndex(['11 days', NaT, '12 days'], dtype='timedelta64[us]', freq=None)

# division can result in a Timedelta if the divisor is an integer
In [137]: tdi / 2
Out[137]: 
TimedeltaIndex(['0 days 12:00:00', NaT, '1 days 00:00:00'],
               dtype='timedelta64[us]', freq=None)

# or a float64 Index if the divisor is a Timedelta
In [138]: tdi / tdi[0]
Out[138]: Index([1.0, nan, 2.0], dtype='float64')
```

## 리샘플링

[시계열 리샘플링](timeseries.md#timeseries-resampling)과 비슷하게 `TimedeltaIndex`로 리샘플링할 수 있습니다.

```ipython
In [139]: s.resample("D").mean()
Out[139]: 
1 days    11.5
2 days    35.5
3 days    59.5
4 days    83.5
5 days    97.5
Freq: D, dtype: float64
```
