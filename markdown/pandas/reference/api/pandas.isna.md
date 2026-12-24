<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.isna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.isna

**pandas.isna(*obj*)**
  배열형 객체의 결측값을 탐지합니다.

  이 함수는 스칼라 또는 배열형 객체를 받아 값이 결측인지(숫자 배열의 `NaN`, object 배열의 `None` 또는 `NaN`, datetime 유사 객체의 `NaT`) 여부를 나타냅니다.

  **매개변수:**
    **obj : scalar or array-like**
      null 또는 결측값을 확인할 객체입니다.

  **반환값:**
    **bool or array-like of bool**
      스칼라 입력에는 스칼라 불리언을 반환합니다. 배열 입력에는 대응하는 각 요소가 결측인지를 나타내는 불리언 배열을 반환합니다.

  더 보기

  **[`notna`](pandas.notna.md#pandas.notna "pandas.notna")**
    pandas.isna의 불리언 반대입니다.

  **[`Series.isna`](pandas.Series.isna.md#pandas.Series.isna "pandas.Series.isna")**
    Series에서 결측값을 감지합니다.

  **[`DataFrame.isna`](pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")**
    DataFrame에서 결측값을 감지합니다.

  **[`Index.isna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.isna.html#pandas.Index.isna "(pandasref에서)")**
    Index에서 결측값을 감지합니다.

  예제

  스칼라 인수(문자열 포함)의 결과는 스칼라 불리언입니다.

  ```python
  >>> pd.isna("dog")
  False
  ```

  ```python
  >>> pd.isna(pd.NA)
  True
  ```

  ```python
  >>> pd.isna(np.nan)
  True
  ```

  ndarray의 결과는 불리언 ndarray입니다.

  ```python
  >>> array = np.array([[1, np.nan, 3], [4, 5, np.nan]])
  >>> array
  array([[ 1., nan,  3.],
         [ 4.,  5., nan]])
  >>> pd.isna(array)
  array([[False,  True, False],
         [False, False,  True]])
  ```

  인덱스의 경우 불리언 ndarray를 반환합니다.

  ```python
  >>> index = pd.DatetimeIndex(["2017-07-05", "2017-07-06", None, "2017-07-08"])
  >>> index
  DatetimeIndex(['2017-07-05', '2017-07-06', 'NaT', '2017-07-08'],
                dtype='datetime64[us]', freq=None)
  >>> pd.isna(index)
  array([False, False,  True, False])
  ```

  Series와 DataFrame의 경우 불리언을 담은 같은 타입을 반환합니다.

  ```python
  >>> df = pd.DataFrame([["ant", "bee", "cat"], ["dog", None, "fly"]])
  >>> df
       0    1    2
  0  ant  bee  cat
  1  dog  NaN  fly
  >>> pd.isna(df)
         0      1      2
  0  False  False  False
  1  False   True  False
  ```

  ```python
  >>> pd.isna(df[1])
  0    False
  1     True
  Name: 1, dtype: bool
  ```
