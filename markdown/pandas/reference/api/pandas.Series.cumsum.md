<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.cumsum.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.cumsum

**Series.cumsum(*axis=0*, *skipna=True*, args*, *kwargs*)**
  Series의 누적 합을 반환합니다.

  누적 합을 담은 같은 크기의 Series를 반환합니다.

  **매개변수:**
    **axis : {0 or ‘index’}, default 0**
      이 매개변수는 사용하지 않으며 기본값은 0입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. Series 전체가 NA이면 결과는 NA입니다.

    ***args, kwargs**
      추가 키워드는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series**
      Series의 누적 합을 반환합니다.

  더 보기

  **`core.window.expanding.Expanding.sum`**
    비슷한 기능이지만 `NaN` 값을 무시합니다.

  **[`Series.sum`](pandas.Series.sum.md#pandas.Series.sum "pandas.Series.sum")**
    Series의 합을 반환합니다.

  **[`Series.cummax`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cummax.html)**
    누적 최댓값을 반환합니다.

  **[`Series.cummin`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cummin.html)**
    누적 최솟값을 반환합니다.

  **[`Series.cumprod`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cumprod.html)**
    누적 곱을 반환합니다.

  예제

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
