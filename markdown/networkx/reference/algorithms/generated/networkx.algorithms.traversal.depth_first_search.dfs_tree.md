<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_tree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dfs_tree

**dfs_tree(*G*, *source=None*, *depth_limit=None*, *, *sort_neighbors=None*)**
  소스에서 시작하는 깊이 우선 탐색으로 만든 유향 트리를 반환합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : node, optional**
      깊이 우선 탐색의 시작 노드를 지정합니다.

    **depth_limit : int, optional (default=len(G))**
      최대 탐색 깊이를 지정합니다.

    **sort_neighbors : function (default=None)**
      노드에 대한 이터레이터를 입력으로 받아 같은 노드를 사용자 정의 순서로 담은 이터러블을 반환하는 함수입니다. 예를 들어 [`sorted`](../../../../python/builtins/functions.md#sorted "(in Python v3.15)")는 노드를 오름차순으로 정렬합니다.

  **반환값:**
    **T : NetworkX DiGraph**
      방향이 지정된 트리입니다.

  더 보기

  **[`dfs_preorder_nodes`](networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes")**

  **[`dfs_postorder_nodes`](networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes")**

  **[`dfs_labeled_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_labeled_edges.html)**

  **[`edge_dfs()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgedfs.edge_dfs.html)**

  **[`bfs_tree()`](networkx.algorithms.traversal.breadth_first_search.bfs_tree.md#networkx.algorithms.traversal.breadth_first_search.bfs_tree "networkx.algorithms.traversal.breadth_first_search.bfs_tree")**

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> T = nx.dfs_tree(G, source=0, depth_limit=2)
  >>> list(T.edges())
  [(0, 1), (1, 2)]
  >>> T = nx.dfs_tree(G, source=0)
  >>> list(T.edges())
  [(0, 1), (1, 2), (2, 3), (3, 4)]
  ```
