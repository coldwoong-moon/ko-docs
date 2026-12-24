<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.count.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.count

**Series.count()**
  Series에서 NA/null이 아닌 관측값의 수를 반환합니다.

  이 메서드는 Series에서 결측이 아닌(즉, NaN이나 None이 아닌) 요소의 수를 셉니다.

  **반환값:**
    **int**
      Series에서 null이 아닌 값의 수입니다.

  더 보기

  **[`DataFrame.count`](pandas.DataFrame.count.md#pandas.DataFrame.count "pandas.DataFrame.count")**
    각 열 또는 행의 NA가 아닌 셀 수를 셉니다.

  예제

  ```python
  >>> s = pd.Series([0.0, 1.0, np.nan])
  >>> s.count()
  2
  ```
