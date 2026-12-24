<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path_length.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# single_source_shortest_path_length

**single_source_shortest_path_length(*G*, *source*, *cutoff=None*)**
  `source`에서 `G`의 도달 가능한 모든 노드까지의 최단 경로 길이를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      경로의 시작 노드

    **cutoff : integer, optional**
      탐색을 멈출 깊이입니다. 소스 노드에서 그 노드까지의 최단 경로가 노드를 `cutoff + 1`개 이하로 포함하는 타깃 노드만 반환 결과에 포함됩니다.

  **반환값:**
    **lengths : dict**
      노드를 키로 하고 소스 노드에서 그 노드까지의 최단 경로 길이를 값으로 하는 딕셔너리입니다.

  더 보기

  **[`shortest_path_length`](networkx.algorithms.shortest_paths.generic.shortest_path_length.md#networkx.algorithms.shortest_paths.generic.shortest_path_length "networkx.algorithms.shortest_paths.generic.shortest_path_length")**
    소스, 타깃, 가중치를 지정할 수 있는 최단 경로 길이입니다.

  **[`single_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path_length.html)**
    Dijkstra 알고리즘으로 구한, 소스에서 출발하는 가중 최단 경로 길이입니다.

  **[`single_source_bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford_path_length.html)**
    Bellman-Ford 알고리즘으로 구한, 소스에서 출발하는 가중 최단 경로 길이입니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> length = nx.single_source_shortest_path_length(G, 0)
  >>> length[4]
  4
  >>> for node in sorted(length):
  ...     print(f"{node}: {length[node]}")
  0: 0
  1: 1
  2: 2
  3: 3
  4: 4
  ```

  `cutoff` 키워드 인수 이하의 길이를 가진 경로만 포함합니다.

  ```python
  >>> length = nx.single_source_shortest_path_length(G, 0, cutoff=2)
  >>> for node in sorted(length):
  ...     print(f"{node}: {length[node]}")
  0: 0
  1: 1
  2: 2
  ```
