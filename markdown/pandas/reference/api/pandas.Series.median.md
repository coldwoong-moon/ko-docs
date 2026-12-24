<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.median.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.median

**Series.median(*, *axis=0*, *skipna=True*, *numeric_only=False*, *kwargs*)**
  요청한 축을 따라 값의 중앙값을 반환합니다.

  이 메서드는 Series 값의 중앙값(가운데 값)을 계산하며, 선택적으로 결측값을 건너뜁니다.

  **매개변수:**
    **axis : {index (0)}**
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
    **scalar**
      요청한 축에 대한 값의 중앙값입니다.

  더 보기

  **[`numpy.median`](https://numpy.org/doc/stable/reference/generated/numpy.median.html#numpy.median "(numpyref에서)")**
    중앙값을 계산하는 동등한 NumPy 함수입니다.

  **[`Series.sum`](pandas.Series.sum.md#pandas.Series.sum "pandas.Series.sum")**
    값의 합입니다.

  **[`Series.median`](#pandas.Series.median "pandas.Series.median")**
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
