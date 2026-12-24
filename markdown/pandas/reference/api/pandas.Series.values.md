<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.values.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.values

**property Series.values**
  dtype에 따라 Series를 ndarray 또는 ndarray와 유사한 객체로 반환합니다.

  경고

  기반 데이터에 대한 참조가 필요한지 NumPy 배열이 필요한지에 따라 [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html) 또는 [`Series.to_numpy()`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy")를 사용하는 것을 권장합니다. `.values`의 반환 타입은 dtype에 따라 다릅니다. 어떤 dtype(예: `int64` 또는 `float64`)에서는 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")이고 다른 dtype(예: `category`, 널 허용 `Int64` 또는 문자열 dtype)에서는 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")이므로, 여러 dtype에서 동작하는 코드를 작성하기가 더 어려워집니다. 또한 `.values`는 시간대를 인식하는 datetime을 UTC로 변환하고 시간대를 버립니다. [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)는 항상 기반 배열을 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")로 반환하고, [`Series.to_numpy()`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy")는 항상 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")를 반환하며 변환을 제어하는 `dtype`, `copy`, `na_value` 인수를 받습니다.

  **반환값:**
    **numpy.ndarray 또는 ndarray 유사 객체**

  더 보기

  **[`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)**
    기반 데이터에 대한 참조입니다.

  **[`Series.to_numpy`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy")**
    기반 데이터를 나타내는 NumPy 배열입니다.

  예제

  `int64` 같은 NumPy dtype을 기반으로 하는 Series의 경우 `.values`는 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")를 반환합니다.

  ```python
  >>> pd.Series([1, 2, 3]).values
  array([1, 2, 3])
  ```

  기본 문자열 dtype이나 `category` 같은 확장 dtype의 경우 `.values`는 대신 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")를 반환하지만, [`Series.to_numpy()`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy")는 항상 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")를 반환합니다.

  ```python
  >>> pd.Series(list("aabc")).values
  <ArrowStringArray>
  ['a', 'a', 'b', 'c']
  Length: 4, dtype: str
  >>> pd.Series(list("aabc")).to_numpy()
  array(['a', 'a', 'b', 'c'], dtype=object)
  ```

  ```python
  >>> pd.Series(list("aabc")).astype("category").values
  ['a', 'a', 'b', 'c']
  Categories (3, str): ['a', 'b', 'c']
  ```

  시간대를 인식하는 datetime 데이터는 UTC로 변환되고 시간대가 버려지지만, [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)는 시간대를 보존합니다.

  ```python
  >>> pd.Series(
  ...     pd.date_range("20130101", periods=3, tz="US/Eastern")
  ... ).values
  array(['2013-01-01T05:00:00.000000',
         '2013-01-02T05:00:00.000000',
         '2013-01-03T05:00:00.000000'], dtype='datetime64[us]')
  >>> pd.Series(pd.date_range("20130101", periods=3, tz="US/Eastern")).array
  <DatetimeArray>
  ['2013-01-01 00:00:00-05:00', '2013-01-02 00:00:00-05:00',
   '2013-01-03 00:00:00-05:00']
  Length: 3, dtype: datetime64[us, US/Eastern]
  ```

  버전 3.0.0부터 폐지됨: [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html), [`PeriodDtype`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodDtype.html), [`IntervalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalDtype.html) dtype에서 `.values`가 정보가 손실된 결과나 object dtype 결과를 반환하는 동작은 사용 중단되었습니다. 향후 버전에서 `.values`는 기반 ExtensionArray를 반환합니다. 대신 [`Series.to_numpy()`](pandas.Series.to_numpy.md#pandas.Series.to_numpy "pandas.Series.to_numpy") 또는 [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html)를 사용하세요.
