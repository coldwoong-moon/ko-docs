<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumsum.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.cumsum

**DataFrame.cumsum(*axis=0*, *skipna=True*, *numeric_only=False*, args*, *kwargs*)**
  DataFrame 또는 Series 축에 대한 누적 합을 반환합니다.

  누적 합을 담은 같은 크기의 DataFrame 또는 Series를 반환합니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      인덱스 또는 축의 이름입니다. 0은 None 또는 ‘index’와 같습니다. Series에서는 이 매개변수가 사용되지 않으며 기본값은 0입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. 행이나 열 전체가 NA이면 결과는 NA입니다.

    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

    ***args, kwargs**
      추가 키워드는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series 또는 DataFrame**
      Series 또는 DataFrame의 누적 합을 반환합니다.

  더 보기

  **`core.window.expanding.Expanding.sum`**
    비슷한 기능이지만 `NaN` 값을 무시합니다.

  **[`DataFrame.sum`](pandas.DataFrame.sum.md#pandas.DataFrame.sum "pandas.DataFrame.sum")**
    DataFrame 축에 대한 합을 반환합니다.

  **[`DataFrame.cummax`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cummax.html)**
    DataFrame 축에 대한 누적 최댓값을 반환합니다.

  **[`DataFrame.cummin`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cummin.html)**
    DataFrame 축에 대한 누적 최솟값을 반환합니다.

  **[`DataFrame.cumprod`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumprod.html)**
    DataFrame 축에 대한 누적 곱을 반환합니다.

  예제

  **Series**

  ```python
  >>> s = pd.Series([2, np.nan, 5, -1, 0])
  >>> s
  0    2.0
  1    NaN
  2    5.0
  3   -1.0
  4    0.0
  dtype: float64
  ```

  기본적으로 NA 값은 무시됩니다.

  ```python
  >>> s.cumsum()
  0    2.0
  1    NaN
  2    7.0
  3    6.0
  4    6.0
  dtype: float64
  ```

  연산에 NA 값을 포함하려면 `skipna=False`를 사용합니다

  ```python
  >>> s.cumsum(skipna=False)
  0    2.0
  1    NaN
  2    NaN
  3    NaN
  4    NaN
  dtype: float64
  ```

  **DataFrame**

  ```python
  >>> df = pd.DataFrame(
  ...     [[2.0, 1.0], [3.0, np.nan], [1.0, 0.0]], columns=list("AB")
  ... )
  >>> df
       A    B
  0  2.0  1.0
  1  3.0  NaN
  2  1.0  0.0
  ```

  기본적으로 행을 순회하며 각 열의 합을 구합니다. 이는 `axis=None` 또는 `axis='index'`와 같습니다.

  ```python
  >>> df.cumsum()
       A    B
  0  2.0  1.0
  1  5.0  NaN
  2  6.0  1.0
  ```

  열을 순회하며 각 행의 합을 구하려면 `axis=1`을 사용합니다.

  ```python
  >>> df.cumsum(axis=1)
       A    B
  0  2.0  3.0
  1  3.0  NaN
  2  1.0  1.0
  ```
