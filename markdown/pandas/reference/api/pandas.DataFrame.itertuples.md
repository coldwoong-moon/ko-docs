<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.itertuples.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.itertuples

**DataFrame.itertuples(*index=True*, *name='Pandas'*)**
  DataFrame 행을 네임드 튜플로 순회합니다.

  각 행은 열 이름이나 위치 이름에서 가져온 필드 이름을 가진 namedtuple(`name`이 None이면 일반 튜플)이 됩니다. 일반적으로 [`iterrows()`](pandas.DataFrame.iterrows.md#pandas.DataFrame.iterrows "pandas.DataFrame.iterrows")보다 빠르고 타입이 더 안정적입니다.

  **매개변수:**
    **index : bool, default True**
      True이면 인덱스를 튜플의 첫 번째 요소로 반환합니다.

    **name : str or None, default “Pandas”**
      반환되는 namedtuple의 이름입니다. None이면 일반 튜플을 반환합니다.

  **반환값:**
    **iterator**
      DataFrame의 각 행에 대한 namedtuple을 순회하는 객체입니다. 첫 번째 필드는 인덱스일 수 있고 이어지는 필드는 열 값입니다.

  더 보기

  **[`DataFrame.iterrows`](pandas.DataFrame.iterrows.md#pandas.DataFrame.iterrows "pandas.DataFrame.iterrows")**
    DataFrame 행을 (인덱스, Series) 쌍으로 순회합니다.

  **[`DataFrame.items`](pandas.DataFrame.items.md#pandas.DataFrame.items "pandas.DataFrame.items")**
    (열 이름, Series) 쌍을 순회합니다.

  비고

  열 이름이 유효하지 않은 Python 식별자이거나, 중복되거나, 밑줄로 시작하면 위치 이름으로 바뀝니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"num_legs": [4, 2], "num_wings": [0, 2]}, index=["dog", "hawk"]
  ... )
  >>> df
        num_legs  num_wings
  dog          4          0
  hawk         2          2
  >>> for row in df.itertuples():
  ...     print(row)
  Pandas(Index='dog', num_legs=4, num_wings=0)
  Pandas(Index='hawk', num_legs=2, num_wings=2)
  ```

  index 매개변수를 False로 설정하면 튜플의 첫 번째 요소에서 인덱스를 제거할 수 있습니다.

  ```python
  >>> for row in df.itertuples(index=False):
  ...     print(row)
  Pandas(num_legs=4, num_wings=0)
  Pandas(num_legs=2, num_wings=2)
  ```

  name 매개변수를 설정하면 생성되는 namedtuple에 사용자 지정 이름을 붙일 수 있습니다.

  ```python
  >>> for row in df.itertuples(name="Animal"):
  ...     print(row)
  Animal(Index='dog', num_legs=4, num_wings=0)
  Animal(Index='hawk', num_legs=2, num_wings=2)
  ```
