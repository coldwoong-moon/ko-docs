<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.dijkstra_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dijkstra_path

**dijkstra_path(*G*, *source*, *target*, *weight='weight'*)**
  G에서 소스에서 타깃으로 가는 가중 최단 경로를 반환합니다.

  데이크스트라 방법을 사용해 그래프의 두 노드 사이의 가중 최단 경로를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      시작 노드입니다.

    **target : 노드**
      끝 노드입니다.

    **weight : string or function**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환하거나, 숨긴 간선임을 나타내려면 None을 반환해야 합니다.

  **반환값:**
    **path : list**
      최단 경로에 있는 노드의 리스트입니다.

  **예외:**
    **NodeNotFound**
      `source`가 `G`에 없는 경우.

    **NetworkXNoPath**
      source와 target 사이에 경로가 없는 경우.

  더 보기

  **[`bidirectional_dijkstra`](networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra.md#networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra "networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra")**

  **[`bellman_ford_path`](networkx.algorithms.shortest_paths.weighted.bellman_ford_path.md#networkx.algorithms.shortest_paths.weighted.bellman_ford_path "networkx.algorithms.shortest_paths.weighted.bellman_ford_path")**

  **[`single_source_dijkstra`](networkx.algorithms.shortest_paths.weighted.single_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.single_source_dijkstra "networkx.algorithms.shortest_paths.weighted.single_source_dijkstra")**

  참고 사항

  간선 가중치 속성은 숫자여야 합니다. 거리는 지나온 간선의 가중치 합으로 계산합니다.

  가중치 함수가 None을 반환하게 하면 간선을 숨길 수 있습니다. 따라서 `weight = lambda u, v, d: 1 if d['color']=="red" else None`은 가장 짧은 빨간색 경로를 찾습니다.

  가중치 함수를 사용해 노드 가중치를 포함할 수 있습니다.

  ```python
  >>> def func(u, v, d):
  ...     node_u_wt = G.nodes[u].get("node_weight", 1)
  ...     node_v_wt = G.nodes[v].get("node_weight", 1)
  ...     edge_wt = d.get("weight", 1)
  ...     return node_u_wt / 2 + node_v_wt / 2 + edge_wt
  ```

  이 예제에서는 간선의 시작 노드와 끝 노드 가중치의 평균을 구해 간선의 가중치에 더합니다.

  [`single_source_dijkstra()`](networkx.algorithms.shortest_paths.weighted.single_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.single_source_dijkstra "networkx.algorithms.shortest_paths.weighted.single_source_dijkstra") 함수는 경로와 경로 길이를 모두 계산하므로, 둘 다 필요하면 이 함수를 사용하세요.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> print(nx.dijkstra_path(G, 0, 4))
  [0, 1, 2, 3, 4]
  ```

  다중 그래프에서 최단 경로의 간선 찾기

  ```python
  >>> G = nx.MultiDiGraph()
  >>> G.add_weighted_edges_from([(1, 2, 0.75), (1, 2, 0.5), (2, 3, 0.5), (1, 3, 1.5)])
  >>> nodes = nx.dijkstra_path(G, 1, 3)
  >>> edges = nx.utils.pairwise(nodes)
  >>> list(
  ...     (u, v, min(G[u][v], key=lambda k: G[u][v][k].get("weight", 1)))
  ...     for u, v in edges
  ... )
  [(1, 2, 1), (2, 3, 0)]
  ```
