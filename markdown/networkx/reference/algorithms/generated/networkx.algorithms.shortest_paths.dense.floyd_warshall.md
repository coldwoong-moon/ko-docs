<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# floyd_warshall

**floyd_warshall(*G*, *weight='weight'*)**
  Floyd의 알고리즘을 사용해 모든 쌍 최단 경로 길이를 찾습니다.

  **매개변수:**
    **G : NetworkX graph**

    **weight : string or function (default= ‘weight’)**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환하거나, 숨긴 간선임을 나타내려면 None을 반환해야 합니다.

  **반환값:**
    **distance : dict**
      소스와 타깃을 키로 하는, 노드 사이 최단 경로 거리의 딕셔너리입니다.

  **예외:**
    **NetworkXUnbounded**
      (방향) 그래프에 음의 (방향) 사이클이 있으면 알고리즘은 음의 (방향) 사이클이 있음을 알리는 예외를 발생시킵니다. 참고: 무향 그래프에서 가중치가 음수인 간선은 모두 음의 사이클입니다.

  더 보기

  **[`floyd_warshall_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_predecessor_and_distance.html)**

  **[`floyd_warshall_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_numpy.html)**

  **[`all_pairs_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path.html)**

  **[`all_pairs_shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.html)**

  참고 사항

  Floyd 알고리즘은 밀집 그래프에서 최단 경로를 찾거나, 음의 가중치가 있어 Dijkstra 알고리즘이 실패하는 그래프에서 최단 경로를 찾는 데 적합합니다. 음의 사이클이 있으면 이 알고리즘도 실패할 수 있습니다. 실행 시간은 \(O(n^3)\)이고 실행 공간은 \(O(n^2)\)입니다.

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.DiGraph()
  >>> G.add_weighted_edges_from(
  ...     [(0, 1, 5), (1, 2, 2), (2, 3, -3), (1, 3, 10), (3, 2, 8)]
  ... )
  >>> fw = nx.floyd_warshall(G, weight="weight")
  >>> results = {a: dict(b) for a, b in fw.items()}
  >>> pprint(results)
  {0: {0: 0, 1: 5, 2: 7, 3: 4},
   1: {0: inf, 1: 0, 2: 2, 3: -1},
   2: {0: inf, 1: inf, 2: 0, 3: -3},
   3: {0: inf, 1: inf, 2: 8, 3: 0}}
  ```
