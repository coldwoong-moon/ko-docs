<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path_length.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# shortest_path_length

**shortest_path_length(*G*, *source=None*, *target=None*, *weight=None*, *method='dijkstra'*)**
  그래프에서 최단 경로 길이를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : node, optional**
      경로의 시작 노드입니다. 지정하지 않으면 모든 노드를 소스 노드로 사용하여 최단 경로 길이를 계산합니다.

    **target : node, optional**
      경로의 끝 노드입니다. 지정하지 않으면 모든 노드를 타깃 노드로 사용하여 최단 경로 길이를 계산합니다.

    **weight : None, string or function, optional (default = None)**
      None이면 모든 간선의 가중치/거리/비용이 1입니다. 문자열이면 이 간선 속성을 간선 가중치로 사용합니다. 속성이 없는 간선은 기본값 1을 사용합니다. 함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

    **method : string, optional (default = ‘dijkstra’)**
      경로 길이를 계산하는 데 사용할 알고리즘입니다. 지원하는 옵션은 ‘dijkstra’, ‘bellman-ford’입니다. 다른 입력은 ValueError를 발생시킵니다. `weight`가 None이면 비가중 그래프 방법을 사용하며, 이 제안은 무시됩니다.

  **반환값:**
    **length: number or iterator**
      소스와 타깃을 모두 지정하면 소스에서 타깃까지의 최단 경로 길이를 반환합니다.

      소스만 지정하면 타깃을 키로 하고, 소스에서 그 타깃까지의 최단 경로 길이를 값으로 하는 딕셔너리를 반환합니다.

      타깃만 지정하면 소스를 키로 하고, 그 소스에서 타깃까지의 최단 경로 길이를 값으로 하는 딕셔너리를 반환합니다.

      소스와 타깃을 모두 지정하지 않으면 (source, dictionary)를 내놓는 이터레이터를 반환합니다. 여기서 dictionary는 타깃을 키로 하고, 소스에서 그 타깃까지의 최단 경로 길이를 값으로 합니다.

  **예외:**
    **NodeNotFound**
      `source`가 `G`에 없는 경우.

    **NetworkXNoPath**
      source와 target 사이에 경로가 없는 경우.

    **ValueError**
      `method`가 지원되는 옵션이 아닌 경우.

  더 보기

  **[`all_pairs_shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.html)**

  **[`all_pairs_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path_length.html)**

  **[`all_pairs_bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path_length.html)**

  **[`single_source_shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path_length.html)**

  **[`single_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path_length.html)**

  **[`single_source_bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford_path_length.html)**

  참고 사항

  길이는 따라간 간선의 수를 재므로, 경로의 길이는 항상 경로에 포함된 노드 수보다 1 작습니다.

  유향 그래프에서는 최단 유향 경로의 길이를 반환합니다. 반대 방향의 경로 길이를 구하려면 먼저 G.reverse(copy=False)를 사용하여 간선의 방향을 뒤집으세요.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> nx.shortest_path_length(G, source=0, target=4)
  4
  >>> p = nx.shortest_path_length(G, source=0)  # target not specified
  >>> p[4]
  4
  >>> p = nx.shortest_path_length(G, target=4)  # source not specified
  >>> p[0]
  4
  >>> p = dict(nx.shortest_path_length(G))  # source,target not specified
  >>> p[0][4]
  4
  ```
