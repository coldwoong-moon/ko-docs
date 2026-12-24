<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.unique.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index.unique

**Index.unique(*level=None*)**
  인덱스의 고유한 값을 반환합니다.

  고유한 값을 나타난 순서대로 반환하며, 정렬하지 않습니다.

  **매개변수:**
    **level : int or hashable, optional**
      지정한 레벨의 값만 반환합니다(MultiIndex의 경우). int이면 정수 위치로, 그렇지 않으면 레벨 이름으로 레벨을 가져옵니다.

  **반환값:**
    **Index**
      인덱스의 고유한 값입니다.

  더 보기

  **[`unique`](pandas.unique.md#pandas.unique "pandas.unique")**
    해당 열의 고유한 값을 담은 NumPy 배열입니다.

  **[`Series.unique`](pandas.Series.unique.md#pandas.Series.unique "pandas.Series.unique")**
    Series 객체의 고유한 값을 반환합니다.

  예제

  ```python
  >>> idx = pd.Index([1, 1, 2, 3, 3])
  >>> idx.unique()
  Index([1, 2, 3], dtype='int64')
  ```
