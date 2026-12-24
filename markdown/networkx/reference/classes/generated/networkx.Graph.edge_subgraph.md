<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.edge_subgraph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.edge_subgraph

**Graph.edge_subgraph(*edges*)**
  지정한 간선에서 유도된 부분 그래프를 반환합니다.

  유도 부분 그래프에는 [`edges`](networkx.Graph.edges.md#networkx.Graph.edges "networkx.Graph.edges")의 각 간선과 그 간선 중 하나 이상에 접한 각 노드가 포함됩니다.

  **매개변수:**
    **edges : iterable**
      이 그래프에 있는 간선의 이터러블입니다.

  **반환값:**
    **G : Graph**
      간선 속성이 같은, 이 그래프의 간선 유도 부분 그래프입니다.

  참고 사항

  반환된 부분 그래프 뷰의 그래프, 간선, 노드 속성은 원본 그래프의 해당 속성에 대한 참조입니다. 뷰는 읽기 전용입니다.

  간선 또는 노드 속성의 자체 사본을 가진 완전한 그래프 버전의 부분 그래프를 만들려면 다음을 사용하세요:

  ```python
  G.edge_subgraph(edges).copy()
  ```

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> H = G.edge_subgraph([(0, 1), (3, 4)])
  >>> list(H.nodes)
  [0, 1, 3, 4]
  >>> list(H.edges)
  [(0, 1), (3, 4)]
  ```
