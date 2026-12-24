<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Grouper.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Grouper

**class pandas.Grouper(args*, *kwargs*)**
  Grouper를 사용하면 객체에 대한 groupby 지시를 지정할 수 있습니다.

  이 지정은 key 매개변수를 통해 열을 선택하거나, level 매개변수를 지정한 경우 대상 객체의 인덱스 레벨을 선택합니다.

  `level`을 Grouper와 groupby 모두에 키워드로 전달하면 Grouper에 전달한 값이 우선합니다.

  **매개변수:**
    ***args**
      현재 사용되지 않으며, 향후 사용을 위해 예약되어 있습니다.

    **kwargs**
      Grouper에 전달할 키워드 인수의 딕셔너리입니다.

  어트리뷰트

  |  |  |
  | --- | --- |
  | **key** | (str, 기본값 None) 대상의 그룹화 열을 선택하는 groupby 키입니다. |
  | **level** | (이름/숫자, 기본값 None) 대상 인덱스의 레벨입니다. |
  | **freq** | (str / 빈도 객체, 기본값 None) (key 또는 level을 통한) 대상 선택이 datetime형 객체이면 지정한 빈도로 그룹화합니다. 사용 가능한 빈도의 전체 명세는 [여기](../../user_guide/timeseries.md#timeseries-offset-aliases)를 참고하세요. |
  | **sort** | (bool, 기본값 False) 결과 레이블을 정렬할지 여부입니다. |
  | **closed** | ({‘left’ 또는 ‘right’}) 구간의 닫힌 끝입니다. freq 매개변수를 전달할 때만 사용합니다. |
  | **label** | ({‘left’ 또는 ‘right’}) 레이블에 사용할 구간 경계입니다. freq 매개변수를 전달할 때만 사용합니다. |
  | **convention** | ({‘start’, ‘end’, ‘e’, ‘s’}) grouper가 PeriodIndex이고 freq 매개변수를 전달한 경우에 사용합니다. |
  | **origin** | (Timestamp 또는 str, 기본값 ‘start_day’) 그룹화를 조정할 기준 타임스탬프입니다. origin의 시간대는 인덱스의 시간대와 일치해야 합니다. 문자열이면 다음 중 하나여야 합니다. - ‘epoch’: origin은 1970-01-01입니다. - ‘start’: origin은 시계열의 첫 번째 값입니다. - ‘start_day’: origin은 시계열 첫날의 자정입니다. - ‘end’: origin은 시계열의 마지막 값입니다. - ‘end_day’: origin은 마지막 날을 올림한 자정입니다. |
  | **offset** | (Timedelta 또는 str, 기본값 None) origin에 더할 오프셋 timedelta입니다. |
  | **dropna** | (bool, 기본값 True) True이고 그룹 키에 NA 값이 있으면 NA 값을 해당 행/열과 함께 삭제합니다. False이면 NA 값도 그룹의 키로 처리합니다. |

  **반환값:**
    **Grouper or pandas.api.typing.TimeGrouper**
      `freq`가 `None`이 아니면 TimeGrouper를 반환합니다. 그렇지 않으면 Grouper를 반환합니다.

  더 보기

  **[`Series.groupby`](pandas.Series.groupby.md#pandas.Series.groupby "pandas.Series.groupby")**
    Series에 groupby 함수를 적용합니다.

  **[`DataFrame.groupby`](pandas.DataFrame.groupby.md#pandas.DataFrame.groupby "pandas.DataFrame.groupby")**
    groupby 함수를 적용합니다.

  예제

  `df.groupby(pd.Grouper(key="Animal"))`은 `df.groupby('Animal')`과 같습니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "Animal": ["Falcon", "Parrot", "Falcon", "Falcon", "Parrot"],
  ...         "Speed": [100, 5, 200, 300, 15],
  ...     }
  ... )
  >>> df
     Animal  Speed
  0  Falcon    100
  1  Parrot      5
  2  Falcon    200
  3  Falcon    300
  4  Parrot     15
  >>> df.groupby(pd.Grouper(key="Animal")).mean()
          Speed
  Animal
  Falcon  200.0
  Parrot   10.0
  ```

  ‘Publish date’ 열에 리샘플링 연산을 지정합니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "Publish date": [
  ...             pd.Timestamp("2000-01-02"),
  ...             pd.Timestamp("2000-01-02"),
  ...             pd.Timestamp("2000-01-09"),
  ...             pd.Timestamp("2000-01-16"),
  ...         ],
  ...         "ID": [0, 1, 2, 3],
  ...         "Price": [10, 20, 30, 40],
  ...     }
  ... )
  >>> df
    Publish date  ID  Price
  0   2000-01-02   0     10
  1   2000-01-02   1     20
  2   2000-01-09   2     30
  3   2000-01-16   3     40
  >>> df.groupby(pd.Grouper(key="Publish date", freq="1W")).mean()
                 ID  Price
  Publish date
  2000-01-02    0.5   15.0
  2000-01-09    2.0   30.0
  2000-01-16    3.0   40.0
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
  >>> ts.groupby(pd.Grouper(freq="17min")).sum()
  2000-10-01 23:14:00     0
  2000-10-01 23:31:00     9
  2000-10-01 23:48:00    21
  2000-10-02 00:05:00    54
  2000-10-02 00:22:00    24
  Freq: 17min, dtype: int64
  ```

  ```python
  >>> ts.groupby(pd.Grouper(freq="17min", origin="epoch")).sum()
  2000-10-01 23:18:00     0
  2000-10-01 23:35:00    18
  2000-10-01 23:52:00    27
  2000-10-02 00:09:00    39
  2000-10-02 00:26:00    24
  Freq: 17min, dtype: int64
  ```

  ```python
  >>> ts.groupby(pd.Grouper(freq="17min", origin="2000-01-01")).sum()
  2000-10-01 23:24:00     3
  2000-10-01 23:41:00    15
  2000-10-01 23:58:00    45
  2000-10-02 00:15:00    45
  Freq: 17min, dtype: int64
  ```

  offset Timedelta로 구간의 시작을 조정하려는 경우 다음 두 줄은 동등합니다.

  ```python
  >>> ts.groupby(pd.Grouper(freq="17min", origin="start")).sum()
  2000-10-01 23:30:00     9
  2000-10-01 23:47:00    21
  2000-10-02 00:04:00    54
  2000-10-02 00:21:00    24
  Freq: 17min, dtype: int64
  ```

  ```python
  >>> ts.groupby(pd.Grouper(freq="17min", offset="23h30min")).sum()
  2000-10-01 23:30:00     9
  2000-10-01 23:47:00    21
  2000-10-02 00:04:00    54
  2000-10-02 00:21:00    24
  Freq: 17min, dtype: int64
  ```

  사용 중단된 base 인수를 대체하려면 이제 offset을 사용할 수 있습니다. 이 예제에서는 base=2를 지정하는 것과 같습니다.

  ```python
  >>> ts.groupby(pd.Grouper(freq="17min", offset="2min")).sum()
  2000-10-01 23:16:00     0
  2000-10-01 23:33:00     9
  2000-10-01 23:50:00    36
  2000-10-02 00:07:00    39
  2000-10-02 00:24:00    24
  Freq: 17min, dtype: int64
  ```
