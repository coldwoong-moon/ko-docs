<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.isna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.isna

**Series.isna()**
  결측값을 감지합니다.

  값이 NA인지를 나타내는 같은 크기의 불리언 Series를 반환합니다. None이나 [`numpy.NaN`](https://numpy.org/doc/stable/reference/generated/numpy.NaN.html) 같은 NA 값은 True 값으로 매핑됩니다. 그 밖의 모든 값은 False 값으로 매핑됩니다. 빈 문자열 `''`이나 [`numpy.inf`](https://numpy.org/doc/stable/reference/generated/numpy.inf.html) 같은 값은 NA 값으로 간주하지 않습니다.

  **반환값:**
    **Series**
      Series의 각 요소가 NA 값인지를 나타내는 bool 값의 마스크입니다.

  더 보기

  **[`DataFrame.isna`](pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")**
    결측값을 감지합니다.

  **[`DataFrame.isnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isnull.html)**
    isna의 별칭입니다.

  **[`Series.notna`](pandas.Series.notna.md#pandas.Series.notna "pandas.Series.notna")**
    isna의 불리언 반대입니다.

  **[`DataFrame.notna`](pandas.DataFrame.notna.md#pandas.DataFrame.notna "pandas.DataFrame.notna")**
    isna의 불리언 반대입니다.

  **[`Series.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notnull.html)**
    notna의 별칭입니다.

  **[`DataFrame.notnull`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.notnull.html)**
    notna의 별칭입니다.

  **[`Series.dropna`](pandas.Series.dropna.md#pandas.Series.dropna "pandas.Series.dropna")**
    결측값이 있는 축 레이블을 생략합니다.

  **[`DataFrame.dropna`](pandas.DataFrame.dropna.md#pandas.DataFrame.dropna "pandas.DataFrame.dropna")**
    결측값이 있는 축 레이블을 생략합니다.

  **[`isna`](pandas.isna.md#pandas.isna "pandas.isna")**
    최상위 수준의 isna입니다.

  예제

  Series에서 어떤 항목이 NA인지 표시합니다.

  ```python
  >>> ser = pd.Series([5, 6, np.nan])
  >>> ser
  0    5.0
  1    6.0
  2    NaN
  dtype: float64
  >>> ser.isna()
  0    False
  1    False
  2     True
  dtype: bool
  ```
