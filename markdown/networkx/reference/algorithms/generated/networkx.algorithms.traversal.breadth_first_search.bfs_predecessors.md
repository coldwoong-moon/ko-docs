<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.bfs_predecessors.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# bfs_predecessors

**bfs_predecessors(*G*, *source*, *depth_limit=None*, *sort_neighbors=None*)**
  소스에서 시작하는 너비 우선 탐색의 선행 노드에 대한 이터레이터를 반환합니다.

  버전 3.7부터 폐지됨: bfs_predecessors는 사용 중단되었으며 NetworkX 3.9에서 제거될 예정입니다. 대신 `(t, s) for (s, t) in nx.bfs_edges(G, source, depth_limit, sort_neighbors)`를 사용하세요.

  생성되는 각 `(node, predecessor)` 튜플은 노드와, 너비 우선 탐색에서 그 노드를 발견한 출발 노드를 나타냅니다.

  여기서 “선행 노드(predecessor)”라는 용어는 유향 그래프 용어인 “선행 노드(predecessor)”가 아닙니다. BFS를 역방향으로 수행하는 것이 아니라, BFS에서 각 노드의 바로 앞 노드를 보고할 뿐입니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      너비 우선 탐색의 시작 노드를 지정합니다.

    **depth_limit : int, optional(default=len(G))**
      최대 탐색 깊이를 지정합니다

    **sort_neighbors : function (default=None)**
      노드에 대한 이터레이터를 입력으로 받아 같은 노드를 사용자 정의 순서로 담은 이터러블을 반환하는 함수입니다. 예를 들어 [`sorted`](../../../../python/builtins/functions.md#sorted "(in Python v3.15)")는 노드를 오름차순으로 정렬합니다.

  **반환값:**
    **pred: 이터레이터**
      (node, predecessor) 이터레이터입니다. 여기서 [`predecessor`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.predecessor.html)는 `source`에서 시작하는 너비 우선 탐색에서 `node`의 선행 노드입니다.

  더 보기

  **[`bfs_tree`](networkx.algorithms.traversal.breadth_first_search.bfs_tree.md#networkx.algorithms.traversal.breadth_first_search.bfs_tree "networkx.algorithms.traversal.breadth_first_search.bfs_tree")**

  **[`bfs_edges`](networkx.algorithms.traversal.breadth_first_search.bfs_edges.md#networkx.algorithms.traversal.breadth_first_search.bfs_edges "networkx.algorithms.traversal.breadth_first_search.bfs_edges")**

  **[`edge_bfs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgebfs.edge_bfs.html)**

  참고 사항

  Based on <http://www.ics.uci.edu/~eppstein/PADS/BFS.py>
  by D. Eppstein, July 2004. The modifications
  to allow depth limits based on the Wikipedia article
  “[Depth-limited-search](https://en.wikipedia.org/wiki/Depth-limited_search)”.

  예제

  ```python
  >>> G = nx.path_graph(3)
  >>> dict(nx.bfs_predecessors(G, 0))
  {1: 0, 2: 1}
  >>> H = nx.Graph()
  >>> H.add_edges_from([(0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (2, 6)])
  >>> dict(nx.bfs_predecessors(H, 0))
  {1: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 2}
  >>> M = nx.Graph()
  >>> nx.add_path(M, [0, 1, 2, 3, 4, 5, 6])
  >>> nx.add_path(M, [2, 7, 8, 9, 10])
  >>> sorted(nx.bfs_predecessors(M, source=1, depth_limit=3))
  [(0, 1), (2, 1), (3, 2), (4, 3), (7, 2), (8, 7)]
  >>> N = nx.DiGraph()
  >>> nx.add_path(N, [0, 1, 2, 3, 4, 7])
  >>> nx.add_path(N, [3, 5, 6, 7])
  >>> sorted(nx.bfs_predecessors(N, source=2))
  [(3, 2), (4, 3), (5, 3), (6, 5), (7, 4)]
  ```
