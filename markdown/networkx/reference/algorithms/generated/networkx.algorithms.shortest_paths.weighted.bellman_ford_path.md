<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.bellman_ford_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# bellman_ford_path

**bellman_ford_path(*G*, *source*, *target*, *weight='weight'*)**
  가중 그래프 G에서 소스에서 타깃으로 가는 최단 경로를 반환합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      시작 노드입니다.

    **target : 노드**
      끝 노드입니다.

    **weight : string or function (default=”weight”)**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

  **반환값:**
    **path : list**
      최단 경로에 있는 노드의 리스트입니다.

  **예외:**
    **NodeNotFound**
      `source`가 `G`에 없는 경우.

    **NetworkXNoPath**
      source와 target 사이에 경로가 없는 경우.

  더 보기

  **[`dijkstra_path`](networkx.algorithms.shortest_paths.weighted.dijkstra_path.md#networkx.algorithms.shortest_paths.weighted.dijkstra_path "networkx.algorithms.shortest_paths.weighted.dijkstra_path"), [`bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.bellman_ford_path_length.html)**

  참고 사항

  간선 가중치 속성은 숫자여야 합니다. 거리는 지나온 간선의 가중치 합으로 계산합니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> nx.bellman_ford_path(G, 0, 4)
  [0, 1, 2, 3, 4]
  ```
