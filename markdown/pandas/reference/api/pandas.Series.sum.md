<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.sum.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.sum

**Series.sum(*, *axis=None*, *skipna=True*, *numeric_only=False*, *min_count=0*, *kwargs*)**
  요청한 축을 따라 값의 합을 반환합니다.

  이는 `numpy.sum` 메서드와 동등합니다.

  **매개변수:**
    **axis : {index (0)}**
      함수를 적용할 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

      경고

      `axis=None`을 사용한 DataFrame.sum의 동작은 사용 중단되었습니다. 향후 버전에서는 두 축 모두에 걸쳐 축소해 스칼라를 반환합니다. 이전 동작을 유지하려면 axis=0을 전달하세요(또는 axis를 전달하지 마세요).

      버전 2.0.0에 추가.

    **skipna : bool, default True**
      결과를 계산할 때 NA/null 값을 제외합니다.

    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다. Series에는 구현되어 있지 않습니다.

    **min_count : int, default 0**
      연산을 수행하는 데 필요한 유효한 값의 개수입니다. NA가 아닌 값이 `min_count`개보다 적으면 결과는 NA입니다.

    **kwargs**
      추가 키워드 인수는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **scalar**
      요청한 축에 대한 값의 합입니다.

  더 보기

  **[`numpy.sum`](https://numpy.org/doc/stable/reference/generated/numpy.sum.html#numpy.sum "(numpyref에서)")**
    합을 계산하는 동등한 NumPy 함수입니다.

  **[`Series.mean`](pandas.Series.mean.md#pandas.Series.mean "pandas.Series.mean")**
    값의 평균입니다.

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
  >>> idx = pd.MultiIndex.from_arrays(
  ...     [["warm", "warm", "cold", "cold"], ["dog", "falcon", "fish", "spider"]],
  ...     names=["blooded", "animal"],
  ... )
  >>> s = pd.Series([4, 2, 0, 8], name="legs", index=idx)
  >>> s
  blooded  animal
  warm     dog       4
           falcon    2
  cold     fish      0
           spider    8
  Name: legs, dtype: int64
  ```

  ```python
  >>> s.sum()
  14
  ```

  기본적으로 비어 있거나 모두 NA인 Series의 합은 `0`입니다.

  ```python
  >>> pd.Series([], dtype="float64").sum()  # min_count=0 is the default
  0.0
  ```

  이는 `min_count` 매개변수로 제어할 수 있습니다. 예를 들어 빈 Series의 합이 NaN이 되게 하려면 `min_count=1`을 전달하세요.

  ```python
  >>> pd.Series([], dtype="float64").sum(min_count=1)
  nan
  ```

  `skipna` 매개변수 덕분에 `min_count`는 모두 NA인 Series와 빈 Series를 동일하게 처리합니다.

  ```python
  >>> pd.Series([np.nan]).sum()
  0.0
  ```

  ```python
  >>> pd.Series([np.nan]).sum(min_count=1)
  nan
  ```
