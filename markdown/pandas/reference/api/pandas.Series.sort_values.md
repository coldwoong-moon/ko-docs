<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.sort_values.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.sort_values

**Series.sort_values(*, *axis=0*, *ascending=True*, *inplace=<no_default>*, *kind='quicksort'*, *na_position='last'*, *ignore_index=False*, *key=None*)**
  값을 기준으로 정렬합니다.

  어떤 기준에 따라 Series를 오름차순 또는 내림차순으로 정렬합니다.

  **매개변수:**
    **axis : {0 or ‘index’}**
      사용되지 않습니다. DataFrame과의 호환성을 위해 필요한 매개변수입니다.

    **ascending : bool or list of bools, default True**
      True이면 값을 오름차순으로, 그렇지 않으면 내림차순으로 정렬합니다.

    **inplace : bool, default False**
      True이면 연산을 제자리에서 수행합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **kind : {‘quicksort’, ‘mergesort’, ‘heapsort’, ‘stable’}, default ‘quicksort’**
      정렬 알고리즘을 선택합니다. 자세한 내용은 [`numpy.sort()`](https://numpy.org/doc/stable/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")도 참고하세요. 주어진 입력에 대한 정렬 순서는 결정적입니다. mergesort와 stable만 안정 알고리즘이며, 같은 키의 상대적 순서를 보존합니다.

    **na_position : {‘first’ or ‘last’}, default ‘last’**
      인수 ‘first’는 NaN을 맨 앞에, ‘last’는 NaN을 맨 뒤에 둡니다.

    **ignore_index : bool, default False**
      True이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

    **key : callable, optional**
      None이 아니면 정렬하기 전에 Series 값에 key 함수를 적용합니다. 이는 내장 함수 `sorted()`의 key 인수와 비슷하지만, 이 key 함수는 *벡터화*되어 있어야 한다는 중요한 차이가 있습니다. `Series`를 받아 배열형 객체를 반환해야 합니다.

  **반환값:**
    **Series or None**
      값을 기준으로 정렬된 Series, 또는 `inplace=True`이면 None입니다.

  더 보기

  **[`Series.sort_index`](pandas.Series.sort_index.md#pandas.Series.sort_index "pandas.Series.sort_index")**
    Series 인덱스를 기준으로 정렬합니다.

  **[`DataFrame.sort_values`](pandas.DataFrame.sort_values.md#pandas.DataFrame.sort_values "pandas.DataFrame.sort_values")**
    어느 한 축을 따라 값을 기준으로 DataFrame을 정렬합니다.

  **[`DataFrame.sort_index`](pandas.DataFrame.sort_index.md#pandas.DataFrame.sort_index "pandas.DataFrame.sort_index")**
    인덱스를 기준으로 DataFrame을 정렬합니다.

  예제

  ```python
  >>> s = pd.Series([np.nan, 1, 3, 10, 5])
  >>> s
  0     NaN
  1     1.0
  2     3.0
  3     10.0
  4     5.0
  dtype: float64
  ```

  값을 오름차순으로 정렬하기(기본 동작)

  ```python
  >>> s.sort_values(ascending=True)
  1     1.0
  2     3.0
  4     5.0
  3    10.0
  0     NaN
  dtype: float64
  ```

  값을 내림차순으로 정렬하기

  ```python
  >>> s.sort_values(ascending=False)
  3    10.0
  4     5.0
  2     3.0
  1     1.0
  0     NaN
  dtype: float64
  ```

  NA를 맨 앞에 두고 값 정렬하기

  ```python
  >>> s.sort_values(na_position="first")
  0     NaN
  1     1.0
  2     3.0
  4     5.0
  3    10.0
  dtype: float64
  ```

  문자열 Series 정렬하기

  ```python
  >>> s = pd.Series(["z", "b", "d", "a", "c"])
  >>> s
  0    z
  1    b
  2    d
  3    a
  4    c
  dtype: str
  ```

  ```python
  >>> s.sort_values()
  3    a
  1    b
  4    c
  2    d
  0    z
  dtype: str
  ```

  key 함수를 사용해 정렬합니다. key 함수에는 값의 `Series`가 전달되며, 배열형 객체를 반환해야 합니다.

  ```python
  >>> s = pd.Series(["a", "B", "c", "D", "e"])
  >>> s.sort_values()
  1    B
  3    D
  0    a
  2    c
  4    e
  dtype: str
  >>> s.sort_values(key=lambda x: x.str.lower())
  0    a
  1    B
  2    c
  3    D
  4    e
  dtype: str
  ```

  여기에는 NumPy ufunc가 잘 맞습니다. 예를 들어 값의 `sin`을 기준으로 정렬할 수 있습니다

  ```python
  >>> s = pd.Series([-4, -2, 0, 2, 4])
  >>> s.sort_values(key=np.sin)
  1   -2
  4    4
  2    0
  0   -4
  3    2
  dtype: int64
  ```

  Series를 받아 배열형 객체를 반환하기만 하면 더 복잡한 사용자 정의 함수도 사용할 수 있습니다

  ```python
  >>> s.sort_values(key=lambda x: np.tan(x.cumsum()))
  0   -4
  3    2
  4    4
  1   -2
  2    0
  dtype: int64
  ```
