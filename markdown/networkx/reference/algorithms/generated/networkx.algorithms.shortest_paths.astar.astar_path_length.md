<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.astar.astar_path_length.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# astar_path_length

**astar_path_length(*G*, *source*, *target*, *heuristic=None*, *weight='weight'*, *, *cutoff=None*)**
  A*(“A-star”) 알고리즘을 사용해 소스와 타깃 사이의 최단 경로 길이를 반환합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      경로의 시작 노드

    **target : 노드**
      경로의 끝 노드

    **heuristic : function**
      노드에서 타깃까지의 거리 추정값을 계산하는 함수입니다. 이 함수는 노드 인수 두 개를 받아 숫자를 반환해야 합니다. 휴리스틱이 허용 가능(admissible)하지 않으면(노드에서 목표에 도달하는 비용을 과대평가할 수 있으면) 결과가 최단 경로가 아닐 수 있습니다. 이 알고리즘은 노드마다 첫 번째 휴리스틱 계산을 캐시하므로, 같은 노드의 휴리스틱 값을 업데이트하는 것은 지원하지 않습니다.

    **weight : string or function**
      문자열이면 이 키의 간선 속성을 통해 간선 가중치에 접근합니다(즉, `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그러한 간선 속성이 없으면 간선의 가중치를 1로 가정합니다. 함수이면 간선의 가중치는 그 함수가 반환하는 값입니다. 함수는 정확히 세 개의 위치 인수, 즉 간선의 두 끝점과 그 간선의 속성 딕셔너리를 받아야 합니다. 함수는 숫자를 반환하거나, 숨겨진 간선임을 나타내는 None을 반환해야 합니다.

    **cutoff : float, optional**
      이 값을 제공하면 탐색이 이 값으로 제한됩니다. 즉, 노드 n에 대한 평가 함수가 이 값을 넘으면 그 노드는 더 확장하지 않고 무시합니다. 더 엄밀하게는, h’(n)을 휴리스틱 함수, g(n)을 소스 노드에서 n에 도달하는 비용이라고 합시다. 이때 g(n) + h’(n) > cutoff이면 그 노드를 더 탐색하지 않습니다. 휴리스틱이 허용 가능하지 않으면 cutoff를 만족하는 경로도 무시될 수 있습니다.

  **예외:**
    **NetworkXNoPath**
      source와 target 사이에 경로가 없는 경우.

  더 보기

  **[`astar_path`](networkx.algorithms.shortest_paths.astar.astar_path.md#networkx.algorithms.shortest_paths.astar.astar_path "networkx.algorithms.shortest_paths.astar.astar_path")**
