<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# all_pairs_shortest_path_length

**all_pairs_shortest_path_length(*G*, *cutoff=None*)**
  `G`의 모든 노드 사이의 최단 경로 길이를 계산합니다.

  **매개변수:**
    **G : NetworkX graph**

    **cutoff : integer, optional**
      탐색을 멈출 깊이입니다. 길이가 최대 `cutoff`인 경로(즉, 노드를 `cutoff + 1`개 이하로 포함하는 경로)만 반환합니다.

  **반환값:**
    **lengths : iterator**
      타깃을 키로 하고 최단 경로 길이를 값으로 하는 딕셔너리를 담은 (source, dictionary) 이터레이터입니다.

  참고 사항

  반환되는 이터레이터에는 도달 가능한 노드 쌍만 있습니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> length = dict(nx.all_pairs_shortest_path_length(G))
  >>> for node in [0, 1, 2, 3, 4]:
  ...     print(f"1 - {node}: {length[1][node]}")
  1 - 0: 1
  1 - 1: 0
  1 - 2: 1
  1 - 3: 2
  1 - 4: 3
  >>> length[3][2]
  1
  >>> length[2][2]
  0
  ```

  `cutoff` 키워드 인수 이하의 길이를 가진 경로만 포함합니다.

  ```python
  >>> path_lengths = dict(nx.all_pairs_shortest_path_length(G, cutoff=2))
  >>> path_lengths[1]  # node 4 is too far away to appear
  {1: 0, 0: 1, 2: 1, 3: 2}
  ```
