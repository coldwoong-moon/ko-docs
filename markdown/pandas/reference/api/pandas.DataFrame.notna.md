<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.notna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.notna

**DataFrame.notna()**
  존재하는(결측이 아닌) 값을 감지합니다.

  값이 NA가 아닌지를 나타내는, 크기가 같은 불리언 객체를 반환합니다. 결측이 아닌 값은 True로 매핑됩니다. 빈 문자열 `''`이나 [`numpy.inf`](https://numpy.org/doc/stable/reference/generated/numpy.inf.html) 같은 값은 NA 값으로 간주하지 않습니다. None이나 [`numpy.NaN`](https://numpy.org/doc/stable/reference/generated/numpy.NaN.html) 같은 NA 값은 False로 매핑됩니다.

  **반환값:**
    **Series/DataFrame**
      Series/DataFrame의 각 요소가 NA 값이 아닌지를 나타내는 불리언 값의 마스크입니다.

  더 보기

  **[`Series.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notnull.html)**
    notna의 별칭입니다.

  **[`DataFrame.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.notnull.html)**
    notna의 별칭입니다.

  **[`Series.isna`](pandas.Series.isna.md#pandas.Series.isna "pandas.Series.isna")**
    notna의 불리언 역입니다.

  **[`DataFrame.isna`](pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")**
    notna의 불리언 역입니다.

  **[`Series.dropna`](pandas.Series.dropna.md#pandas.Series.dropna "pandas.Series.dropna")**
    결측값이 있는 축 레이블을 생략합니다.

  **[`DataFrame.dropna`](pandas.DataFrame.dropna.md#pandas.DataFrame.dropna "pandas.DataFrame.dropna")**
    결측값이 있는 축 레이블을 생략합니다.

  **[`notna`](pandas.notna.md#pandas.notna "pandas.notna")**
    최상위 수준의 notna입니다.

  예제

  DataFrame에서 NA가 아닌 항목을 표시합니다.

  ```python
  >>> df = pd.DataFrame(
  ...     dict(
  ...         age=[5, 6, np.nan],
  ...         born=[
  ...             pd.NaT,
  ...             pd.Timestamp("1939-05-27"),
  ...             pd.Timestamp("1940-04-25"),
  ...         ],
  ...         name=["Alfred", "Batman", ""],
  ...         toy=[None, "Batmobile", "Joker"],
  ...     )
  ... )
  >>> df
     age       born    name        toy
  0  5.0        NaT  Alfred        NaN
  1  6.0 1939-05-27  Batman  Batmobile
  2  NaN 1940-04-25              Joker
  ```

  ```python
  >>> df.notna()
       age   born  name    toy
  0   True  False  True  False
  1   True   True  True   True
  2  False   True  True   True
  ```

  Series에서 어떤 항목이 NA가 아닌지 표시합니다.

  ```python
  >>> ser = pd.Series([5, 6, np.nan])
  >>> ser
  0    5.0
  1    6.0
  2    NaN
  dtype: float64
  ```

  ```python
  >>> ser.notna()
  0     True
  1     True
  2    False
  dtype: bool
  ```
