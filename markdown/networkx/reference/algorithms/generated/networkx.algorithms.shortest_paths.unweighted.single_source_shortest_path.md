<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# single_source_shortest_path

**single_source_shortest_path(*G*, *source*, *cutoff=None*)**
  소스와, 소스에서 도달할 수 있는 다른 모든 노드 사이의 최단 경로를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : node label**
      경로의 시작 노드

    **cutoff : integer, optional**
      탐색을 멈출 깊이입니다. 소스 노드에서 그 노드까지의 최단 경로가 노드를 `cutoff + 1`개 이하로 포함하는 타깃 노드만 반환 결과에 포함됩니다.

  **반환값:**
    **paths : 딕셔너리**
      타깃을 키로 하는 최단 경로의 딕셔너리입니다.

  더 보기

  **[`shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path.html)**

  참고 사항

  최단 경로는 유일하지 않을 수 있습니다. 따라서 소스와 각 타깃 노드 사이에 똑같이 ‘최단’ 길이를 갖는 경로가 여러 개 있을 수 있습니다. 이 함수는 타깃 노드마다 그중 하나만 반환합니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> nx.single_source_shortest_path(G, 0)
  {0: [0], 1: [0, 1], 2: [0, 1, 2], 3: [0, 1, 2, 3], 4: [0, 1, 2, 3, 4]}
  ```

  `cutoff` 키워드 인수 이하의 길이를 가진 경로만 포함합니다.

  ```python
  >>> nx.single_source_shortest_path(G, 0, cutoff=2)
  {0: [0], 1: [0, 1], 2: [0, 1, 2]}
  ```
