<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pct_change.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.pct_change

**DataFrame.pct_change(*periods=1*, *fill_method=None*, *freq=None*, *kwargs*)**
  현재 요소와 이전 요소 사이의 변화 비율입니다.

  기본적으로 바로 이전 행으로부터의 변화 비율을 계산합니다. 시계열 요소의 변화 비율을 비교할 때 유용합니다.

  참고

  이 메서드는 이름과 달리 백분율 변화가 아니라 변화 비율(단위당 변화 또는 상대 변화라고도 함)을 계산합니다. 백분율 변화가 필요하면 이 값에 100을 곱하세요.

  **매개변수:**
    **periods : int, default 1**
      백분율 변화를 구하기 위해 이동할 기간 수입니다.

    **fill_method : 없음**
      None이어야 합니다. 이 인수는 pandas의 향후 버전에서 제거될 예정입니다.

    **freq : DateOffset, timedelta, or str, optional**
      시계열 API에서 사용할 증분입니다(예: ‘ME’ 또는 BDay()).

    **kwargs**
      추가 키워드 인수는 DataFrame.shift 또는 Series.shift에 전달됩니다.

  **반환값:**
    **Series 또는 DataFrame**
      호출한 객체와 같은 타입입니다.

  더 보기

  **[`Series.diff`](pandas.Series.diff.md#pandas.Series.diff "pandas.Series.diff")**
    Series에 있는 두 요소의 차이를 계산합니다.

  **[`DataFrame.diff`](pandas.DataFrame.diff.md#pandas.DataFrame.diff "pandas.DataFrame.diff")**
    DataFrame에 있는 두 요소의 차이를 계산합니다.

  **[`Series.shift`](pandas.Series.shift.md#pandas.Series.shift "pandas.Series.shift")**
    지정한 기간 수만큼 인덱스를 이동합니다.

  **[`DataFrame.shift`](pandas.DataFrame.shift.md#pandas.DataFrame.shift "pandas.DataFrame.shift")**
    지정한 기간 수만큼 인덱스를 이동합니다.

  예제

  **Series**

  ```python
  >>> s = pd.Series([90, 91, 85])
  >>> s
  0    90
  1    91
  2    85
  dtype: int64
  ```

  ```python
  >>> s.pct_change()
  0         NaN
  1    0.011111
  2   -0.065934
  dtype: float64
  ```

  ```python
  >>> s.pct_change(periods=2)
  0         NaN
  1         NaN
  2   -0.055556
  dtype: float64
  ```

  마지막 유효한 관측값을 다음 유효한 값까지 순방향으로 전파해 NA를 채운 Series의 백분율 변화를 확인합니다.

  ```python
  >>> s = pd.Series([90, 91, None, 85])
  >>> s
  0    90.0
  1    91.0
  2     NaN
  3    85.0
  dtype: float64
  ```

  ```python
  >>> s.ffill().pct_change()
  0         NaN
  1    0.011111
  2    0.000000
  3   -0.065934
  dtype: float64
  ```

  **DataFrame**

  1980-01-01부터 1980-03-01까지 프랑스 프랑, 독일 마르크, 이탈리아 리라의 백분율 변화입니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "FR": [4.0405, 4.0963, 4.3149],
  ...         "GR": [1.7246, 1.7482, 1.8519],
  ...         "IT": [804.74, 810.01, 860.13],
  ...     },
  ...     index=["1980-01-01", "1980-02-01", "1980-03-01"],
  ... )
  >>> df
                  FR      GR      IT
  1980-01-01  4.0405  1.7246  804.74
  1980-02-01  4.0963  1.7482  810.01
  1980-03-01  4.3149  1.8519  860.13
  ```

  ```python
  >>> df.pct_change()
                    FR        GR        IT
  1980-01-01       NaN       NaN       NaN
  1980-02-01  0.013810  0.013684  0.006549
  1980-03-01  0.053365  0.059318  0.061876
  ```

  GOOG와 APPL 주식 거래량의 백분율 변화입니다. 열 사이의 백분율 변화를 계산하는 방법을 보여 줍니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "2016": [1769950, 30586265],
  ...         "2015": [1500923, 40912316],
  ...         "2014": [1371819, 41403351],
  ...     },
  ...     index=["GOOG", "APPL"],
  ... )
  >>> df
            2016      2015      2014
  GOOG   1769950   1500923   1371819
  APPL  30586265  40912316  41403351
  ```

  ```python
  >>> df.pct_change(axis="columns", periods=-1)
            2016      2015  2014
  GOOG  0.179241  0.094112   NaN
  APPL -0.252395 -0.011860   NaN
  ```
