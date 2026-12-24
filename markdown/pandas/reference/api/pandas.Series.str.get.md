<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.get.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.get

**Series.str.get(*i*)**
  각 구성 요소에서 지정한 위치 또는 지정한 키의 요소를 추출합니다.

  Series/Index의 각 요소에 있는 리스트, 튜플, dict 또는 문자열에서 요소를 추출합니다.

  **매개변수:**
    **i : int or hashable dict label**
      추출할 요소의 위치 또는 키입니다.

  **반환값:**
    **Series or Index**
      각 값이 대응하는 입력 구성 요소에서 추출한 요소인 Series 또는 Index입니다.

  더 보기

  **[`Series.str.extract`](pandas.Series.str.extract.md#pandas.Series.str.extract "pandas.Series.str.extract")**
    정규식의 캡처 그룹을 DataFrame의 열로 추출합니다.

  예제

  ```python
  >>> s = pd.Series(
  ...     [
  ...         "String",
  ...         (1, 2, 3),
  ...         ["a", "b", "c"],
  ...         123,
  ...         -456,
  ...         {1: "Hello", "2": "World"},
  ...     ]
  ... )
  >>> s
  0                        String
  1                     (1, 2, 3)
  2                     [a, b, c]
  3                           123
  4                          -456
  5    {1: 'Hello', '2': 'World'}
  dtype: object
  ```

  ```python
  >>> s.str.get(1)
  0        t
  1        2
  2        b
  3      NaN
  4      NaN
  5    Hello
  dtype: object
  ```

  ```python
  >>> s.str.get(-1)
  0      g
  1      3
  2      c
  3    NaN
  4    NaN
  5    None
  dtype: object
  ```

  주어진 키를 가진 요소를 반환합니다

  ```python
  >>> s = pd.Series(
  ...     [
  ...         {"name": "Hello", "value": "World"},
  ...         {"name": "Goodbye", "value": "Planet"},
  ...     ]
  ... )
  >>> s.str.get("name")
  0      Hello
  1    Goodbye
  dtype: object
  ```
