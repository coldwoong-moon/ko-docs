<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.items.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.items

**DataFrame.items()**
  (열 이름, Series) 쌍을 순회합니다.

  DataFrame의 열을 순회하며, 열 이름과 내용을 Series로 담은 튜플을 반환합니다.

  **산출값:**
    **label : object**
      순회하는 DataFrame의 열 이름입니다.

    **content : Series**
      각 레이블에 속하는 열 항목을 담은 Series입니다.

  더 보기

  **[`DataFrame.iterrows`](pandas.DataFrame.iterrows.md#pandas.DataFrame.iterrows "pandas.DataFrame.iterrows")**
    DataFrame 행을 (인덱스, Series) 쌍으로 순회합니다.

  **[`DataFrame.itertuples`](pandas.DataFrame.itertuples.md#pandas.DataFrame.itertuples "pandas.DataFrame.itertuples")**
    DataFrame의 행을 값의 namedtuple로 순회합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "species": ["bear", "bear", "marsupial"],
  ...         "population": [1864, 22000, 80000],
  ...     },
  ...     index=["panda", "polar", "koala"],
  ... )
  >>> df
          species   population
  panda   bear      1864
  polar   bear      22000
  koala   marsupial 80000
  >>> for label, content in df.items():
  ...     print(f"label: {label}")
  ...     print(f"content: {content}", sep="\n")
  label: species
  content:
  panda         bear
  polar         bear
  koala    marsupial
  Name: species, dtype: str
  label: population
  content:
  panda     1864
  polar    22000
  koala    80000
  Name: population, dtype: int64
  ```
