<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.apply.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.apply

**DataFrameGroupBy.apply(*func*, args*, *include_groups=False*, *kwargs*)**
  함수 `func`를 그룹별로 적용하고 결과를 결합합니다.

  `apply`에 전달하는 함수는 첫 번째 인수로 dataframe을 받아 DataFrame, Series 또는 스칼라를 반환해야 합니다. 그러면 `apply`가 결과를 다시 하나의 dataframe 또는 series로 합칩니다. 따라서 `apply`는 매우 유연한 그룹화 메서드입니다.

  `apply`는 매우 유연한 메서드이지만, `agg`나 `transform` 같은 더 특화된 메서드를 사용하는 것보다 상당히 느릴 수 있다는 단점이 있습니다. pandas는 각자의 특정 용도에서 `apply`보다 훨씬 빠른 다양한 메서드를 제공하므로, `apply`를 쓰기 전에 그 메서드들을 먼저 사용해 보세요.

  **매개변수:**
    **func : callable**
      첫 번째 인수로 dataframe을 받아 dataframe, series 또는 스칼라를 반환하는 콜러블입니다. 콜러블은 추가로 위치 인수와 키워드 인수를 받을 수 있습니다.

    ***args : tuple**
      `func`에 전달할 선택적 위치 인수입니다.

    **include_groups : bool, default False**
      True이면 그룹화 키가 DataFrame의 열인 경우 그룹화 키에도 `func` 적용을 시도합니다. 이때 TypeError가 발생하면 그룹화 키를 제외하고 결과를 계산합니다. False이면 `func`를 적용할 때 그룹화 키를 제외합니다.

      버전 2.2.0에 추가.

      버전 3.0.0에서 변경.

      기본값이 True에서 False로 바뀌었으며, True는 더 이상 허용되지 않습니다.

    **kwargs : dict**
      `func`에 전달할 선택적 키워드 인수입니다.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹에 `func`를 적용한 결과를 담은 pandas 객체입니다.

  더 보기

  **[`pipe`](pandas.api.typing.DataFrameGroupBy.pipe.md#pandas.api.typing.DataFrameGroupBy.pipe "pandas.api.typing.DataFrameGroupBy.pipe")**
    각 그룹이 아니라 전체 GroupBy 객체에 함수를 적용합니다.

  **[`aggregate`](pandas.api.typing.DataFrameGroupBy.aggregate.md#pandas.api.typing.DataFrameGroupBy.aggregate "pandas.api.typing.DataFrameGroupBy.aggregate")**
    GroupBy 객체에 집계 함수를 적용합니다.

  **[`transform`](pandas.api.typing.DataFrameGroupBy.transform.md#pandas.api.typing.DataFrameGroupBy.transform "pandas.api.typing.DataFrameGroupBy.transform")**
    GroupBy 객체에 열 단위로 함수를 적용합니다.

  **[`Series.apply`](pandas.Series.apply.md)**
    Series에 함수를 적용합니다.

  **[`DataFrame.apply`](pandas.DataFrame.apply.md)**
    DataFrame의 각 행 또는 열에 함수를 적용합니다.

  비고

  자세한 내용과 예제는 사용자 안내서의 [유연한 apply](../../user_guide/groupby.md#groupby-apply)를 참고하세요.

  결과 dtype은 전달된 `func`의 반환값을 반영합니다. 아래 예제를 참고하세요.

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  `func`에 전달되는 각 그룹에는 그룹 키(해당 그룹의 그룹화 값)로 설정된 `name` 어트리뷰트가 있습니다. 이는 현재 그룹을 식별할 때 유용합니다. 예를 들어 객체의 열이 아니라 외부 그루퍼로 그룹화할 때 그렇습니다.

  예제

  ```python
  >>> df = pd.DataFrame({"A": "a a b".split(), "B": [1, 2, 3], "C": [4, 6, 5]})
  >>> g1 = df.groupby("A", group_keys=False)
  >>> g2 = df.groupby("A", group_keys=True)
  ```

  `g1`과 `g2`에는 `a`와 `b` 두 그룹이 있으며, `group_keys` 인수만 다르다는 점에 주목하세요. apply를 여러 방식으로 호출하면 서로 다른 그룹화 결과를 얻을 수 있습니다.

  예제 1: 아래에서 apply에 전달된 함수는 DataFrame을 인수로 받아 DataFrame을 반환합니다. apply는 각 그룹의 결과를 새 DataFrame으로 합칩니다.

  ```python
  >>> g1[["B", "C"]].apply(lambda x: x / x.sum())
            B    C
  0  0.333333  0.4
  1  0.666667  0.6
  2  1.000000  1.0
  ```

  위에서는 그룹이 인덱스에 포함되지 않습니다. `group_keys=True`인 `g2`를 사용하면 그룹을 포함할 수 있습니다.

  ```python
  >>> g2[["B", "C"]].apply(lambda x: x / x.sum())
              B    C
  A
  a 0  0.333333  0.4
    1  0.666667  0.6
  b 2  1.000000  1.0
  ```

  예제 2: apply에 전달된 함수는 DataFrame을 인수로 받아 Series를 반환합니다. apply는 각 그룹의 결과를 새 DataFrame으로 합칩니다.

  결과 dtype은 전달된 `func`의 반환값을 반영합니다.

  ```python
  >>> g1[["B", "C"]].apply(lambda x: x.astype(float).max() - x.min())
       B    C
  A
  a  1.0  2.0
  b  0.0  0.0
  ```

  ```python
  >>> g2[["B", "C"]].apply(lambda x: x.astype(float).max() - x.min())
       B    C
  A
  a  1.0  2.0
  b  0.0  0.0
  ```

  여기서는 결과의 인덱스가 입력과 같은 꼴이 아니므로(즉 [변환](../../user_guide/groupby.md#groupby-transform)이 아니므로) `group_keys` 인수가 영향을 주지 않습니다.

  예제 3: apply에 전달된 함수는 DataFrame을 인수로 받아 스칼라를 반환합니다. apply는 각 그룹의 결과를 Series로 합치며, 인덱스도 적절히 설정합니다.

  ```python
  >>> g1.apply(lambda x: x.C.max() - x.B.min())
  A
  a    5
  b    2
  dtype: int64
  ```

  예제 4: `apply`에 전달된 함수가 그룹 중 하나에 대해 `None`을 반환합니다. 이 그룹은 결과에서 걸러집니다.

  ```python
  >>> g1.apply(lambda x: None if x.iloc[0, 0] == 3 else x)
     B  C
  0  1  4
  1  2  6
  ```
