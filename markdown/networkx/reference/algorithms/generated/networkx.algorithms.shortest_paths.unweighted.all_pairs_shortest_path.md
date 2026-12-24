<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# all_pairs_shortest_path

**all_pairs_shortest_path(*G*, *cutoff=None*)**
  모든 노드 사이의 최단 경로를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **cutoff : integer, optional**
      탐색을 멈출 깊이입니다. 최대 `cutoff + 1`개의 노드를 포함하는 경로만 반환합니다.

  **반환값:**
    **paths : iterator**
      소스와 타깃을 키로 하는 최단 경로의 딕셔너리입니다.

  더 보기

  **[`floyd_warshall`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall.html)**

  **[`all_pairs_all_shortest_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.all_pairs_all_shortest_paths.html)**

  참고 사항

  두 노드 사이에 길이가 같은 최단 경로가 여러 개 있을 수 있습니다. 이 함수는 쌍마다 그중 하나만 반환합니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> path = dict(nx.all_pairs_shortest_path(G))
  >>> print(path[0])
  {0: [0], 1: [0, 1], 2: [0, 1, 2], 3: [0, 1, 2, 3], 4: [0, 1, 2, 3, 4]}
  ```

  `cutoff` 키워드 인수 이하의 길이를 가진 경로만 포함합니다.

  ```python
  >>> path = dict(nx.all_pairs_shortest_path(G, cutoff=2))
  >>> print(path[0])
  {0: [0], 1: [0, 1], 2: [0, 1, 2]}
  ```
