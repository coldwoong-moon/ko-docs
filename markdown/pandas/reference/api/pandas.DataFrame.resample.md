<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.resample.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.resample

**DataFrame.resample(*rule*, *closed=None*, *label=None*, *convention='start'*, *on=None*, *level=None*, *origin='start_day'*, *offset=None*, *group_keys=False*)**
  시계열 데이터를 리샘플링합니다.

  시계열의 빈도 변환과 리샘플링을 위한 편의 메서드입니다. 객체에 datetime 유사 인덱스(DatetimeIndex, PeriodIndex 또는 TimedeltaIndex)가 있어야 하며, 그렇지 않으면 호출하는 쪽에서 datetime 유사 Series/인덱스의 레이블을 `on`/`level` 키워드 매개변수에 전달해야 합니다.

  **매개변수:**
    **rule : DateOffset, Timedelta or str**
      목표 변환을 나타내는 오프셋 문자열 또는 객체입니다.

    **closed : {‘right’, ‘left’}, default None**
      구간의 어느 쪽이 닫혀 있는지를 나타냅니다. 모든 빈도 오프셋의 기본값은 ‘left’이지만, ‘ME’, ‘YE’, ‘QE’, ‘BME’, ‘BA’, ‘BQE’, ‘W’의 기본값은 모두 ‘right’입니다.

    **label : {‘right’, ‘left’}, default None**
      버킷에 레이블로 붙일 구간 경계를 나타냅니다. 모든 빈도 오프셋의 기본값은 ‘left’이지만, ‘ME’, ‘YE’, ‘QE’, ‘BME’, ‘BA’, ‘BQE’, ‘W’의 기본값은 모두 ‘right’입니다.

    **convention : {‘start’, ‘end’, ‘s’, ‘e’}, default ‘start’**
      PeriodIndex에만 해당하며, rule의 시작을 사용할지 끝을 사용할지 제어합니다.

    **on : str, 선택 사항**
      DataFrame의 경우 리샘플링에 인덱스 대신 사용할 열입니다. 열은 datetime과 유사해야 합니다.

    **level : str or int, optional**
      MultiIndex의 경우 리샘플링에 사용할 레벨(이름 또는 번호)입니다. level은 datetime과 유사해야 합니다.

    **origin : Timestamp or str, default ‘start_day’**
      그룹화를 조정할 기준 타임스탬프입니다. origin의 시간대는 인덱스의 시간대와 일치해야 합니다. 문자열이면 Timestamp로 변환할 수 있거나 다음 중 하나여야 합니다.

      - ‘epoch’: origin은 1970-01-01입니다
      - ‘start’: origin은 시계열의 첫 번째 값입니다
      - ‘start_day’: origin은 시계열 첫째 날의 자정입니다
      - ‘end’: origin은 시계열의 마지막 값입니다
      - ‘end_day’: origin은 마지막 날을 올림한 자정입니다

      참고

      Tick 빈도(즉, 시와 분 같은 고정 빈도)에만 적용되며, 시간대 정보가 없는 인덱스에서는 일 빈도에도 적용됩니다. 월이나 분기에는 적용되지 않습니다.

    **offset : Timedelta or str, default is None**
      origin에 더할 오프셋 timedelta입니다.

    **group_keys : bool, default False**
      리샘플링한 객체에 `.apply()`를 사용할 때 결과 인덱스에 그룹 키를 포함할지 여부입니다.

      버전 2.0.0에서 변경: 이제 `group_keys`의 기본값은 `False`입니다.

  **반환값:**
    **pandas.api.typing.Resampler**
      `Resampler` 객체입니다.

  더 보기

  **[`Series.resample`](pandas.Series.resample.md#pandas.Series.resample "pandas.Series.resample")**
    Series를 리샘플링합니다.

  **[`DataFrame.resample`](#pandas.DataFrame.resample "pandas.DataFrame.resample")**
    DataFrame을 리샘플링합니다.

  **[`groupby`](pandas.DataFrame.groupby.md#pandas.DataFrame.groupby "pandas.DataFrame.groupby")**
    매핑, 함수, 레이블 또는 레이블의 리스트로 Series/DataFrame을 그룹화합니다.

  **[`asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.asfreq.html#pandas.DataFrame.asfreq "(pandasref에서)")**
    그룹화하지 않고 주어진 빈도로 Series/DataFrame을 재인덱싱합니다.

  비고

  자세한 내용은 [사용자 안내서](https://pandas.pydata.org/pandas-docs/stable/user_guide/timeseries.html#resampling)를 참고하세요.

  오프셋 문자열에 대해 자세히 알아보려면 [이 링크](https://pandas.pydata.org/pandas-docs/stable/user_guide/timeseries.html#dateoffset-objects)를 참고하세요.

  예제

  먼저 1분 간격의 타임스탬프 9개로 Series를 만듭니다.

  ```python
  >>> index = pd.date_range("1/1/2000", periods=9, freq="min")
  >>> series = pd.Series(range(9), index=index)
  >>> series
  2000-01-01 00:00:00    0
  2000-01-01 00:01:00    1
  2000-01-01 00:02:00    2
  2000-01-01 00:03:00    3
  2000-01-01 00:04:00    4
  2000-01-01 00:05:00    5
  2000-01-01 00:06:00    6
  2000-01-01 00:07:00    7
  2000-01-01 00:08:00    8
  Freq: min, dtype: int64
  ```

  Series를 3분 구간으로 다운샘플링하고, 한 구간에 속하는 타임스탬프의 값을 합합니다.

  ```python
  >>> series.resample("3min").sum()
  2000-01-01 00:00:00     3
  2000-01-01 00:03:00    12
  2000-01-01 00:06:00    21
  Freq: 3min, dtype: int64
  ```

  위와 같이 Series를 3분 구간으로 다운샘플링하되, 각 구간의 레이블로 왼쪽 경계 대신 오른쪽 경계를 사용합니다. 레이블로 사용된 버킷의 값은 그 레이블이 붙은 버킷에 포함되지 않는다는 점에 유의하세요. 예를 들어 원래 Series에서 버킷 `2000-01-01 00:03:00`은 값 3을 담고 있지만, 리샘플링한 버킷 중 레이블이 `2000-01-01 00:03:00`인 버킷의 합에는 3이 포함되지 않습니다(포함되었다면 합은 3이 아니라 6이 됩니다).

  ```python
  >>> series.resample("3min", label="right").sum()
  2000-01-01 00:03:00     3
  2000-01-01 00:06:00    12
  2000-01-01 00:09:00    21
  Freq: 3min, dtype: int64
  ```

  이 값을 포함하려면 아래와 같이 구간의 오른쪽을 닫습니다.

  ```python
  >>> series.resample("3min", label="right", closed="right").sum()
  2000-01-01 00:00:00     0
  2000-01-01 00:03:00     6
  2000-01-01 00:06:00    15
  2000-01-01 00:09:00    15
  Freq: 3min, dtype: int64
  ```

  Series를 30초 구간으로 업샘플링합니다.

  ```python
  >>> series.resample("30s").asfreq()[0:5]  # Select first 5 rows
  2000-01-01 00:00:00   0.0
  2000-01-01 00:00:30   NaN
  2000-01-01 00:01:00   1.0
  2000-01-01 00:01:30   NaN
  2000-01-01 00:02:00   2.0
  Freq: 30s, dtype: float64
  ```

  Series를 30초 구간으로 업샘플링하고 `ffill` 메서드를 사용해 `NaN` 값을 채웁니다.

  ```python
  >>> series.resample("30s").ffill()[0:5]
  2000-01-01 00:00:00    0
  2000-01-01 00:00:30    0
  2000-01-01 00:01:00    1
  2000-01-01 00:01:30    1
  2000-01-01 00:02:00    2
  Freq: 30s, dtype: int64
  ```

  Series를 30초 구간으로 업샘플링하고 `bfill` 메서드를 사용해 `NaN` 값을 채웁니다.

  ```python
  >>> series.resample("30s").bfill()[0:5]
  2000-01-01 00:00:00    0
  2000-01-01 00:00:30    1
  2000-01-01 00:01:00    1
  2000-01-01 00:01:30    2
  2000-01-01 00:02:00    2
  Freq: 30s, dtype: int64
  ```

  `apply`로 사용자 정의 함수를 전달합니다

  ```python
  >>> def custom_resampler(arraylike):
  ...     return np.sum(arraylike) + 5
  >>> series.resample("3min").apply(custom_resampler)
  2000-01-01 00:00:00     8
  2000-01-01 00:03:00    17
  2000-01-01 00:06:00    26
  Freq: 3min, dtype: int64
  ```

  PeriodIndex가 있는 Series에서는 convention 키워드를 사용해 rule의 시작을 사용할지 끝을 사용할지 제어할 수 있습니다.

  ‘start’ convention을 사용해 연도를 분기로 리샘플링합니다. 값은 기간의 첫 번째 분기에 할당됩니다.

  ```python
  >>> s = pd.Series(
  ...     [1, 2], index=pd.period_range("2012-01-01", freq="Y", periods=2)
  ... )
  >>> s
  2012    1
  2013    2
  Freq: Y-DEC, dtype: int64
  >>> s.resample("Q", convention="start").asfreq()
  2012Q1    1.0
  2012Q2    NaN
  2012Q3    NaN
  2012Q4    NaN
  2013Q1    2.0
  2013Q2    NaN
  2013Q3    NaN
  2013Q4    NaN
  Freq: Q-DEC, dtype: float64
  ```

  ‘end’ convention을 사용해 분기를 월로 리샘플링합니다. 값은 기간의 마지막 달에 할당됩니다.

  ```python
  >>> q = pd.Series(
  ...     [1, 2, 3, 4], index=pd.period_range("2018-01-01", freq="Q", periods=4)
  ... )
  >>> q
  2018Q1    1
  2018Q2    2
  2018Q3    3
  2018Q4    4
  Freq: Q-DEC, dtype: int64
  >>> q.resample("M", convention="end").asfreq()
  2018-03    1.0
  2018-04    NaN
  2018-05    NaN
  2018-06    2.0
  2018-07    NaN
  2018-08    NaN
  2018-09    3.0
  2018-10    NaN
  2018-11    NaN
  2018-12    4.0
  Freq: M, dtype: float64
  ```

  DataFrame 객체에서는 on 키워드를 사용해 리샘플링에 인덱스 대신 사용할 열을 지정할 수 있습니다.

  ```python
  >>> df = pd.DataFrame([10, 11, 9, 13, 14, 18, 17, 19], columns=["price"])
  >>> df["volume"] = [50, 60, 40, 100, 50, 100, 40, 50]
  >>> df["week_starting"] = pd.date_range("01/01/2018", periods=8, freq="W")
  >>> df
     price  volume week_starting
  0     10      50    2018-01-07
  1     11      60    2018-01-14
  2      9      40    2018-01-21
  3     13     100    2018-01-28
  4     14      50    2018-02-04
  5     18     100    2018-02-11
  6     17      40    2018-02-18
  7     19      50    2018-02-25
  >>> df.resample("ME", on="week_starting").mean()
                 price  volume
  week_starting
  2018-01-31     10.75    62.5
  2018-02-28     17.00    60.0
  ```

  MultiIndex가 있는 DataFrame에서는 level 키워드를 사용해 리샘플링을 수행할 레벨을 지정할 수 있습니다.

  ```python
  >>> days = pd.date_range("1/1/2000", periods=4, freq="D")
  >>> df2 = pd.DataFrame(
  ...     [
  ...         [10, 50],
  ...         [11, 60],
  ...         [9, 40],
  ...         [13, 100],
  ...         [14, 50],
  ...         [18, 100],
  ...         [17, 40],
  ...         [19, 50],
  ...     ],
  ...     columns=["price", "volume"],
  ...     index=pd.MultiIndex.from_product([days, ["morning", "afternoon"]]),
  ... )
  >>> df2
                        price  volume
  2000-01-01 morning       10      50
             afternoon     11      60
  2000-01-02 morning        9      40
             afternoon     13     100
  2000-01-03 morning       14      50
             afternoon     18     100
  2000-01-04 morning       17      40
             afternoon     19      50
  >>> df2.resample("D", level=0).sum()
              price  volume
  2000-01-01     21     110
  2000-01-02     22     140
  2000-01-03     32     150
  2000-01-04     36      90
  ```

  고정된 타임스탬프를 기준으로 구간의 시작을 조정하려면 다음과 같이 합니다.

  ```python
  >>> start, end = "2000-10-01 23:30:00", "2000-10-02 00:30:00"
  >>> rng = pd.date_range(start, end, freq="7min")
  >>> ts = pd.Series(np.arange(len(rng)) * 3, index=rng)
  >>> ts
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

  ```python
  >>> ts.resample("17min").sum()
  2000-10-01 23:14:00     0
  2000-10-01 23:31:00     9
  2000-10-01 23:48:00    21
  2000-10-02 00:05:00    54
  2000-10-02 00:22:00    24
  Freq: 17min, dtype: int64
  ```

  ```python
  >>> ts.resample("17min", origin="epoch").sum()
  2000-10-01 23:18:00     0
  2000-10-01 23:35:00    18
  2000-10-01 23:52:00    27
  2000-10-02 00:09:00    39
  2000-10-02 00:26:00    24
  Freq: 17min, dtype: int64
  ```

  ```python
  >>> ts.resample("17min", origin="2000-01-01").sum()
  2000-10-01 23:24:00     3
  2000-10-01 23:41:00    15
  2000-10-01 23:58:00    45
  2000-10-02 00:15:00    45
  Freq: 17min, dtype: int64
  ```

  offset Timedelta로 구간의 시작을 조정하려는 경우 다음 두 줄은 동등합니다.

  ```python
  >>> ts.resample("17min", origin="start").sum()
  2000-10-01 23:30:00     9
  2000-10-01 23:47:00    21
  2000-10-02 00:04:00    54
  2000-10-02 00:21:00    24
  Freq: 17min, dtype: int64
  ```

  ```python
  >>> ts.resample("17min", offset="23h30min").sum()
  2000-10-01 23:30:00     9
  2000-10-01 23:47:00    21
  2000-10-02 00:04:00    54
  2000-10-02 00:21:00    24
  Freq: 17min, dtype: int64
  ```

  가장 큰 Timestamp를 구간의 끝으로 사용하려면 다음과 같이 합니다.

  ```python
  >>> ts.resample("17min", origin="end").sum()
  2000-10-01 23:35:00     0
  2000-10-01 23:52:00    18
  2000-10-02 00:09:00    27
  2000-10-02 00:26:00    63
  Freq: 17min, dtype: int64
  ```

  start_day와 달리 end_day를 사용하면 가장 큰 Timestamp를 올림한 자정을 구간의 끝으로 사용하고 데이터가 없는 구간을 삭제할 수 있습니다.

  ```python
  >>> ts.resample("17min", origin="end_day").sum()
  2000-10-01 23:38:00     3
  2000-10-01 23:55:00    15
  2000-10-02 00:12:00    45
  2000-10-02 00:29:00    45
  Freq: 17min, dtype: int64
  ```
