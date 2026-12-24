<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.johnson.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# johnson

**johnson(*G*, *weight='weight'*)**
  Johnson의 알고리즘을 사용해 최단 경로를 계산합니다.

  Johnson 알고리즘은 음수 가중치가 있더라도 가중 그래프의 모든 노드 쌍 사이에서 최단 경로를 찾습니다.

  **매개변수:**
    **G : NetworkX graph**

    **weight : string or function**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

  **반환값:**
    **distance : 딕셔너리**
      소스와 타깃을 키로 하는 최단 경로의 딕셔너리입니다.

  더 보기

  **[`floyd_warshall_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_predecessor_and_distance.html)**

  **[`floyd_warshall_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_numpy.html)**

  **[`all_pairs_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path.html)**

  **[`all_pairs_shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.html)**

  **[`all_pairs_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path.html)**

  **[`bellman_ford_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.bellman_ford_predecessor_and_distance.html)**

  **[`all_pairs_bellman_ford_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path.html)**

  **[`all_pairs_bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path_length.html)**

  참고 사항

  Johnson 알고리즘은 음수 가중치가 있는 그래프에도 적합합니다. 이 알고리즘은 Bellman–Ford 알고리즘을 사용해 음수 가중치를 모두 제거하는 입력 그래프의 변환을 계산하고, 변환된 그래프에 데이크스트라 알고리즘을 사용할 수 있게 합니다.

  이 알고리즘의 시간 복잡도는 \(O(n^2 \log n + n m)\)이며, 여기서 \(n\)은 그래프의 노드 수이고 \(m\)은 간선 수입니다. 밀집 그래프에서는 Floyd–Warshall 알고리즘보다 빠를 수 있습니다.

  예제

  ```python
  >>> graph = nx.DiGraph()
  >>> graph.add_weighted_edges_from(
  ...     [("0", "3", 3), ("0", "1", -5), ("0", "2", 2), ("1", "2", 4), ("2", "3", 1)]
  ... )
  >>> paths = nx.johnson(graph, weight="weight")
  >>> paths["0"]["2"]
  ['0', '1', '2']
  ```
