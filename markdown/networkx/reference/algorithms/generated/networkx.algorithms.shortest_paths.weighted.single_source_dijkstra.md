<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# single_source_dijkstra

**single_source_dijkstra(*G*, *source*, *target=None*, *cutoff=None*, *weight='weight'*)**
  소스 노드로부터의 가중 최단 경로와 길이를 찾습니다.

  가중 그래프에서 소스와 도달 가능한 다른 모든 노드 사이의 최단 경로 길이를 계산합니다.

  데이크스트라 알고리즘을 사용해 가중 그래프에서 소스와 도달 가능한 다른 모든 노드 사이의 최단 경로와 길이를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : node label**
      경로의 시작 노드

    **target : node label, optional**
      경로의 끝 노드

    **cutoff : integer or float, optional**
      탐색을 멈출 길이(간선 가중치의 합)입니다. cutoff를 지정하면 가중치 합이 cutoff 이하인 경로만 반환합니다.

    **weight : string or function**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환하거나, 숨긴 간선임을 나타내려면 None을 반환해야 합니다.

  **반환값:**
    **distance, path : 딕셔너리의 쌍, 또는 숫자와 리스트.**
      target이 None이면 모든 노드까지의 경로와 길이를 계산합니다. 반환값은 타깃 노드를 키로 하는 두 딕셔너리의 튜플입니다. 첫 번째 딕셔너리는 각 타깃 노드까지의 거리를 저장합니다. 두 번째 딕셔너리는 각 타깃 노드까지의 경로를 저장합니다. target이 None이 아니면 (distance, path) 튜플을 반환하며, 여기서 distance는 소스에서 타깃까지의 거리이고 path는 소스에서 타깃까지의 경로를 나타내는 리스트입니다.

  **예외:**
    **NodeNotFound**
      `source`가 `G`에 없는 경우.

  더 보기

  **[`single_source_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path.html)**

  **[`single_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path_length.html)**

  **[`single_source_bellman_ford`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford.html)**

  참고 사항

  간선 가중치 속성은 숫자여야 합니다. 거리는 지나온 간선의 가중치 합으로 계산합니다.

  가중치 함수가 None을 반환하게 하면 간선을 숨길 수 있습니다. 따라서 `weight = lambda u, v, d: 1 if d['color']=="red" else None`은 가장 짧은 빨간색 경로를 찾습니다.

  <https://code.activestate.com/recipes/119466/> 에 있는 Python 쿡북 레시피(119466)를 기반으로 합니다.

  간선 가중치가 음수이거나 부동소수점 수이면 이 알고리즘이 올바르게 동작한다고 보장할 수 없습니다(오버플로와 반올림 오차가 문제를 일으킬 수 있습니다).

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> length, path = nx.single_source_dijkstra(G, 0)
  >>> length[4]
  4
  >>> for node in [0, 1, 2, 3, 4]:
  ...     print(f"{node}: {length[node]}")
  0: 0
  1: 1
  2: 2
  3: 3
  4: 4
  >>> path[4]
  [0, 1, 2, 3, 4]
  >>> length, path = nx.single_source_dijkstra(G, 0, 1)
  >>> length
  1
  >>> path
  [0, 1]
  ```
