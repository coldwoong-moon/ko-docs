<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.fillna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.fillna

**DataFrame.fillna(*value*, *, *axis=None*, *inplace=False*, *limit=None*)**
  NA/NaN 값을 value로 채웁니다.

  이 메서드는 결측값을 지정한 값으로 대체합니다.

  **매개변수:**
    **value : scalar, dict, Series, or DataFrame**
      빈 곳을 채우는 데 사용할 값(예: 0)입니다. 또는 각 인덱스(Series의 경우)나 열(DataFrame의 경우)에 사용할 값을 지정하는 값의 dict/Series/DataFrame입니다. dict/Series/DataFrame에 없는 값은 채워지지 않습니다. 이 값은 리스트일 수 없습니다.

    **axis : Series는 {0 or ‘index’}, DataFrame은 {0 or ‘index’, 1 or ‘columns’}**
      결측값을 채울 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

    **inplace : bool, default False**
      True이면 제자리에서 채웁니다. 참고: 이렇게 하면 이 객체에 대한 다른 뷰(예: DataFrame의 열에 대한 복사 없는 슬라이스)도 수정됩니다.

    **limit : int, default None**
      전체 축에서 NaN을 채울 항목의 최대 개수입니다. None이 아니면 0보다 커야 합니다.

  **반환값:**
    **Series/DataFrame**
      결측값이 채워진 객체입니다.

  더 보기

  **[`ffill`](pandas.DataFrame.ffill.md#pandas.DataFrame.ffill "pandas.DataFrame.ffill")**
    마지막 유효한 관측값을 다음 유효한 값까지 전파해 값을 채웁니다.

  **[`bfill`](pandas.DataFrame.bfill.md#pandas.DataFrame.bfill "pandas.DataFrame.bfill")**
    다음 유효한 관측값을 사용해 간격을 채워 값을 채웁니다.

  **[`interpolate`](pandas.DataFrame.interpolate.md#pandas.DataFrame.interpolate "pandas.DataFrame.interpolate")**
    보간을 사용해 NaN 값을 채웁니다.

  **[`reindex`](pandas.DataFrame.reindex.md#pandas.DataFrame.reindex "pandas.DataFrame.reindex")**
    객체를 새 인덱스에 맞춥니다.

  **[`asfreq`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.asfreq.html#pandas.DataFrame.asfreq "(pandasref에서)")**
    TimeSeries를 지정한 빈도로 변환합니다.

  비고

  object가 아닌 dtype에서 `value=None`은 해당 dtype의 NA 값을 사용합니다. 자세한 내용은 [결측 데이터 채우기](../../user_guide/missing_data.md#missing-data-fillna) 절을 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [
  ...         [np.nan, 2, np.nan, 0],
  ...         [3, 4, np.nan, 1],
  ...         [np.nan, np.nan, np.nan, np.nan],
  ...         [np.nan, 3, np.nan, 4],
  ...     ],
  ...     columns=list("ABCD"),
  ... )
  >>> df
       A    B   C    D
  0  NaN  2.0 NaN  0.0
  1  3.0  4.0 NaN  1.0
  2  NaN  NaN NaN  NaN
  3  NaN  3.0 NaN  4.0
  ```

  모든 NaN 요소를 0으로 대체합니다.

  ```python
  >>> df.fillna(0)
       A    B    C    D
  0  0.0  2.0  0.0  0.0
  1  3.0  4.0  0.0  1.0
  2  0.0  0.0  0.0  0.0
  3  0.0  3.0  0.0  4.0
  ```

  열 ‘A’, ‘B’, ‘C’, ‘D’의 모든 NaN 요소를 각각 0, 1, 2, 3으로 대체합니다.

  ```python
  >>> values = {"A": 0, "B": 1, "C": 2, "D": 3}
  >>> df.fillna(value=values)
       A    B    C    D
  0  0.0  2.0  2.0  0.0
  1  3.0  4.0  2.0  1.0
  2  0.0  1.0  2.0  3.0
  3  0.0  3.0  2.0  4.0
  ```

  첫 번째 NaN 요소만 대체합니다.

  ```python
  >>> df.fillna(value=values, limit=1)
       A    B    C    D
  0  0.0  2.0  2.0  0.0
  1  3.0  4.0  NaN  1.0
  2  NaN  1.0  NaN  3.0
  3  NaN  3.0  NaN  4.0
  ```

  DataFrame을 사용해 채울 때는 같은 열 이름과 같은 인덱스를 따라 대체됩니다

  ```python
  >>> df2 = pd.DataFrame(np.zeros((4, 4)), columns=list("ABCE"))
  >>> df.fillna(df2)
       A    B    C    D
  0  0.0  2.0  0.0  0.0
  1  3.0  4.0  0.0  1.0
  2  0.0  0.0  0.0  NaN
  3  0.0  3.0  0.0  4.0
  ```

  열 D는 df2에 없으므로 영향을 받지 않습니다.
