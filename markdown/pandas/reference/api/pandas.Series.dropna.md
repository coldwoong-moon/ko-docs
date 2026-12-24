<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dropna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dropna

**Series.dropna(*, *axis=0*, *inplace=<no_default>*, *how=None*, *ignore_index=False*)**
  결측값을 제거한 새 Series를 반환합니다.

  어떤 값을 결측으로 간주하는지와 결측 데이터를 다루는 방법에 대한 자세한 내용은 [사용자 안내서](../../user_guide/missing_data.md#missing-data)를 참고하세요.

  **매개변수:**
    **axis : {0 or ‘index’}**
      사용되지 않습니다. DataFrame과의 호환성을 위해 필요한 매개변수입니다.

    **inplace : bool, default False**
      True이면 연산을 제자리에서 수행하고 None을 반환합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **how : str, 선택 사항**
      사용하지 않습니다. 호환성을 위해 유지합니다.

    **ignore_index : bool, default `False`**
      `True`이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

      버전 2.0.0에 추가.

  **반환값:**
    **Series or None**
      NA 항목이 삭제된 Series, 또는 `inplace=True`이면 None입니다.

  더 보기

  **[`Series.isna`](pandas.Series.isna.md#pandas.Series.isna "pandas.Series.isna")**
    결측값을 나타냅니다.

  **[`Series.notna`](pandas.Series.notna.md#pandas.Series.notna "pandas.Series.notna")**
    존재하는(결측이 아닌) 값을 나타냅니다.

  **[`Series.fillna`](pandas.Series.fillna.md#pandas.Series.fillna "pandas.Series.fillna")**
    결측값을 대체합니다.

  **[`DataFrame.dropna`](pandas.DataFrame.dropna.md#pandas.DataFrame.dropna "pandas.DataFrame.dropna")**
    NA 값이 포함된 행이나 열을 삭제합니다.

  **[`Index.dropna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.dropna.html)**
    결측 인덱스를 삭제합니다.

  예제

  ```python
  >>> ser = pd.Series([1.0, 2.0, np.nan])
  >>> ser
  0    1.0
  1    2.0
  2    NaN
  dtype: float64
  ```

  Series에서 NA 값을 삭제합니다.

  ```python
  >>> ser.dropna()
  0    1.0
  1    2.0
  dtype: float64
  ```

  빈 문자열은 NA 값으로 간주하지 않습니다. `None`은 NA 값으로 간주합니다.

  ```python
  >>> ser = pd.Series([np.nan, 2, pd.NaT, "", None, "I stay"])
  >>> ser
  0       NaN
  1         2
  2       NaT
  3
  4      None
  5    I stay
  dtype: object
  >>> ser.dropna()
  1         2
  3
  5    I stay
  dtype: object
  ```
