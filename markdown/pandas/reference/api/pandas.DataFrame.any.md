<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.any.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.any

**DataFrame.any(*, *axis=0*, *bool_only=False*, *skipna=True*, *kwargs*)**
  True인 요소가 하나라도 있는지를 반환하며, 축을 따라 확인할 수도 있습니다.

  Series 안이나 DataFrame 축을 따라 True이거나 이에 상응하는 값(예: 0이 아니거나 비어 있지 않은 값)인 요소가 하나라도 있지 않으면 False를 반환합니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’, None}, default 0**
      축소할 축을 나타냅니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

      - 0 / ‘index’ : 인덱스를 축소하고, 인덱스가 원래 열 레이블인 Series를 반환합니다.
      - 1 / ‘columns’ : 열을 축소하고, 인덱스가 원래 인덱스인 Series를 반환합니다.
      - None : 모든 축을 축소하고 스칼라를 반환합니다.

    **bool_only : bool, default False**
      불리언 열만 포함합니다. Series에는 구현되어 있지 않습니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. 행/열 전체가 NA이고 skipna가 True이면 빈 행/열과 마찬가지로 결과는 False입니다. skipna가 False이면 NumPy 기반 dtype에서는 NA 값이 0과 같지 않으므로 True로 취급합니다. `boolean`과 같은 널 허용 dtype에서는 NA 값이 [클레이니 논리](../../user_guide/boolean.md#boolean-kleene)에 따라 전파됩니다.

    **kwargs : any, default None**
      추가 키워드는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Series or scalar**
      axis=None이면 스칼라 불리언을 반환합니다. 그렇지 않으면 인덱스가 index 인수와 일치하는 Series를 반환합니다.

  더 보기

  **[`numpy.any`](https://numpy.org/doc/stable/reference/generated/numpy.any.html#numpy.any "(numpyref에서)")**
    이 메서드의 NumPy 버전입니다.

  **[`Series.any`](pandas.Series.any.md#pandas.Series.any "pandas.Series.any")**
    True인 요소가 하나라도 있는지 여부를 반환합니다.

  **[`Series.all`](pandas.Series.all.md#pandas.Series.all "pandas.Series.all")**
    모든 요소가 True인지 여부를 반환합니다.

  **[`DataFrame.any`](#pandas.DataFrame.any "pandas.DataFrame.any")**
    요청한 축에서 True인 요소가 하나라도 있는지 여부를 반환합니다.

  **[`DataFrame.all`](pandas.DataFrame.all.md#pandas.DataFrame.all "pandas.DataFrame.all")**
    요청한 축에서 모든 요소가 True인지 여부를 반환합니다.

  예제

  **Series**

  Series 입력의 경우 출력은 True인 요소가 하나라도 있는지를 나타내는 스칼라입니다.

  ```python
  >>> pd.Series([False, False]).any()
  False
  >>> pd.Series([True, False]).any()
  True
  >>> pd.Series([], dtype="float64").any()
  False
  >>> pd.Series([np.nan]).any()
  False
  >>> pd.Series([np.nan]).any(skipna=False)
  True
  ```

  **DataFrame**

  각 열에 True인 요소가 하나 이상 있는지 여부입니다(기본값).

  ```python
  >>> df = pd.DataFrame({"A": [1, 2], "B": [0, 2], "C": [0, 0]})
  >>> df
     A  B  C
  0  1  0  0
  1  2  2  0
  ```

  ```python
  >>> df.any()
  A     True
  B     True
  C    False
  dtype: bool
  ```

  열을 가로질러 집계합니다.

  ```python
  >>> df = pd.DataFrame({"A": [True, False], "B": [1, 2]})
  >>> df
         A  B
  0   True  1
  1  False  2
  ```

  ```python
  >>> df.any(axis="columns")
  0    True
  1    True
  dtype: bool
  ```

  ```python
  >>> df = pd.DataFrame({"A": [True, False], "B": [1, 0]})
  >>> df
         A  B
  0   True  1
  1  False  0
  ```

  ```python
  >>> df.any(axis="columns")
  0    True
  1    False
  dtype: bool
  ```

  `axis=None`으로 DataFrame 전체를 집계합니다.

  ```python
  >>> df.any(axis=None)
  True
  ```

  빈 DataFrame에 대한 any는 빈 Series입니다.

  ```python
  >>> pd.DataFrame([]).any()
  Series([], dtype: bool)
  ```
