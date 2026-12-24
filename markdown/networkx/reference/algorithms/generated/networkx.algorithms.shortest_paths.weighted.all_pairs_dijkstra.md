<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# all_pairs_dijkstra

**all_pairs_dijkstra(*G*, *cutoff=None*, *weight='weight'*)**
  모든 노드 사이의 가중 최단 경로와 길이를 찾습니다.

  **매개변수:**
    **G : NetworkX graph**

    **cutoff : integer or float, optional**
      탐색을 멈출 길이(간선 가중치의 합)입니다. cutoff를 지정하면 가중치 합이 cutoff 이하인 경로만 반환합니다.

    **weight : string or function**
      문자열이면 이 키의 간선 속성을 통해 간선 가중치에 접근합니다(즉, `u`와 `v`를 잇는 간선의 가중치는 `G.edge[u][v][weight]`입니다). 그러한 간선 속성이 없으면 간선의 가중치를 1로 가정합니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환하거나, 숨긴 간선임을 나타내려면 None을 반환해야 합니다.

  **산출값:**
    **(node, (distance, path)) : (node obj, (dict, dict))**
      각 소스 노드에는 두 개의 딕셔너리가 연결됩니다. 첫 번째는 타깃을 키로 하는 거리를, 두 번째는 타깃을 키로 하는 경로를 담습니다. (소스/타깃 노드 용어는 single_source_dijkstra를 참고하세요.) 원한다면 이 함수에 `dict()`를 적용하여 소스 노드를 키로 하고 이 두 딕셔너리를 값으로 하는 딕셔너리를 만들 수 있습니다.

  참고 사항

  간선 가중치 속성은 숫자여야 합니다. 거리는 지나온 간선의 가중치 합으로 계산합니다.

  내놓는 딕셔너리에는 도달 가능한 노드의 키만 있습니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> len_path = dict(nx.all_pairs_dijkstra(G))
  >>> len_path[3][0][1]
  2
  >>> for node in [0, 1, 2, 3, 4]:
  ...     print(f"3 - {node}: {len_path[3][0][node]}")
  3 - 0: 3
  3 - 1: 2
  3 - 2: 1
  3 - 3: 0
  3 - 4: 1
  >>> len_path[3][1][1]
  [3, 2, 1]
  >>> for n, (dist, path) in nx.all_pairs_dijkstra(G):
  ...     print(path[1])
  [0, 1]
  [1]
  [2, 1]
  [3, 2, 1]
  [4, 3, 2, 1]
  ```
