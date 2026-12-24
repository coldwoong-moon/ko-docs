<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.std.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.std

**Series.std(*, *axis=None*, *skipna=True*, *ddof=1*, *numeric_only=False*, *kwargs*)**
  표본 표준 편차를 반환합니다.

  기본적으로 N-1로 정규화합니다. ddof 인수로 바꿀 수 있습니다.

  **매개변수:**
    **axis : {index (0)}**
      이 매개변수는 사용하지 않으며 기본값은 0입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. Series가 NA이면 결과는 NA입니다.

    **ddof : int, default 1**
      델타 자유도입니다. 계산에 사용하는 제수는 N - ddof이며, 여기서 N은 요소의 개수를 나타냅니다.

    **numeric_only : bool, default False**
      Series에는 구현되어 있지 않습니다.

    **kwargs**
      추가 키워드는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **scalar**
      Series의 모든 값에 대한 표준편차입니다.

  더 보기

  **[`numpy.std`](https://numpy.org/doc/stable/reference/generated/numpy.std.html#numpy.std "(numpyref에서)")**
    지정한 축을 따라 표준편차를 계산합니다.

  **[`Series.var`](pandas.Series.var.md#pandas.Series.var "pandas.Series.var")**
    요청한 축을 따라 비편향 분산을 반환합니다.

  **[`Series.sem`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sem.html)**
    요청한 축을 따라 평균의 비편향 표준 오차를 반환합니다.

  **[`Series.mean`](pandas.Series.mean.md#pandas.Series.mean "pandas.Series.mean")**
    요청한 축을 따라 값의 평균을 반환합니다.

  **[`Series.median`](pandas.Series.median.md#pandas.Series.median "pandas.Series.median")**
    요청한 축을 따라 값의 중앙값을 반환합니다.

  **[`Series.mode`](pandas.Series.mode.md#pandas.Series.mode "pandas.Series.mode")**
    Series의 최빈값을 반환합니다.

  비고

  `numpy.std`와 같은 동작을 얻으려면 `ddof=0`(기본값 `ddof=1` 대신)과 `skipna=False`를 사용하세요.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.std()
  1.0
  ```

  또는 `ddof=0`으로 설정해 $N-1$ 대신 $N$으로 정규화할 수 있습니다.

  ```python
  >>> s.std(ddof=0)
  0.816496580927726
  ```
