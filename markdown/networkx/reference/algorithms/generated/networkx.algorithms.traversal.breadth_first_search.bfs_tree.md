<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.bfs_tree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# bfs_tree

**bfs_tree(*G*, *source*, *reverse=False*, *depth_limit=None*, *sort_neighbors=None*)**
  소스에서 시작하는 너비 우선 탐색으로 만든 유향 트리를 반환합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      너비 우선 탐색의 시작 노드를 지정합니다.

    **reverse : bool, optional**
      True이면 유향 그래프를 역방향으로 순회합니다.

    **depth_limit : int, optional(default=len(G))**
      최대 탐색 깊이를 지정합니다

    **sort_neighbors : function (default=None)**
      노드에 대한 이터레이터를 입력으로 받아 같은 노드를 사용자 정의 순서로 담은 이터러블을 반환하는 함수입니다. 예를 들어 [`sorted`](../../../../python/builtins/functions.md#sorted "(in Python v3.15)")는 노드를 오름차순으로 정렬합니다.

  **반환값:**
    **T: NetworkX DiGraph**
      방향이 지정된 트리입니다.

  더 보기

  **[`dfs_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_tree.html)**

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
  >>> list(nx.bfs_tree(G, 1).edges())
  [(1, 0), (1, 2)]
  >>> H = nx.Graph()
  >>> nx.add_path(H, [0, 1, 2, 3, 4, 5, 6])
  >>> nx.add_path(H, [2, 7, 8, 9, 10])
  >>> sorted(list(nx.bfs_tree(H, source=3, depth_limit=3).edges()))
  [(1, 0), (2, 1), (2, 7), (3, 2), (3, 4), (4, 5), (5, 6), (7, 8)]
  ```
