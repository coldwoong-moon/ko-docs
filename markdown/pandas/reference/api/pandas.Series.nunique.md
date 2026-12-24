<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.nunique.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.nunique

**Series.nunique(*dropna=True*)**
  객체에 있는 고유한 요소의 수를 반환합니다.

  기본적으로 NA 값을 제외합니다.

  **매개변수:**
    **dropna : bool, default True**
      개수에 NaN을 포함하지 않습니다.

  **반환값:**
    **int**
      객체에 있는 고유한 요소의 수를 나타내는 정수입니다.

  더 보기

  **[`DataFrame.nunique`](pandas.DataFrame.nunique.md#pandas.DataFrame.nunique "pandas.DataFrame.nunique")**
    DataFrame의 nunique 메서드입니다.

  **[`Series.count`](pandas.Series.count.md#pandas.Series.count "pandas.Series.count")**
    Series에서 NA/null이 아닌 관측값의 수를 셉니다.

  예제

  ```python
  >>> s = pd.Series([1, 3, 5, 7, 7])
  >>> s
  0    1
  1    3
  2    5
  3    7
  4    7
  dtype: int64
  ```

  ```python
  >>> s.nunique()
  4
  ```
