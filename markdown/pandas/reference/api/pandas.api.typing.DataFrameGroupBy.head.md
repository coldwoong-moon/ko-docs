<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.head.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.head

**DataFrameGroupBy.head(*n=5*)**
  각 그룹의 처음 n개 행을 반환합니다.

  `.apply(lambda x: x.head(n))`과 비슷하지만, 원래 인덱스와 순서를 보존한 채 원래 DataFrame의 행 부분집합을 반환합니다(`as_index` 플래그는 무시됩니다).

  **매개변수:**
    **n : int**
      양수이면 각 그룹의 시작 부분에서 포함할 항목의 개수입니다. 음수이면 각 그룹의 끝부분에서 제외할 항목의 개수입니다.

  **반환값:**
    **Series 또는 DataFrame**
      n에 따라 결정되는 원래 Series 또는 DataFrame의 부분집합입니다.

  더 보기

  **[`Series.head`](pandas.Series.head.md)**
    Series에 head 함수를 적용합니다.

  **[`DataFrame.head`](pandas.DataFrame.head.md)**
    DataFrame의 각 행 또는 열에 head 함수를 적용합니다.

  예제

  ```python
  >>> df = pd.DataFrame([[1, 2], [1, 4], [5, 6]], columns=["A", "B"])
  >>> df.groupby("A").head(1)
     A  B
  0  1  2
  2  5  6
  >>> df.groupby("A").head(-1)
     A  B
  0  1  2
  ```
