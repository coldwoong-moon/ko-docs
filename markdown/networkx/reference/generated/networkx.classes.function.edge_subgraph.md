<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.edge_subgraph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# edge_subgraph

**edge_subgraph(*G*, *edges*)**
  지정한 간선에서 유도된 부분 그래프의 뷰를 반환합니다.

  유도 부분 그래프에는 [`edges`](networkx.classes.function.edges.md#networkx.classes.function.edges "networkx.classes.function.edges")의 각 간선과 그 간선 중 하나 이상에 접한 각 노드가 포함됩니다.

  **매개변수:**
    **G : NetworkX Graph**

    **edges : iterable**
      간선의 이터러블입니다. `G`에 없는 간선은 무시됩니다.

  **반환값:**
    **subgraph : SubGraph 뷰**
      `G`의 읽기 전용 간선 유도 부분 그래프입니다. `G`에 대한 변경은 뷰에 반영됩니다.

  참고 사항

  노드, 간선, 속성의 자체 사본을 가진 가변 부분 그래프를 만들려면 `subgraph.copy()` 또는 `Graph(subgraph)`를 사용하세요.

  부분 그래프의 부분 그래프를 재귀적으로 만들면 부분 그래프의 사슬이 생길 수 있으며, 부분 그래프 뷰가 15개 정도 중첩되면 매우 느려집니다. 다행히 edge_subgraph 필터는 잘 중첩되므로 이 함수에서 원본 그래프를 G로 사용하여 사슬을 피할 수 있습니다. [`restricted_view`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.restricted_view.html)의 [`edge_subgraph`](#networkx.classes.function.edge_subgraph "networkx.classes.function.edge_subgraph") 같은 특이한 경우도 만들 수 있도록 프로그램에서 사슬을 금지하지는 않습니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> H = G.edge_subgraph([(0, 1), (3, 4)])
  >>> list(H.nodes)
  [0, 1, 3, 4]
  >>> list(H.edges)
  [(0, 1), (3, 4)]
  ```

  다중 그래프에서는 [`edges`](networkx.classes.function.edges.md#networkx.classes.function.edges "networkx.classes.function.edges")에 간선 키가 포함되어야 합니다.

  ```python
  >>> G = nx.MultiGraph(G)
  >>> H = nx.edge_subgraph(G, [(0, 1, 0), (3, 4, 0)])
  >>> list(H.edges)
  [(0, 1, 0), (3, 4, 0)]
  ```

  간선 속성을 사용해 다중 간선을 필터링할 수 있습니다.

  ```python
  >>> G.add_edge(0, 1, color="blue")
  1
  >>> G.add_edge(0, 1, color="green", weight=10)
  2
  >>> H = nx.edge_subgraph(
  ...     G,
  ...     (
  ...         (u, v, k)
  ...         for u, v, k, clr in G.edges(keys=True, data="color")
  ...         if clr == "green"
  ...     ),
  ... )
  >>> H.edges(keys=True, data=True)
  MultiEdgeDataView([(0, 1, 2, {'color': 'green', 'weight': 10})])
  ```
