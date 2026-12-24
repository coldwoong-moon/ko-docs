<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nunique.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.nunique

**DataFrameGroupBy.nunique(*dropna=True*)**
  각 위치의 고유한 요소 개수를 담은 DataFrame을 반환합니다.

  이 메서드는 각 그룹 안에서 열마다 서로 다른 값의 개수를 세며, 선택적으로 NaN 값을 제외합니다.

  **매개변수:**
    **dropna : bool, default True**
      개수에 NaN을 포함하지 않습니다.

  **반환값:**
    **nunique: DataFrame**
      각 위치의 고유한 요소의 개수입니다.

  더 보기

  **[`DataFrame.nunique`](pandas.DataFrame.nunique.md)**
    지정한 축에서 서로 다른 요소의 수를 셉니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "id": ["spam", "egg", "egg", "spam", "ham", "ham"],
  ...         "value1": [1, 5, 5, 2, 5, 5],
  ...         "value2": list("abbaxy"),
  ...     }
  ... )
  >>> df
       id  value1 value2
  0  spam       1      a
  1   egg       5      b
  2   egg       5      b
  3  spam       2      a
  4   ham       5      x
  5   ham       5      y
  ```

  ```python
  >>> df.groupby("id").nunique()
        value1  value2
  id
  egg        1       1
  ham        1       2
  spam       2       1
  ```

  id는 같지만 값이 충돌하는 행이 있는지 확인합니다.

  ```python
  >>> df.groupby("id").filter(lambda g: (g.nunique() > 1).any())
       id  value1 value2
  0  spam       1      a
  3  spam       2      a
  4   ham       5      x
  5   ham       5      y
  ```
