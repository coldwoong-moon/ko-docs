<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.count.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.count

**DataFrame.count(*axis=0*, *numeric_only=False*)**
  각 열 또는 행의 NA가 아닌 셀 수를 셉니다.

  None, NaN, NaT, `pandas.NA` 값은 NA로 간주됩니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      0 또는 ‘index’이면 각 열의 개수를 생성합니다. 1 또는 ‘columns’이면 각 행의 개수를 생성합니다.

    **numeric_only : bool, default False**
      float, int 또는 boolean 데이터만 포함합니다.

  **반환값:**
    **Series**
      각 열/행의 NA/null이 아닌 항목 수입니다.

  더 보기

  **[`Series.count`](pandas.Series.count.md#pandas.Series.count "pandas.Series.count")**
    Series에서 NA가 아닌 요소의 개수입니다.

  **[`DataFrame.value_counts`](pandas.DataFrame.value_counts.md#pandas.DataFrame.value_counts "pandas.DataFrame.value_counts")**
    열의 고유한 조합 수를 셉니다.

  **[`DataFrame.shape`](pandas.DataFrame.shape.md#pandas.DataFrame.shape "pandas.DataFrame.shape")**
    DataFrame 행과 열의 수입니다(NA 요소 포함).

  **[`DataFrame.isna`](pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")**
    NA 요소의 위치를 보여 주는 같은 크기의 불리언 DataFrame입니다.

  예제

  딕셔너리로 DataFrame을 생성합니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "Person": ["John", "Myla", "Lewis", "John", "Myla"],
  ...         "Age": [24.0, np.nan, 21.0, 33, 26],
  ...         "Single": [False, True, True, True, False],
  ...     }
  ... )
  >>> df
     Person   Age  Single
  0    John  24.0   False
  1    Myla   NaN    True
  2   Lewis  21.0    True
  3    John  33.0    True
  4    Myla  26.0   False
  ```

  NA 값이 세어지지 않은 점에 유의하세요.

  ```python
  >>> df.count()
  Person    5
  Age       4
  Single    5
  dtype: int64
  ```

  각 **행**의 개수:

  ```python
  >>> df.count(axis="columns")
  0    3
  1    2
  2    3
  3    3
  4    3
  dtype: int64
  ```
