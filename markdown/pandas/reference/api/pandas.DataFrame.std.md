<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.std.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.std

**DataFrame.std(*, *axis=0*, *skipna=True*, *ddof=1*, *numeric_only=False*, *kwargs*)**
  요청한 축을 따라 표본 표준 편차를 반환합니다.

  기본적으로 N-1로 정규화합니다. ddof 인수로 바꿀 수 있습니다.

  **매개변수:**
    **axis : {index (0), columns (1)}, default 0**
      함수를 적용할 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

      경고

      `axis=None`을 사용한 DataFrame.std의 동작은 사용 중단되었습니다. 향후 버전에서는 두 축 모두에 대해 축소하고 스칼라를 반환할 예정입니다. 이전 동작을 유지하려면 axis=0을 전달하세요(또는 axis를 전달하지 마세요).

    **skipna : bool, default True**
      NA/null 값을 제외합니다. 행이나 열 전체가 NA이면 결과는 NA입니다.

    **ddof : int, default 1**
      델타 자유도입니다. 계산에 사용하는 제수는 N - ddof이며, 여기서 N은 요소의 개수를 나타냅니다.

    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다. Series에는 구현되어 있지 않습니다.

    **kwargs : dict**
      추가 키워드 인수는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series or scalar**
      요청한 축에 대한 표준편차입니다.

  더 보기

  **[`Series.std`](pandas.Series.std.md#pandas.Series.std "pandas.Series.std")**
    Series 값의 표준편차를 반환합니다.

  **[`DataFrame.mean`](pandas.DataFrame.mean.md#pandas.DataFrame.mean "pandas.DataFrame.mean")**
    요청한 축을 따라 값의 평균을 반환합니다.

  **[`DataFrame.median`](pandas.DataFrame.median.md#pandas.DataFrame.median "pandas.DataFrame.median")**
    요청한 축을 따라 값의 중앙값을 반환합니다.

  **[`DataFrame.mode`](pandas.DataFrame.mode.md#pandas.DataFrame.mode "pandas.DataFrame.mode")**
    요청한 축을 따라 각 요소의 최빈값을 구합니다.

  **[`DataFrame.sum`](pandas.DataFrame.sum.md#pandas.DataFrame.sum "pandas.DataFrame.sum")**
    요청한 축을 따라 값의 합을 반환합니다.

  비고

  `numpy.std`와 같은 동작을 얻으려면 `ddof=0`(기본값 `ddof=1` 대신)과 `skipna=False`를 사용하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "person_id": [0, 1, 2, 3],
  ...         "age": [21, 25, 62, 43],
  ...         "height": [1.61, 1.87, 1.49, 2.01],
  ...     }
  ... ).set_index("person_id")
  >>> df
             age  height
  person_id
  0           21    1.61
  1           25    1.87
  2           62    1.49
  3           43    2.01
  ```

  열의 표준편차는 다음과 같이 구할 수 있습니다.

  ```python
  >>> df.std()
  age       18.786076
  height     0.237417
  dtype: float64
  ```

  또는 ddof=0을 설정하여 N-1 대신 N으로 정규화할 수 있습니다.

  ```python
  >>> df.std(ddof=0)
  age       16.269219
  height     0.205609
  dtype: float64
  ```
