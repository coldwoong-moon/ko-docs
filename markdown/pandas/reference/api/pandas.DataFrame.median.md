<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.median.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.median

**DataFrame.median(*, *axis=0*, *skipna=True*, *numeric_only=False*, *kwargs*)**
  요청한 축을 따라 값의 중앙값을 반환합니다.

  각 열(`axis=1`이면 각 행)에 있는 값의 중앙값을 계산하며, 기본적으로 결측값은 건너뜁니다.

  **매개변수:**
    **axis : {index (0), columns (1)}, default 0**
      함수를 적용할 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

      DataFrame에서 `axis=None`을 지정하면 두 축 모두에 걸쳐 집계를 적용합니다.

      버전 2.0.0에 추가.

    **skipna : bool, default True**
      결과를 계산할 때 NA/null 값을 제외합니다.

    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

    **kwargs**
      추가 키워드 인수는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series or scalar**
      설명에서 언급한 계산 결과를 담은 값입니다.

  더 보기

  **[`Series.sum`](pandas.Series.sum.md#pandas.Series.sum "pandas.Series.sum")**
    합을 반환합니다.

  **[`Series.min`](pandas.Series.min.md#pandas.Series.min "pandas.Series.min")**
    최솟값을 반환합니다.

  **[`Series.max`](pandas.Series.max.md#pandas.Series.max "pandas.Series.max")**
    최댓값을 반환합니다.

  **[`Series.idxmin`](pandas.Series.idxmin.md#pandas.Series.idxmin "pandas.Series.idxmin")**
    최솟값의 인덱스를 반환합니다.

  **[`Series.idxmax`](pandas.Series.idxmax.md#pandas.Series.idxmax "pandas.Series.idxmax")**
    최댓값의 인덱스를 반환합니다.

  **[`DataFrame.sum`](pandas.DataFrame.sum.md#pandas.DataFrame.sum "pandas.DataFrame.sum")**
    요청한 축에 대한 합을 반환합니다.

  **[`DataFrame.min`](pandas.DataFrame.min.md#pandas.DataFrame.min "pandas.DataFrame.min")**
    요청한 축에 대한 최솟값을 반환합니다.

  **[`DataFrame.max`](pandas.DataFrame.max.md#pandas.DataFrame.max "pandas.DataFrame.max")**
    요청한 축에 대한 최댓값을 반환합니다.

  **[`DataFrame.idxmin`](pandas.DataFrame.idxmin.md#pandas.DataFrame.idxmin "pandas.DataFrame.idxmin")**
    요청한 축에 대한 최솟값의 인덱스를 반환합니다.

  **[`DataFrame.idxmax`](pandas.DataFrame.idxmax.md#pandas.DataFrame.idxmax "pandas.DataFrame.idxmax")**
    요청한 축에 대한 최댓값의 인덱스를 반환합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.median()
  2.0
  ```

  DataFrame을 사용하는 경우

  ```python
  >>> df = pd.DataFrame({"a": [1, 2], "b": [2, 3]}, index=["tiger", "zebra"])
  >>> df
         a   b
  tiger  1   2
  zebra  2   3
  >>> df.median()
  a   1.5
  b   2.5
  dtype: float64
  ```

  axis=1을 사용하는 경우

  ```python
  >>> df.median(axis=1)
  tiger   1.5
  zebra   2.5
  dtype: float64
  ```

  이 경우 오류가 발생하지 않도록 numeric_only를 True로 설정해야 합니다.

  ```python
  >>> df = pd.DataFrame({"a": [1, 2], "b": ["T", "Z"]}, index=["tiger", "zebra"])
  >>> df.median(numeric_only=True)
  a   1.5
  dtype: float64
  ```
