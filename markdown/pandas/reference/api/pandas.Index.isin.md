<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.isin.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index.isin

**Index.isin(*values*, *level=None*)**
  인덱스 값이 values에 있는지를 나타내는 불리언 배열을 반환합니다.

  각 인덱스 값이 전달된 값 집합에 있는지를 나타내는 불리언 배열을 계산합니다. 반환되는 불리언 배열의 길이는 인덱스의 길이와 같습니다.

  **매개변수:**
    **values : set or list-like**
      찾을 값입니다.

    **level : str or int, optional**
      사용할 인덱스 레벨의 이름 또는 위치입니다(인덱스가 MultiIndex인 경우).

  **반환값:**
    **np.ndarray[bool]**
      불리언 값의 NumPy 배열입니다.

  더 보기

  **[`Series.isin`](pandas.Series.isin.md#pandas.Series.isin "pandas.Series.isin")**
    Series의 같은 메서드입니다.

  **[`DataFrame.isin`](pandas.DataFrame.isin.md#pandas.DataFrame.isin "pandas.DataFrame.isin")**
    DataFrame의 같은 메서드입니다.

  비고

  MultiIndex의 경우 values를 레벨 수와 길이가 같은 튜플을 담은 리스트형 객체로 지정하거나 level을 지정해야 합니다. 그렇지 않으면 `ValueError`가 발생합니다.

  level을 지정한 경우:

  - *단 하나의* 인덱스 레벨의 이름이면 그 레벨을 사용합니다.
  - 그렇지 않으면 레벨 위치를 나타내는 숫자여야 합니다.

  예제

  ```python
  >>> idx = pd.Index([1, 2, 3])
  >>> idx
  Index([1, 2, 3], dtype='int64')
  ```

  각 인덱스 값이 값의 리스트에 있는지 확인합니다.

  ```python
  >>> idx.isin([1, 4])
  array([ True, False, False])
  ```

  ```python
  >>> midx = pd.MultiIndex.from_arrays(
  ...     [[1, 2, 3], ["red", "blue", "green"]], names=["number", "color"]
  ... )
  >>> midx
  MultiIndex([(1,   'red'),
              (2,  'blue'),
              (3, 'green')],
             names=['number', 'color'])
  ```

  MultiIndex의 ‘color’ 레벨에 있는 문자열이 색상 리스트에 있는지 확인합니다.

  ```python
  >>> midx.isin(["red", "orange", "yellow"], level="color")
  array([ True, False, False])
  ```

  MultiIndex의 여러 레벨에 걸쳐 확인하려면 튜플의 리스트를 전달합니다.

  ```python
  >>> midx.isin([(1, "red"), (3, "red")])
  array([ True, False, False])
  ```
