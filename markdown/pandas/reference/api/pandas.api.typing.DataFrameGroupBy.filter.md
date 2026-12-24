<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.filter.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.filter

**DataFrameGroupBy.filter(*func*, *dropna=True*, args*, *kwargs*)**
  기준을 만족하지 않는 그룹의 요소를 걸러 냅니다.

  func가 지정한 불리언 기준을 만족하지 않는 그룹의 요소는 걸러집니다.

  **매개변수:**
    **func : function**
      각 그룹에 적용할 기준입니다. True 또는 False를 반환해야 합니다.

    **dropna : bool**
      필터를 통과하지 못한 그룹을 제거합니다. 기본값은 True입니다. False이면 False로 평가된 그룹은 NaN으로 채워집니다.

    ***args : tuple**
      func에 전달할 추가 위치 인수입니다.

    **kwargs : dict**
      func에 전달할 추가 키워드 인수입니다.

  **반환값:**
    **DataFrame**
      원래 DataFrame을 필터링한 부분집합입니다.

  더 보기

  **[`DataFrame.filter`](pandas.DataFrame.filter.md)**
    그룹화되지 않은 DataFrame의 요소를 필터링합니다.

  **[`SeriesGroupBy.filter`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.filter.html#pandas.api.typing.SeriesGroupBy.filter "(pandasref에서)")**
    기준에 따라 그룹의 요소를 필터링합니다.

  비고

  어떤 그룹을 다루고 있는지 알아야 할 때를 위해 각 하위 프레임에는 ‘name’ 어트리뷰트가 주어집니다.

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": ["foo", "bar", "foo", "bar", "foo", "bar"],
  ...         "B": [1, 2, 3, 4, 5, 6],
  ...         "C": [2.0, 5.0, 8.0, 1.0, 2.0, 9.0],
  ...     }
  ... )
  >>> grouped = df.groupby("A")
  >>> grouped.filter(lambda x: x["B"].mean() > 3.0)
       A  B    C
  1  bar  2  5.0
  3  bar  4  1.0
  5  bar  6  9.0
  ```
