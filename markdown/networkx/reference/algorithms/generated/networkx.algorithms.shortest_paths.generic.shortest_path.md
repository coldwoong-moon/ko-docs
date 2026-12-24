<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# shortest_path

**shortest_path(*G*, *source=None*, *target=None*, *weight=None*, *method='dijkstra'*)**
  그래프에서 최단 경로를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : node, optional**
      경로의 시작 노드입니다. 지정하지 않으면 가능한 시작 노드마다 최단 경로를 계산합니다.

    **target : node, optional**
      경로의 끝 노드입니다. 지정하지 않으면 가능한 모든 노드까지의 최단 경로를 계산합니다.

    **weight : None, string or function, optional (default = None)**
      None이면 모든 간선의 가중치/거리/비용이 1입니다. 문자열이면 이 간선 속성을 간선 가중치로 사용합니다. 속성이 없는 간선은 기본값 1을 사용합니다. 함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

    **method : string, optional (default = ‘dijkstra’)**
      경로를 계산하는 데 사용할 알고리즘입니다. 지원하는 옵션은 ‘dijkstra’, ‘bellman-ford’입니다. 다른 입력은 ValueError를 발생시킵니다. `weight`가 None이면 비가중 그래프 방법을 사용하며, 이 제안은 무시됩니다.

  **반환값:**
    **path: list or dictionary or iterator**
      반환되는 모든 경로는 소스와 타깃을 모두 포함합니다.

      소스와 타깃을 모두 지정하면 소스에서 타깃까지의 최단 경로에 있는 노드의 리스트 하나를 반환합니다.

      소스만 지정하면 타깃을 키로 하고, 소스에서 그 타깃까지의 최단 경로에 있는 노드의 리스트를 값으로 하는 딕셔너리를 반환합니다.

      타깃만 지정하면 소스를 키로 하고, 그 소스에서 타깃까지의 최단 경로에 있는 노드의 리스트를 값으로 하는 딕셔너리를 반환합니다.

      소스와 타깃을 모두 지정하지 않으면 (source, dictionary)를 내놓는 이터레이터를 반환합니다. 여기서 dictionary는 타깃을 키로 하고, 소스에서 타깃까지의 최단 경로에 있는 노드의 리스트를 값으로 합니다.

  **예외:**
    **NodeNotFound**
      `source`가 `G`에 없는 경우.

    **ValueError**
      `method`가 지원되는 옵션이 아닌 경우.

    **NetworkXNoPath**
      `source`와 `target`을 지정했지만 둘 사이에 경로가 없는 경우.

  더 보기

  **[`all_pairs_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path.html)**

  **[`all_pairs_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path.html)**

  **[`all_pairs_bellman_ford_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path.html)**

  **[`single_source_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path.html)**

  **[`single_source_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path.html)**

  **[`single_source_bellman_ford_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford_path.html)**

  참고 사항

  소스와 타깃 사이에 최단 경로가 둘 이상 있을 수 있습니다. 이 함수는 그중 하나만 반환합니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> print(nx.shortest_path(G, source=0, target=4))
  [0, 1, 2, 3, 4]
  >>> p = nx.shortest_path(G, source=0)  # target not specified
  >>> p[3]  # shortest path from source=0 to target=3
  [0, 1, 2, 3]
  >>> p = nx.shortest_path(G, target=4)  # source not specified
  >>> p[1]  # shortest path from source=1 to target=4
  [1, 2, 3, 4]
  >>> p = dict(nx.shortest_path(G))  # source, target not specified
  >>> p[2][4]  # shortest path from source=2 to target=4
  [2, 3, 4]
  ```
