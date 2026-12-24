<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.sort_values

**DataFrame.sort_values(*by*, *, *axis=0*, *ascending=True*, *inplace=<no_default>*, *kind='quicksort'*, *na_position='last'*, *ignore_index=False*, *key=None*)**
  두 축 중 하나를 따라 값을 기준으로 정렬합니다.

  이 메서드는 하나 이상의 열의 값이나 인덱스/열 레이블로 DataFrame을 정렬합니다.

  **매개변수:**
    **by : str or list of str**
      정렬 기준으로 사용할 이름 또는 이름의 리스트입니다.

      - axis가 0 또는 ‘index’이면 by에 인덱스 레벨과 열 레이블을 포함할 수 있습니다.
      - axis가 1 또는 ‘columns’이면 by에 열 레벨과 인덱스 레이블을 포함할 수 있습니다.

    **axis : “{0 or ‘index’, 1 or ‘columns’}”, default 0**
      정렬할 축입니다.

    **ascending : bool or list of bool, default True**
      오름차순으로 정렬할지 내림차순으로 정렬할지입니다. 여러 정렬 순서를 사용하려면 리스트를 지정하세요. bool의 리스트이면 by와 길이가 같아야 합니다.

    **inplace : bool, default False**
      True이면 연산을 제자리에서 수행합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **kind : {‘quicksort’, ‘mergesort’, ‘heapsort’, ‘stable’}, default ‘quicksort’**
      정렬 알고리즘의 선택입니다. 자세한 내용은 [`numpy.sort()`](https://numpy.org/doc/stable/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")도 참고하세요. 주어진 입력에 대한 정렬 순서는 결정적입니다. mergesort와 stable만이 같은 키의 상대적 순서를 보존하는 안정 알고리즘입니다. DataFrame에서 이 옵션은 단일 열이나 레이블로 정렬할 때만 적용됩니다.

    **na_position : {‘first’, ‘last’}, default ‘last’**
      first이면 NaN을 맨 앞에, last이면 NaN을 맨 뒤에 둡니다.

    **ignore_index : bool, default False**
      True이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

    **key : callable, optional**
      정렬하기 전에 값에 키 함수를 적용합니다. 내장 `sorted()` 함수의 key 인수와 비슷하지만, 이 key 함수는 *벡터화* 되어야 한다는 큰 차이가 있습니다. `Series`를 받아 입력과 같은 형상의 Series를 반환해야 합니다. by의 각 열에 독립적으로 적용됩니다. 반환된 Series의 값은 정렬 키로 사용됩니다.

  **반환값:**
    **DataFrame or None**
      값을 정렬한 DataFrame이거나, `inplace=True`이면 None입니다.

  더 보기

  **[`DataFrame.sort_index`](pandas.DataFrame.sort_index.md#pandas.DataFrame.sort_index "pandas.DataFrame.sort_index")**
    인덱스로 DataFrame을 정렬합니다.

  **[`Series.sort_values`](pandas.Series.sort_values.md#pandas.Series.sort_values "pandas.Series.sort_values")**
    Series의 비슷한 메서드입니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "col1": ["A", "A", "B", np.nan, "D", "C"],
  ...         "col2": [2, 1, 9, 8, 7, 4],
  ...         "col3": [0, 1, 9, 4, 2, 3],
  ...         "col4": ["a", "B", "c", "D", "e", "F"],
  ...     }
  ... )
  >>> df
    col1  col2  col3 col4
  0    A     2     0    a
  1    A     1     1    B
  2    B     9     9    c
  3  NaN     8     4    D
  4    D     7     2    e
  5    C     4     3    F
  ```

  **단일 열로 정렬**

  이 경우 `col1`의 값에 따라 행을 정렬합니다.

  ```python
  >>> df.sort_values(by=["col1"])
    col1  col2  col3 col4
  0    A     2     0    a
  1    A     1     1    B
  2    B     9     9    c
  5    C     4     3    F
  4    D     7     2    e
  3  NaN     8     4    D
  ```

  **여러 열로 정렬**

  아래와 같이 `by` 인수에 여러 열을 제공할 수도 있습니다. 이 예제에서는 먼저 `col1`에 따라 행을 정렬한 다음, `col1`의 값이 같은 행을 `col2`에 따라 정렬합니다.

  ```python
  >>> df.sort_values(by=["col1", "col2"])
    col1  col2  col3 col4
  1    A     1     1    B
  0    A     2     0    a
  2    B     9     9    c
  5    C     4     3    F
  4    D     7     2    e
  3  NaN     8     4    D
  ```

  **내림차순으로 정렬**

  아래와 같이 `ascending` 인수를 사용해 정렬 순서를 뒤집을 수 있습니다.

  ```python
  >>> df.sort_values(by="col1", ascending=False)
    col1  col2  col3 col4
  4    D     7     2    e
  5    C     4     3    F
  2    B     9     9    c
  0    A     2     0    a
  1    A     1     1    B
  3  NaN     8     4    D
  ```

  `NA` **를 맨 앞에 배치**

  위 예제에서 `col1`에 `NA` 값이 있는 행은 DataFrame의 끝에 배치된다는 점에 유의하세요. 이 동작은 아래와 같이 `na_position` 인수로 변경할 수 있습니다.

  ```python
  >>> df.sort_values(by="col1", ascending=False, na_position="first")
    col1  col2  col3 col4
  3  NaN     8     4    D
  4    D     7     2    e
  5    C     4     3    F
  2    B     9     9    c
  0    A     2     0    a
  1    A     1     1    B
  ```

  **사용자 지정 정렬 순서**

  `key` 인수를 사용하면 정렬 동작을 더 세밀하게 사용자 지정할 수 있습니다. 예를 들어 문자열을 정렬할 때 [글자의 대소문자](https://en.wikipedia.org/wiki/Letter_case)를 무시하고 싶을 수 있습니다.

  ```python
  >>> df.sort_values(by="col4", key=lambda col: col.str.lower())
     col1  col2  col3 col4
  0    A     2     0    a
  1    A     1     1    B
  2    B     9     9    c
  3  NaN     8     4    D
  4    D     7     2    e
  5    C     4     3    F
  ```

  또 다른 일반적인 예는 [자연 정렬](https://en.wikipedia.org/wiki/Natural_sort_order)입니다. 데이터를 자연스러운 순서로 정렬하는 키를 생성하는 함수를 제공하는 `natsort` [패키지](https://github.com/SethMMorton/natsort)를 사용해 수행할 수 있습니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "hours": ["0hr", "128hr", "0hr", "64hr", "64hr", "128hr"],
  ...         "mins": [
  ...             "10mins",
  ...             "40mins",
  ...             "40mins",
  ...             "40mins",
  ...             "10mins",
  ...             "10mins",
  ...         ],
  ...         "value": [10, 20, 30, 40, 50, 60],
  ...     }
  ... )
  >>> df
     hours    mins  value
  0    0hr  10mins     10
  1  128hr  40mins     20
  2    0hr  40mins     30
  3   64hr  40mins     40
  4   64hr  10mins     50
  5  128hr  10mins     60
  >>> from natsort import natsort_keygen
  >>> df.sort_values(
  ...     by=["hours", "mins"],
  ...     key=natsort_keygen(),
  ... )
     hours    mins  value
  0    0hr  10mins     10
  2    0hr  40mins     30
  4   64hr  10mins     50
  3   64hr  40mins     40
  5  128hr  10mins     60
  1  128hr  40mins     20
  ```
