<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.bfs_edges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# bfs_edges

**bfs_edges(*G*, *source*, *reverse=False*, *depth_limit=None*, *sort_neighbors=None*)**
  소스에서 시작하는 너비 우선 탐색으로 간선을 순회합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      너비 우선 탐색의 시작 노드를 지정합니다. 이 함수는 이 노드에서 도달 가능한 요소의 간선만 반복합니다.

    **reverse : bool, optional**
      True이면 유향 그래프를 역방향으로 순회합니다.

    **depth_limit : int, optional(default=len(G))**
      최대 탐색 깊이를 지정합니다

    **sort_neighbors : function (default=None)**
      노드에 대한 이터레이터를 입력으로 받아 같은 노드를 사용자 정의 순서로 담은 이터러블을 반환하는 함수입니다. 예를 들어 [`sorted`](../../../../python/builtins/functions.md#sorted "(in Python v3.15)")는 노드를 오름차순으로 정렬합니다.

  **산출값:**
    **edge: 노드의 2-튜플**
      너비 우선 탐색으로 얻은 간선을 생성합니다.

  더 보기

  **[`bfs_tree`](networkx.algorithms.traversal.breadth_first_search.bfs_tree.md#networkx.algorithms.traversal.breadth_first_search.bfs_tree "networkx.algorithms.traversal.breadth_first_search.bfs_tree")**

  **[`dfs_edges()`](networkx.algorithms.traversal.depth_first_search.dfs_edges.md#networkx.algorithms.traversal.depth_first_search.dfs_edges "networkx.algorithms.traversal.depth_first_search.dfs_edges")**

  **[`edge_bfs()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgebfs.edge_bfs.html)**

  참고 사항

  이 함수의 이름은 [`edge_bfs()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgebfs.edge_bfs.html)와 매우 비슷합니다. 차이점은 `edge_bfs`는 이미 탐색한 노드로 되돌아가는 간선도 생성하지만, 이 제너레이터는 너비 우선 탐색(BFS)으로 얻은 트리의 간선을 생성하므로 이미 탐색한 노드로 이어지는 간선은 보고하지 않는다는 것입니다. 즉, `edge_bfs`는 모든 간선을 보고하지만 `bfs_edges`는 노드 기반 BFS가 지나간 간선만 보고합니다. 다르게 설명하면 `bfs_edges`는 BFS 중에 지나간 간선을 보고하고, `edge_bfs`는 모든 간선을 탐색한 순서대로 보고합니다.

  Based on the breadth-first search implementation in PADS [[1]](#reccb7b97bcd5-1)
  by D. Eppstein, July 2004; with modifications to allow depth limits
  as described in [[2]](#reccb7b97bcd5-2).

  참고 문헌

  [[1](#id1)]

  <http://www.ics.uci.edu/~eppstein/PADS/BFS.py>.

  [[2](#id2)]

  <https://en.wikipedia.org/wiki/Depth-limited_search>

  예제

  너비 우선 탐색의 간선을 얻으려면 다음과 같이 합니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> list(nx.bfs_edges(G, 0))
  [(0, 1), (1, 2)]
  >>> list(nx.bfs_edges(G, source=0, depth_limit=1))
  [(0, 1)]
  ```

  너비 우선 탐색 순서로 노드를 얻으려면 다음과 같이 합니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> root = 2
  >>> edges = nx.bfs_edges(G, root)
  >>> nodes = [root] + [v for u, v in edges]
  >>> nodes
  [2, 1, 0]
  ```
