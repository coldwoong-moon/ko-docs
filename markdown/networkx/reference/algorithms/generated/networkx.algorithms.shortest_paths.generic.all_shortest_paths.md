<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.all_shortest_paths.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# all_shortest_paths

**all_shortest_paths(*G*, *source*, *target*, *weight=None*, *method='dijkstra'*)**
  그래프에서 모든 최단 단순 경로를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      경로의 시작 노드입니다.

    **target : 노드**
      경로의 끝 노드입니다.

    **weight : None, string or function, optional (default = None)**
      None이면 모든 간선의 가중치/거리/비용이 1입니다. 문자열이면 이 간선 속성을 간선 가중치로 사용합니다. 속성이 없는 간선은 기본값 1을 사용합니다. 함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

    **method : string, optional (default = ‘dijkstra’)**
      경로 길이를 계산하는 데 사용할 알고리즘입니다. 지원하는 옵션은 ‘dijkstra’, ‘bellman-ford’, ‘unweighted’입니다. 다른 입력은 ValueError를 발생시킵니다. `method='unweighted'`를 명시적으로 전달하면 탐색은 모든 간선의 가중치가 같은 것으로 취급하며, `weight` 인수가 주어져도 무시합니다. `weight`가 None이면 `method` 설정과 관계없이 비가중 그래프 방법을 사용합니다.

  **반환값:**
    **paths : generator of lists**
      소스와 타깃 사이의 모든 경로를 내놓는 제너레이터입니다.

  **예외:**
    **ValueError**
      `method`가 지원하는 옵션 ‘dijkstra’, ‘bellman-ford’, ‘unweighted’ 중 하나가 아닌 경우.

    **NetworkXNoPath**
      `source`에서 `target`에 도달할 수 없는 경우.

  더 보기

  **[`shortest_path`](networkx.algorithms.shortest_paths.generic.shortest_path.md#networkx.algorithms.shortest_paths.generic.shortest_path "networkx.algorithms.shortest_paths.generic.shortest_path")**

  **[`single_source_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path.html)**

  **[`all_pairs_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path.html)**

  참고 사항

  소스와 타깃 사이에는 최단 경로가 많이 있을 수 있습니다. G에 가중치가 0인 사이클이 있으면 이 함수는 모든 최단 경로를 생성하지 않습니다. 그렇게 하면 길이에 제한이 없는 경로가 무한히 많이 생성되기 때문입니다. 대신 가장 짧은 단순 경로만 생성합니다.

  예제

  ```python
  >>> G = nx.Graph()
  >>> nx.add_path(G, [0, 1, 2])
  >>> nx.add_path(G, [0, 10, 2])
  >>> print([p for p in nx.all_shortest_paths(G, source=0, target=2)])
  [[0, 1, 2], [0, 10, 2]]
  ```
