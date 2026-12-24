<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.iterrows

**DataFrame.iterrows()**
  DataFrame 행을 (인덱스, Series) 쌍으로 순회합니다.

  각 행은 (index, Series) 튜플로 산출되며, Series의 인덱스는 DataFrame의 열과 같습니다. dtype은 행 전체에서 유지되지 않을 수 있다는 점에 유의하세요. 속도와 타입 일관성을 위해서는 [`itertuples()`](pandas.DataFrame.itertuples.md#pandas.DataFrame.itertuples "pandas.DataFrame.itertuples")를 사용하는 것이 좋습니다.

  **산출값:**
    **index : label or tuple of label**
      행의 인덱스입니다. MultiIndex의 경우 튜플입니다.

    **data : Series**
      행의 데이터를 담은 Series입니다.

  더 보기

  **[`DataFrame.itertuples`](pandas.DataFrame.itertuples.md#pandas.DataFrame.itertuples "pandas.DataFrame.itertuples")**
    DataFrame의 행을 값의 namedtuple로 순회합니다.

  **[`DataFrame.items`](pandas.DataFrame.items.md#pandas.DataFrame.items "pandas.DataFrame.items")**
    (열 이름, Series) 쌍을 순회합니다.

  비고

  1. `iterrows`는 각 행에 대해 Series를 반환하므로 행 전체에서 dtype을 유지하지 **않습니다**(DataFrame에서 dtype은 열 단위로 유지됩니다).

     행을 순회하면서 dtype을 유지하려면 값의 namedtuple을 반환하며 일반적으로 `iterrows`보다 빠른 [`itertuples()`](pandas.DataFrame.itertuples.md#pandas.DataFrame.itertuples "pandas.DataFrame.itertuples")를 사용하는 것이 좋습니다.
  2. 순회 중인 대상을 **절대 수정해서는 안 됩니다**. 모든 경우에 동작한다고 보장되지 않습니다. 데이터 타입에 따라 이터레이터가 뷰가 아닌 사본을 반환하며, 여기에 쓰더라도 효과가 없습니다.

  예제

  ```python
  >>> df = pd.DataFrame([[1, 1.5]], columns=["int", "float"])
  >>> row = next(df.iterrows())[1]
  >>> row
  int      1.0
  float    1.5
  Name: 0, dtype: float64
  >>> print(row.dtype)
  float64
  >>> print(df["int"].dtype)
  int64
  ```
