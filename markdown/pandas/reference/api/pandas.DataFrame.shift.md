<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.shift.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.shift

**DataFrame.shift(*periods=1*, *freq=None*, *axis=0*, *fill_value=<no_default>*, *suffix=None*)**
  원하는 기간 수만큼 인덱스를 이동하며, 선택적으로 시간 freq를 지정할 수 있습니다.

  freq를 전달하지 않으면 데이터를 다시 정렬(맞춤)하지 않고 인덱스를 이동합니다. freq를 전달하면(이 경우 인덱스는 날짜나 datetime이어야 하며, 그렇지 않으면 NotImplementedError가 발생합니다) periods와 freq를 사용해 인덱스를 증가시킵니다. 인덱스에 freq 또는 inferred_freq 어트리뷰트가 설정되어 있으면 “infer”로 지정해 freq를 추론할 수 있습니다.

  **매개변수:**
    **periods : int 또는 Sequence**
      이동할 기간 수입니다. 양수이거나 음수일 수 있습니다. 정수의 이터러블이면 각 정수만큼 한 번씩 데이터를 이동합니다. 이는 한 번에 한 값씩 이동하고 결과 프레임을 모두 연결하는 것과 동등합니다. 결과 열의 이름에는 이동 값이 접미사로 붙습니다. 기간이 여러 개이면 axis는 1이 아니어야 합니다.

    **freq : DateOffset, tseries.offsets, timedelta, or str, optional**
      tseries 모듈의 오프셋 또는 시간 규칙(예: ‘EOM’)입니다. freq를 지정하면 인덱스 값은 이동하지만 데이터는 다시 정렬(맞춤)하지 않습니다. 즉, 이동할 때 인덱스를 확장하고 원래 데이터를 보존하려면 freq를 사용하세요. freq를 “infer”로 지정하면 인덱스의 freq 또는 inferred_freq 어트리뷰트에서 추론합니다. 두 어트리뷰트가 모두 없으면 ValueError가 발생합니다.

    **axis : {0 or ‘index’, 1 or ‘columns’, None}, default None**
      이동 방향입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

    **fill_value : object, optional**
      새로 생긴 결측값에 사용할 스칼라 값입니다. 기본값은 self의 dtype에 따라 달라집니다. 불리언과 숫자 NumPy 데이터 타입에서는 `np.nan`을 사용합니다. datetime, timedelta, 기간(period) 데이터 등에서는 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)를 사용합니다. 확장 dtype에서는 `self.dtype.na_value`를 사용합니다.

    **suffix : str, 선택 사항**
      str이고 periods가 이터러블이면, 이동한 각 열 이름에서 열 이름 뒤와 이동 값 앞에 이 문자열을 추가합니다.

  **반환값:**
    **DataFrame**
      이동한 입력 객체의 사본입니다.

  더 보기

  **[`Index.shift`](https://pandas.pydata.org/docs/reference/api/pandas.Index.shift.html)**
    Index의 값을 이동합니다.

  **`DatetimeIndex.shift`**
    DatetimeIndex의 값을 이동합니다.

  **`PeriodIndex.shift`**
    PeriodIndex의 값을 이동합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [[10, 13, 17], [20, 23, 27], [15, 18, 22], [30, 33, 37], [45, 48, 52]],
  ...     columns=["Col1", "Col2", "Col3"],
  ...     index=pd.date_range("2020-01-01", "2020-01-05"),
  ... )
  >>> df
              Col1  Col2  Col3
  2020-01-01    10    13    17
  2020-01-02    20    23    27
  2020-01-03    15    18    22
  2020-01-04    30    33    37
  2020-01-05    45    48    52
  ```

  ```python
  >>> df.shift(periods=3)
              Col1  Col2  Col3
  2020-01-01   NaN   NaN   NaN
  2020-01-02   NaN   NaN   NaN
  2020-01-03   NaN   NaN   NaN
  2020-01-04  10.0  13.0  17.0
  2020-01-05  20.0  23.0  27.0
  ```

  ```python
  >>> df.shift(periods=1, axis="columns")
              Col1  Col2  Col3
  2020-01-01   NaN    10    13
  2020-01-02   NaN    20    23
  2020-01-03   NaN    15    18
  2020-01-04   NaN    30    33
  2020-01-05   NaN    45    48
  ```

  ```python
  >>> df.shift(periods=3, fill_value=0)
              Col1  Col2  Col3
  2020-01-01     0     0     0
  2020-01-02     0     0     0
  2020-01-03     0     0     0
  2020-01-04    10    13    17
  2020-01-05    20    23    27
  ```

  ```python
  >>> df.shift(periods=3, freq="D")
              Col1  Col2  Col3
  2020-01-04    10    13    17
  2020-01-05    20    23    27
  2020-01-06    15    18    22
  2020-01-07    30    33    37
  2020-01-08    45    48    52
  ```

  ```python
  >>> df.shift(periods=3, freq="infer")
              Col1  Col2  Col3
  2020-01-04    10    13    17
  2020-01-05    20    23    27
  2020-01-06    15    18    22
  2020-01-07    30    33    37
  2020-01-08    45    48    52
  ```

  ```python
  >>> df["Col1"].shift(periods=[0, 1, 2])
              Col1_0  Col1_1  Col1_2
  2020-01-01      10     NaN     NaN
  2020-01-02      20    10.0     NaN
  2020-01-03      15    20.0    10.0
  2020-01-04      30    15.0    20.0
  2020-01-05      45    30.0    15.0
  ```
