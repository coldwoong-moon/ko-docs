<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.cat

**Series.cat()**
  Series 값의 범주형 프로퍼티에 대한 접근자 객체입니다.

  이 접근자는 범주에 접근하거나, 범주의 이름을 바꾸거나, 순서를 바꾸거나, 범주를 추가 및 제거하는 등 내부 범주형 데이터를 다루는 메서드와 프로퍼티를 제공합니다.

  **매개변수:**
    **data : Series or CategoricalIndex**
      범주형 접근자가 연결된 객체입니다.

  더 보기

  **[`Series.dt`](pandas.Series.dt.md#pandas.Series.dt "pandas.Series.dt")**
    Series 값의 datetime 유사 프로퍼티에 대한 접근자 객체입니다.

  **[`Series.sparse`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.html)**
    희소 행렬 데이터 타입에 대한 접근자입니다.

  예제

  ```python
  >>> s = pd.Series(list("abbccc")).astype("category")
  >>> s
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (3, str): ['a', 'b', 'c']
  ```

  ```python
  >>> s.cat.categories
  Index(['a', 'b', 'c'], dtype='str')
  ```

  ```python
  >>> s.cat.rename_categories(list("cba"))
  0    c
  1    b
  2    b
  3    a
  4    a
  5    a
  dtype: category
  Categories (3, str): ['c', 'b', 'a']
  ```

  ```python
  >>> s.cat.reorder_categories(list("cba"))
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (3, str): ['c', 'b', 'a']
  ```

  ```python
  >>> s.cat.add_categories(["d", "e"])
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (5, str): ['a', 'b', 'c', 'd', 'e']
  ```

  ```python
  >>> s.cat.remove_categories(["a", "c"])
  0    NaN
  1      b
  2      b
  3    NaN
  4    NaN
  5    NaN
  dtype: category
  Categories (1, str): ['b']
  ```

  ```python
  >>> s1 = s.cat.add_categories(["d", "e"])
  >>> s1.cat.remove_unused_categories()
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (3, str): ['a', 'b', 'c']
  ```

  ```python
  >>> s.cat.set_categories(list("abcde"))
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (5, str): ['a', 'b', 'c', 'd', 'e']
  ```

  ```python
  >>> s.cat.as_ordered()
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (3, str): ['a' < 'b' < 'c']
  ```

  ```python
  >>> s.cat.as_unordered()
  0    a
  1    b
  2    b
  3    c
  4    c
  5    c
  dtype: category
  Categories (3, str): ['a', 'b', 'c']
  ```
