<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# bidirectional_dijkstra

**bidirectional_dijkstra(*G*, *source*, *target*, *weight='weight'*)**
  양방향 탐색을 사용한 데이크스트라 최단 경로 알고리즘입니다.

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
    **length, path : number and list**
      length는 소스에서 타깃까지의 거리입니다. path는 소스에서 타깃까지의 경로에 있는 노드의 리스트입니다.

  **예외:**
    **NodeNotFound**
      `source`나 `target`이 `G`에 없는 경우.

    **NetworkXNoPath**
      source와 target 사이에 경로가 없는 경우.

  더 보기

  **[`shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path.html)**

  **[`shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path_length.html)**

  참고 사항

  간선 가중치 속성은 숫자여야 합니다. 거리는 지나온 간선의 가중치 합으로 계산합니다.

  가중치 함수가 None을 반환하게 하면 간선을 숨길 수 있습니다. 따라서 `weight = lambda u, v, d: 1 if d['color']=="red" else None`은 가장 짧은 빨간색 경로를 찾습니다.

  실제로 양방향 Dijkstra는 일반 Dijkstra보다 두 배를 훨씬 넘게 빠릅니다.

  일반 Dijkstra는 소스에서 구 모양으로 노드를 확장합니다. 이 구의 반지름은 결국 최단 경로의 길이가 됩니다. 양방향 Dijkstra는 소스와 타깃 양쪽에서 노드를 확장하여 반지름이 절반인 구 두 개를 만듭니다. 첫 번째 구의 부피는 `pi*r*r`이고 나머지 두 구의 부피는 `2*pi*r/2*r/2`이므로, 부피가 절반이 됩니다.

  간선 가중치가 음수이거나 부동소수점 수이면 이 알고리즘이 올바르게 동작한다고 보장할 수 없습니다(오버플로와 반올림 오차가 문제를 일으킬 수 있습니다).

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> length, path = nx.bidirectional_dijkstra(G, 0, 4)
  >>> print(length)
  4
  >>> print(path)
  [0, 1, 2, 3, 4]
  ```
