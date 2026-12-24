<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.notna

**Series.notna()**
  존재하는(결측이 아닌) 값을 감지합니다.

  값이 NA가 아닌지를 나타내는 같은 크기의 불리언 Series를 반환합니다. 결측이 아닌 값은 True로 매핑됩니다. 빈 문자열 `''`이나 [`numpy.inf`](https://numpy.org/doc/stable/reference/generated/numpy.inf.html) 같은 값은 NA 값으로 간주하지 않습니다. None이나 [`numpy.NaN`](https://numpy.org/doc/stable/reference/generated/numpy.NaN.html) 같은 NA 값은 False 값으로 매핑됩니다.

  **반환값:**
    **Series**
      Series의 각 요소가 NA 값이 아닌지를 나타내는 bool 값의 마스크입니다.

  더 보기

  **[`Series.isna`](pandas.Series.isna.md#pandas.Series.isna "pandas.Series.isna")**
    결측값을 감지합니다.

  **[`DataFrame.isna`](pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")**
    결측값을 감지합니다.

  **[`Series.isnull`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isnull.html)**
    isna의 별칭입니다.

  **[`DataFrame.isnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isnull.html)**
    isna의 별칭입니다.

  **[`DataFrame.notna`](pandas.DataFrame.notna.md#pandas.DataFrame.notna "pandas.DataFrame.notna")**
    isna의 불리언 반대입니다.

  **[`DataFrame.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.notnull.html)**
    notna의 별칭입니다.

  **[`Series.dropna`](pandas.Series.dropna.md#pandas.Series.dropna "pandas.Series.dropna")**
    결측값이 있는 축 레이블을 생략합니다.

  **[`DataFrame.dropna`](pandas.DataFrame.dropna.md#pandas.DataFrame.dropna "pandas.DataFrame.dropna")**
    결측값이 있는 축 레이블을 생략합니다.

  **[`notna`](pandas.notna.md#pandas.notna "pandas.notna")**
    최상위 수준의 notna입니다.

  예제

  Series에서 어떤 항목이 NA가 아닌지 표시합니다.

  ```python
  >>> ser = pd.Series([5, 6, np.nan])
  >>> ser
  0    5.0
  1    6.0
  2    NaN
  dtype: float64
  >>> ser.notna()
  0     True
  1     True
  2    False
  dtype: bool
  ```
