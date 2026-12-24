<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.sort_index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.sort_index

**Series.sort_index(*, *axis=0*, *level=None*, *ascending=True*, *inplace=<no_default>*, *kind='quicksort'*, *na_position='last'*, *sort_remaining=True*, *ignore_index=False*, *key=None*)**
  인덱스 레이블을 기준으로 Series를 정렬합니다.

  inplace 인수가 `False`이면 레이블을 기준으로 정렬한 새 Series를 반환하고, 그렇지 않으면 원래 Series를 갱신하고 None을 반환합니다.

  **매개변수:**
    **axis : {0 or ‘index’}**
      사용되지 않습니다. DataFrame과의 호환성을 위해 필요한 매개변수입니다.

    **level : int, optional**
      None이 아니면 지정한 인덱스 레벨의 값을 기준으로 정렬합니다.

    **ascending : bool or list-like of bools, default True**
      오름차순으로 정렬할지 내림차순으로 정렬할지 지정합니다. 인덱스가 MultiIndex이면 레벨마다 정렬 방향을 개별적으로 제어할 수 있습니다.

    **inplace : bool, default False**
      True이면 연산을 제자리에서 수행합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **kind : {‘quicksort’, ‘mergesort’, ‘heapsort’, ‘stable’}, default ‘quicksort’**
      정렬 알고리즘을 선택합니다. 자세한 내용은 [`numpy.sort()`](https://numpy.org/doc/stable/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")도 참고하세요. 주어진 입력에 대한 정렬 순서는 결정적입니다. ‘mergesort’와 ‘stable’만 안정 알고리즘이며, 같은 키의 상대적 순서를 보존합니다. MultiIndex를 기준으로 정렬하거나 level을 지정한 경우 이 옵션은 무시됩니다.

    **na_position : {‘first’, ‘last’}, default ‘last’**
      ‘first’는 NaN을 맨 앞에, ‘last’는 NaN을 맨 뒤에 둡니다. MultiIndex에는 구현되어 있지 않습니다.

    **sort_remaining : bool, default True**
      True이고 레벨을 기준으로 정렬하며 인덱스가 다중 레벨이면, 지정한 레벨을 기준으로 정렬한 후 다른 레벨도 (순서대로) 정렬합니다.

    **ignore_index : bool, default False**
      True이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

    **key : callable, optional**
      None이 아니면 정렬하기 전에 인덱스 값에 key 함수를 적용합니다. 이는 내장 함수 `sorted()`의 key 인수와 비슷하지만, 이 key 함수는 *벡터화*되어 있어야 한다는 중요한 차이가 있습니다. `Index`를 받아 같은 형상의 `Index`를 반환해야 합니다.

  **반환값:**
    **Series or None**
      레이블을 기준으로 정렬된 원래 Series, 또는 `inplace=True`이면 None입니다.

  더 보기

  **[`DataFrame.sort_index`](pandas.DataFrame.sort_index.md#pandas.DataFrame.sort_index "pandas.DataFrame.sort_index")**
    인덱스를 기준으로 DataFrame을 정렬합니다.

  **[`DataFrame.sort_values`](pandas.DataFrame.sort_values.md#pandas.DataFrame.sort_values "pandas.DataFrame.sort_values")**
    값을 기준으로 DataFrame을 정렬합니다.

  **[`Series.sort_values`](pandas.Series.sort_values.md#pandas.Series.sort_values "pandas.Series.sort_values")**
    값을 기준으로 Series를 정렬합니다.

  예제

  ```python
  >>> s = pd.Series(["a", "b", "c", "d"], index=[3, 2, 1, 4])
  >>> s.sort_index()
  1    c
  2    b
  3    a
  4    d
  dtype: str
  ```

  내림차순으로 정렬하기

  ```python
  >>> s.sort_index(ascending=False)
  4    d
  3    a
  2    b
  1    c
  dtype: str
  ```

  기본적으로 NaN은 맨 뒤에 놓이지만, na_position을 사용하면 맨 앞에 둘 수 있습니다

  ```python
  >>> s = pd.Series(["a", "b", "c", "d"], index=[3, 2, 1, np.nan])
  >>> s.sort_index(na_position="first")
  NaN     d
   1.0    c
   2.0    b
   3.0    a
  dtype: str
  ```

  정렬할 인덱스 레벨 지정하기

  ```python
  >>> arrays = [
  ...     np.array(["qux", "qux", "foo", "foo", "baz", "baz", "bar", "bar"]),
  ...     np.array(["two", "one", "two", "one", "two", "one", "two", "one"]),
  ... ]
  >>> s = pd.Series([1, 2, 3, 4, 5, 6, 7, 8], index=arrays)
  >>> s.sort_index(level=1)
  bar  one    8
  baz  one    6
  foo  one    4
  qux  one    2
  bar  two    7
  baz  two    5
  foo  two    3
  qux  two    1
  dtype: int64
  ```

  레벨을 기준으로 정렬할 때 나머지 레벨로는 정렬하지 않기

  ```python
  >>> s.sort_index(level=1, sort_remaining=False)
  qux  one    2
  foo  one    4
  baz  one    6
  bar  one    8
  qux  two    1
  foo  two    3
  baz  two    5
  bar  two    7
  dtype: int64
  ```

  정렬하기 전에 key 함수 적용하기

  ```python
  >>> s = pd.Series([1, 2, 3, 4], index=["A", "b", "C", "d"])
  >>> s.sort_index(key=lambda x: x.str.lower())
  A    1
  b    2
  C    3
  d    4
  dtype: int64
  ```
