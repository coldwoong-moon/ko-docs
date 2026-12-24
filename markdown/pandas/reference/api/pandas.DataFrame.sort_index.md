<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.sort_index

**DataFrame.sort_index(*, *axis=0*, *level=None*, *ascending=True*, *inplace=<no_default>*, *kind='quicksort'*, *na_position='last'*, *sort_remaining=True*, *ignore_index=False*, *key=None*)**
  (축을 따라) 레이블을 기준으로 객체를 정렬합니다.

  inplace 인수가 `False`이면 레이블로 정렬한 새 DataFrame을 반환하고, 그렇지 않으면 원본 DataFrame을 업데이트하고 None을 반환합니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      정렬할 축입니다. 값 0은 행을, 1은 열을 나타냅니다.

    **level : int or level name or list of ints or list of level names**
      None이 아니면 지정한 인덱스 레벨의 값을 기준으로 정렬합니다.

    **ascending : bool or list-like of bools, default True**
      오름차순으로 정렬할지 내림차순으로 정렬할지 지정합니다. 인덱스가 MultiIndex이면 레벨마다 정렬 방향을 개별적으로 제어할 수 있습니다.

    **inplace : bool, default False**
      새 DataFrame을 만드는 대신 이 DataFrame을 수정할지 여부입니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **kind : {‘quicksort’, ‘mergesort’, ‘heapsort’, ‘stable’}, default ‘quicksort’**
      정렬 알고리즘을 선택합니다. 자세한 내용은 [`numpy.sort()`](https://numpy.org/doc/stable/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")도 참고하세요. 주어진 입력에 대한 정렬 순서는 결정적입니다. ‘mergesort’와 ‘stable’만 안정 알고리즘이며, 같은 키의 상대적 순서를 보존합니다. MultiIndex를 기준으로 정렬하거나 level을 지정한 경우 이 옵션은 무시됩니다.

    **na_position : {‘first’, ‘last’}, default ‘last’**
      first이면 NaN을 맨 앞에, last이면 NaN을 맨 뒤에 둡니다. MultiIndex에는 구현되지 않았습니다.

    **sort_remaining : bool, default True**
      True이고 레벨을 기준으로 정렬하며 인덱스가 다중 레벨이면, 지정한 레벨을 기준으로 정렬한 후 다른 레벨도 (순서대로) 정렬합니다.

    **ignore_index : bool, default False**
      True이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

    **key : callable, optional**
      None이 아니면 정렬하기 전에 인덱스 값에 키 함수를 적용합니다. 내장 `sorted()` 함수의 key 인수와 비슷하지만, 이 key 함수는 *벡터화* 되어야 한다는 큰 차이가 있습니다. `Index`를 받아 같은 형상의 `Index`를 반환해야 합니다. MultiIndex 입력에는 키가 *레벨별로* 적용됩니다.

  **반환값:**
    **DataFrame or None**
      레이블로 정렬한 원본 DataFrame이거나, `inplace=True`이면 None입니다.

  더 보기

  **[`Series.sort_index`](pandas.Series.sort_index.md#pandas.Series.sort_index "pandas.Series.sort_index")**
    인덱스로 Series를 정렬합니다.

  **[`DataFrame.sort_values`](pandas.DataFrame.sort_values.md#pandas.DataFrame.sort_values "pandas.DataFrame.sort_values")**
    값을 기준으로 DataFrame을 정렬합니다.

  **[`Series.sort_values`](pandas.Series.sort_values.md#pandas.Series.sort_values "pandas.Series.sort_values")**
    값을 기준으로 Series를 정렬합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [1, 2, 3, 4, 5], index=[100, 29, 234, 1, 150], columns=["A"]
  ... )
  >>> df.sort_index()
       A
  1    4
  29   2
  100  1
  150  5
  234  3
  ```

  기본적으로 오름차순으로 정렬합니다. 내림차순으로 정렬하려면 `ascending=False`를 사용합니다.

  ```python
  >>> df.sort_index(ascending=False)
       A
  234  3
  150  5
  100  1
  29   2
  1    4
  ```

  정렬하기 전에 인덱스에 적용할 키 함수를 지정할 수 있습니다. `MultiIndex`에서는 각 레벨에 따로 적용됩니다.

  ```python
  >>> df = pd.DataFrame({"a": [1, 2, 3, 4]}, index=["A", "b", "C", "d"])
  >>> df.sort_index(key=lambda x: x.str.lower())
     a
  A  1
  b  2
  C  3
  d  4
  ```
