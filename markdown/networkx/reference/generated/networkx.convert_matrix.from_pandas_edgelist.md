<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.convert_matrix.from_pandas_edgelist.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# from_pandas_edgelist

**from_pandas_edgelist(*df*, *source='source'*, *target='target'*, *edge_attr=None*, *create_using=None*, *edge_key=None*)**
  간선 리스트가 담긴 Pandas DataFrame에서 그래프를 만들어 반환합니다.

  Pandas DataFrame에는 노드 이름을 담은 열이 두 개 이상, 간선 속성을 담은 열이 0개 이상 있어야 합니다. 각 행은 간선 인스턴스 하나로 처리됩니다.

  참고: 이 함수는 DataFrame.values를 순회하는데, 이때 행 안의 여러 열에 걸쳐 데이터 타입이 유지된다는 보장이 없습니다. 이는 행 전체가 숫자이고 int와 float가 섞여 있을 때만 문제가 됩니다. 그 경우 모든 값이 float로 반환됩니다. 예제는 DataFrame.iterrows 문서를 참고하세요.

  **매개변수:**
    **df : Pandas DataFrame**
      그래프의 간선 목록 표현입니다.

    **source : str or int**
      출발 노드(유향 그래프의 경우)를 담은 유효한 열 이름(문자열 또는 정수)입니다.

    **target : str or int**
      도착 노드(유향 그래프의 경우)를 담은 유효한 열 이름(문자열 또는 정수)입니다.

    **edge_attr : str or int, iterable, True, or None**
      항목을 가져와 그래프에 간선 속성으로 추가하는 데 사용할 유효한 열 이름(str 또는 int)이나 열 이름의 이터러블입니다. [`True`](../../../python/builtins/constants.md#True "(in Python v3.15)")이면 `source`, `target`, `edge_key`를 제외한 모든 열을 추가합니다. [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 그래프에 간선 속성을 추가하지 않습니다.

    **create_using : NetworkX 그래프 생성자, optional (default=nx.Graph)**
      만들 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다.

    **edge_key : str or None, optional (default=None)**
      (MultiGraph의 경우) 간선 키를 담은 유효한 열 이름입니다. create_using이 다중 그래프이면 간선을 추가할 때 이 열의 값을 간선 키로 사용합니다.

  더 보기

  **[`to_pandas_edgelist`](networkx.convert_matrix.to_pandas_edgelist.md#networkx.convert_matrix.to_pandas_edgelist "networkx.convert_matrix.to_pandas_edgelist")**

  참고 사항

  노드 속성을 별도의 데이터프레임 `df_nodes`에 저장해 두었다면 다음 코드로 그 속성을 그래프 `G`에 불러올 수 있습니다:

  ```python
  df_nodes = pd.DataFrame({"node_id": [1, 2, 3], "attribute1": ["A", "B", "C"]})
  G.add_nodes_from((n, dict(d)) for n, d in df_nodes.iterrows())
  ```

  예제

  간선에 단순한 정수 가중치를 주는 예입니다.

  ```python
  >>> import pandas as pd
  >>> pd.options.display.max_columns = 20
  >>> import numpy as np
  >>> rng = np.random.RandomState(seed=5)
  >>> ints = rng.randint(1, 11, size=(3, 2))
  >>> a = ["A", "B", "C"]
  >>> b = ["D", "A", "E"]
  >>> df = pd.DataFrame(ints, columns=["weight", "cost"])
  >>> df[0] = a
  >>> df["b"] = b
  >>> df[["weight", "cost", 0, "b"]]
     weight  cost  0  b
  0       4     7  A  D
  1       7     1  B  A
  2      10     9  C  E
  >>> G = nx.from_pandas_edgelist(df, 0, "b", ["weight", "cost"])
  >>> G["E"]["C"]["weight"]
  10
  >>> G["E"]["C"]["cost"]
  9
  >>> edges = pd.DataFrame(
  ...     {
  ...         "source": [0, 1, 2],
  ...         "target": [2, 2, 3],
  ...         "weight": [3, 4, 5],
  ...         "color": ["red", "blue", "blue"],
  ...     }
  ... )
  >>> G = nx.from_pandas_edgelist(edges, edge_attr=True)
  >>> G[0][2]["color"]
  'red'
  ```

  사용자 지정 키로 다중 그래프를 만드는 예입니다.

  ```python
  >>> edges = pd.DataFrame(
  ...     {
  ...         "source": [0, 1, 2, 0],
  ...         "target": [2, 2, 3, 2],
  ...         "my_edge_key": ["A", "B", "C", "D"],
  ...         "weight": [3, 4, 5, 6],
  ...         "color": ["red", "blue", "blue", "blue"],
  ...     }
  ... )
  >>> G = nx.from_pandas_edgelist(
  ...     edges,
  ...     edge_key="my_edge_key",
  ...     edge_attr=["weight", "color"],
  ...     create_using=nx.MultiGraph(),
  ... )
  >>> G[0][2]
  AtlasView({'A': {'weight': 3, 'color': 'red'}, 'D': {'weight': 6, 'color': 'blue'}})
  ```
