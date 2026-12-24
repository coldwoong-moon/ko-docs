<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.nunique.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.nunique

**DataFrame.nunique(*axis=0*, *dropna=True*)**
  지정한 축에서 서로 다른 요소의 수를 셉니다.

  서로 다른 요소의 개수를 담은 Series를 반환합니다. NaN 값을 무시할 수 있습니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      사용할 축입니다. 0 또는 ‘index’이면 행 방향, 1 또는 ‘columns’이면 열 방향입니다.

    **dropna : bool, default True**
      개수에 NaN을 포함하지 않습니다.

  **반환값:**
    **Series**
      axis에 따라 행 또는 열별 고유한 값의 개수를 담은 Series입니다.

  더 보기

  **[`Series.nunique`](pandas.Series.nunique.md#pandas.Series.nunique "pandas.Series.nunique")**
    Series의 nunique 메서드입니다.

  **[`DataFrame.count`](pandas.DataFrame.count.md#pandas.DataFrame.count "pandas.DataFrame.count")**
    각 열 또는 행의 NA가 아닌 셀 수를 셉니다.

  예제

  ```python
  >>> df = pd.DataFrame({"A": [4, 5, 6], "B": [4, 1, 1]})
  >>> df.nunique()
  A    3
  B    2
  dtype: int64
  ```

  ```python
  >>> df.nunique(axis=1)
  0    1
  1    2
  2    2
  dtype: int64
  ```
