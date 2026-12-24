<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.mode.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.mode

**Series.mode(*dropna=True*)**
  Series의 최빈값을 반환합니다.

  최빈값은 가장 자주 나타나는 값입니다. 최빈값은 여러 개일 수 있습니다.

  값을 하나만 반환하더라도 항상 Series를 반환합니다.

  **매개변수:**
    **dropna : bool, default True**
      NaN/NaT의 개수를 고려하지 않습니다.

  **반환값:**
    **Series**
      정렬된 순서로 나열한 Series의 최빈값입니다.

  더 보기

  **[`numpy.mode`](https://numpy.org/doc/stable/reference/generated/numpy.mode.html)**
    중앙값을 계산하는 동등한 NumPy 함수입니다.

  **[`Series.sum`](pandas.Series.sum.md#pandas.Series.sum "pandas.Series.sum")**
    값의 합입니다.

  **[`Series.median`](pandas.Series.median.md#pandas.Series.median "pandas.Series.median")**
    값의 중앙값입니다.

  **[`Series.std`](pandas.Series.std.md#pandas.Series.std "pandas.Series.std")**
    값의 표준편차입니다.

  **[`Series.var`](pandas.Series.var.md#pandas.Series.var "pandas.Series.var")**
    값의 분산입니다.

  **[`Series.min`](pandas.Series.min.md#pandas.Series.min "pandas.Series.min")**
    최솟값입니다.

  **[`Series.max`](pandas.Series.max.md#pandas.Series.max "pandas.Series.max")**
    최댓값입니다.

  예제

  ```python
  >>> s = pd.Series([2, 4, 2, 2, 4, None])
  >>> s.mode()
  0    2.0
  dtype: float64
  ```

  최빈값이 둘 이상인 경우:

  ```python
  >>> s = pd.Series([2, 4, 8, 2, 4, None])
  >>> s.mode()
  0    2.0
  1    4.0
  dtype: float64
  ```

  null 값을 고려하는 경우와 고려하지 않는 경우:

  ```python
  >>> s = pd.Series([2, 4, None, None, 4, None])
  >>> s.mode(dropna=False)
  0   NaN
  dtype: float64
  >>> s = pd.Series([2, 4, None, None, 4, None])
  >>> s.mode()
  0    4.0
  dtype: float64
  ```
