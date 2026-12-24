<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.strip.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.strip

**Series.str.strip(*to_strip=None*)**
  앞쪽과 뒤쪽의 문자를 제거합니다.

  Series/Index의 각 문자열 왼쪽과 오른쪽에서 공백(줄 바꿈 포함) 또는 지정한 문자 집합을 제거합니다. Series에서 문자열이 아닌 값은 NaN으로 대체합니다. [`str.strip()`](../../../python/builtins/stdtypes.md#str.strip "(in Python v3.15)")과 동등합니다.

  **매개변수:**
    **to_strip : str or None, default None**
      제거할 문자의 집합을 지정합니다. 이 문자 집합의 모든 조합이 제거됩니다. None이면 공백을 제거합니다.

  **반환값:**
    **Series or Index of object**
      왼쪽과 오른쪽에서 문자를 제거한 문자열의 Series 또는 Index입니다.

  더 보기

  **[`Series.str.strip`](#pandas.Series.str.strip "pandas.Series.str.strip")**
    Series/Index에서 앞뒤 문자를 제거합니다.

  **[`Series.str.lstrip`](pandas.Series.str.lstrip.md#pandas.Series.str.lstrip "pandas.Series.str.lstrip")**
    Series/Index에서 앞쪽 문자를 제거합니다.

  **[`Series.str.rstrip`](pandas.Series.str.rstrip.md#pandas.Series.str.rstrip "pandas.Series.str.rstrip")**
    Series/Index에서 뒤쪽 문자를 제거합니다.

  예제

  ```python
  >>> s = pd.Series(["1. Ant.  ", "2. Bee!\n", "3. Cat?\t", np.nan, 10, True])
  >>> s
  0    1. Ant.
  1    2. Bee!\n
  2    3. Cat?\t
  3          NaN
  4           10
  5         True
  dtype: object
  ```

  ```python
  >>> s.str.strip()
  0    1. Ant.
  1    2. Bee!
  2    3. Cat?
  3        NaN
  4        NaN
  5        NaN
  dtype: object
  ```

  ```python
  >>> s.str.lstrip("123.")
  0    Ant.
  1    Bee!\n
  2    Cat?\t
  3       NaN
  4       NaN
  5       NaN
  dtype: object
  ```

  ```python
  >>> s.str.rstrip(".!? \n\t")
  0    1. Ant
  1    2. Bee
  2    3. Cat
  3       NaN
  4       NaN
  5       NaN
  dtype: object
  ```

  ```python
  >>> s.str.strip("123.!? \n\t")
  0    Ant
  1    Bee
  2    Cat
  3    NaN
  4    NaN
  5    NaN
  dtype: object
  ```
