<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.notna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.notna

**pandas.notna(*obj*)**
  배열형 객체의 결측이 아닌 값을 탐지합니다.

  이 함수는 스칼라 또는 배열형 객체를 받아 값이 유효한지(결측이 아닌지) 여부를 나타냅니다. 결측은 숫자 배열의 `NaN`, object 배열의 `None` 또는 `NaN`, datetime 유사 객체의 `NaT`입니다.

  **매개변수:**
    **obj : 배열형 객체 또는 객체 값**
      null이 *아닌* 값 또는 결측이 *아닌* 값을 확인할 객체입니다.

  **반환값:**
    **bool or array-like of bool**
      스칼라 입력에는 스칼라 불리언을 반환합니다. 배열 입력에는 대응하는 각 요소가 유효한지를 나타내는 불리언 배열을 반환합니다.

  더 보기

  **[`isna`](pandas.isna.md#pandas.isna "pandas.isna")**
    pandas.notna의 불리언 반대입니다.

  **[`Series.notna`](pandas.Series.notna.md#pandas.Series.notna "pandas.Series.notna")**
    Series에서 유효한 값을 감지합니다.

  **[`DataFrame.notna`](pandas.DataFrame.notna.md#pandas.DataFrame.notna "pandas.DataFrame.notna")**
    DataFrame에서 유효한 값을 감지합니다.

  **[`Index.notna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.notna.html#pandas.Index.notna "(pandasref에서)")**
    Index에서 유효한 값을 감지합니다.

  예제

  스칼라 인수(문자열 포함)의 결과는 스칼라 불리언입니다.

  ```python
  >>> pd.notna("dog")
  True
  ```

  ```python
  >>> pd.notna(pd.NA)
  False
  ```

  ```python
  >>> pd.notna(np.nan)
  False
  ```

  ndarray의 결과는 불리언 ndarray입니다.

  ```python
  >>> array = np.array([[1, np.nan, 3], [4, 5, np.nan]])
  >>> array
  array([[ 1., nan,  3.],
         [ 4.,  5., nan]])
  >>> pd.notna(array)
  array([[ True, False,  True],
         [ True,  True, False]])
  ```

  인덱스의 경우 불리언 ndarray를 반환합니다.

  ```python
  >>> index = pd.DatetimeIndex(["2017-07-05", "2017-07-06", None, "2017-07-08"])
  >>> index
  DatetimeIndex(['2017-07-05', '2017-07-06', 'NaT', '2017-07-08'],
                dtype='datetime64[us]', freq=None)
  >>> pd.notna(index)
  array([ True,  True, False,  True])
  ```

  Series와 DataFrame의 경우 불리언을 담은 같은 타입을 반환합니다.

  ```python
  >>> df = pd.DataFrame([["ant", "bee", "cat"], ["dog", None, "fly"]])
  >>> df
       0    1    2
  0  ant  bee  cat
  1  dog  NaN  fly
  >>> pd.notna(df)
        0      1     2
  0  True   True  True
  1  True  False  True
  ```

  ```python
  >>> pd.notna(df[1])
  0     True
  1    False
  Name: 1, dtype: bool
  ```
