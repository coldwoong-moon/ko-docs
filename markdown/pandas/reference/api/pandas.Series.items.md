<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.items.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.items

**Series.items()**
  (인덱스, 값) 튜플을 지연 방식으로 반복합니다.

  이 메서드는 이터러블 튜플 (index, value)를 반환합니다. 지연 이터레이터를 만들고 싶을 때 편리합니다.

  **반환값:**
    **iterable**
      Series의 (index, value) 쌍을 담은 튜플의 이터러블입니다.

  더 보기

  **[`DataFrame.items`](pandas.DataFrame.items.md#pandas.DataFrame.items "pandas.DataFrame.items")**
    (열 이름, Series) 쌍을 순회합니다.

  **[`DataFrame.iterrows`](pandas.DataFrame.iterrows.md#pandas.DataFrame.iterrows "pandas.DataFrame.iterrows")**
    DataFrame 행을 (인덱스, Series) 쌍으로 순회합니다.

  예제

  ```python
  >>> s = pd.Series(["A", "B", "C"])
  >>> for index, value in s.items():
  ...     print(f"Index : {index}, Value : {value}")
  Index : 0, Value : A
  Index : 1, Value : B
  Index : 2, Value : C
  ```
