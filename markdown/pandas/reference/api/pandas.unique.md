<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.unique.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.unique

**pandas.unique(*values*)**
  해시 테이블을 기반으로 고유한 값을 반환합니다.

  고유한 값은 나타나는 순서대로 반환됩니다. 정렬하지 않습니다.

  충분히 긴 시퀀스에서는 numpy.unique보다 훨씬 빠릅니다. NA 값을 포함합니다.

  **매개변수:**
    **values : 1d array-like**
      고유한 값을 추출할 값이 들어 있는 입력 배열형 객체입니다.

  **반환값:**
    **Index, ExtensionArray or numpy.ndarray**
      반환 타입은 입력의 타입에 따라 달라집니다.

      - [`Index`](pandas.Index.md#pandas.Index "pandas.Index") : 입력이 [`Index`](pandas.Index.md#pandas.Index "pandas.Index")이면 결과는 [`Index`](pandas.Index.md#pandas.Index "pandas.Index")(또는 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)") 같은 서브클래스)입니다.
      - `ExtensionArray` : 입력에 `ExtensionDtype`이 있으면(예: [`Categorical`](pandas.Categorical.md#pandas.Categorical "pandas.Categorical"), 시간대를 인식하는 `datetime64`, `IntervalArray`, 마스크된 정수/불리언/부동소수점 배열, Arrow 기반 배열 또는 `NumpyExtensionArray`) 결과는 같은 dtype의 `ExtensionArray`입니다.
      - [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") : 그 밖의 모든 입력(NumPy dtype의 [`Series`](pandas.Series.md#pandas.Series "pandas.Series"), [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 또는 그 밖의 1차원 배열형)의 경우 결과는 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")입니다.

  더 보기

  **[`Index.unique`](pandas.Index.unique.md#pandas.Index.unique "pandas.Index.unique")**
    Index의 고유한 값을 반환합니다.

  **[`Series.unique`](pandas.Series.unique.md#pandas.Series.unique "pandas.Series.unique")**
    Series 객체의 고유한 값을 반환합니다.

  비고

  object dtype 배열을 다룰 때는 Python에서 `True == 1`이고 `False == 0`이므로 불리언 값과 정수 값이 구별되지 않을 수 있습니다.

  ```python
  >>> pd.unique(np.array([True, 1, False, 0], dtype=object))
  array([True, False], dtype=object)
  ```

  예제

  ```python
  >>> pd.unique(pd.Series([2, 1, 3, 3]))
  array([2, 1, 3])
  ```

  ```python
  >>> pd.unique(pd.Series([2] + [1] * 5))
  array([2, 1])
  ```

  ```python
  >>> pd.unique(pd.Series([pd.Timestamp("20160101"), pd.Timestamp("20160101")]))
  array(['2016-01-01T00:00:00.000000'], dtype='datetime64[us]')
  ```

  ```python
  >>> pd.unique(
  ...     pd.Series(
  ...         [
  ...             pd.Timestamp("20160101", tz="US/Eastern"),
  ...             pd.Timestamp("20160101", tz="US/Eastern"),
  ...         ],
  ...         dtype="M8[ns, US/Eastern]",
  ...     )
  ... )
  <DatetimeArray>
  ['2016-01-01 00:00:00-05:00']
  Length: 1, dtype: datetime64[ns, US/Eastern]
  ```

  ```python
  >>> pd.unique(
  ...     pd.Index(
  ...         [
  ...             pd.Timestamp("20160101", tz="US/Eastern"),
  ...             pd.Timestamp("20160101", tz="US/Eastern"),
  ...         ],
  ...         dtype="M8[ns, US/Eastern]",
  ...     )
  ... )
  DatetimeIndex(['2016-01-01 00:00:00-05:00'],
          dtype='datetime64[ns, US/Eastern]',
          freq=None)
  ```

  ```python
  >>> pd.unique(np.array(list("baabc"), dtype="O"))
  array(['b', 'a', 'c'], dtype=object)
  ```

  순서가 없는 Categorical은 나타나는 순서대로 카테고리를 반환합니다.

  ```python
  >>> pd.unique(pd.Series(pd.Categorical(list("baabc"))))
  ['b', 'a', 'c']
  Categories (3, str): ['a', 'b', 'c']
  ```

  ```python
  >>> pd.unique(pd.Series(pd.Categorical(list("baabc"), categories=list("abc"))))
  ['b', 'a', 'c']
  Categories (3, str): ['a', 'b', 'c']
  ```

  순서가 있는 Categorical은 카테고리의 순서를 유지합니다.

  ```python
  >>> pd.unique(
  ...     pd.Series(
  ...         pd.Categorical(list("baabc"), categories=list("abc"), ordered=True)
  ...     )
  ... )
  ['b', 'a', 'c']
  Categories (3, str): ['a' < 'b' < 'c']
  ```

  튜플의 배열

  ```python
  >>> pd.unique(pd.Series([("a", "b"), ("b", "a"), ("a", "c"), ("b", "a")]).values)
  array([('a', 'b'), ('b', 'a'), ('a', 'c')], dtype=object)
  ```

  복소수의 NumpyExtensionArray

  ```python
  >>> pd.unique(pd.array([1 + 1j, 2, 3]))
  <NumpyExtensionArray>
  [(1+1j), (2+0j), (3+0j)]
  Length: 3, dtype: complex128
  ```
