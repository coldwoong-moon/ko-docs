<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dfs_postorder_nodes

**dfs_postorder_nodes(*G*, *source=None*, *depth_limit=None*, *, *sort_neighbors=None*)**
  소스에서 시작하는 깊이 우선 탐색의 후위 순서로 노드를 생성합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : node, optional**
      깊이 우선 탐색의 시작 노드를 지정합니다.

    **depth_limit : int, optional (default=len(G))**
      최대 탐색 깊이를 지정합니다.

    **sort_neighbors : function (default=None)**
      노드에 대한 이터레이터를 입력으로 받아 같은 노드를 사용자 정의 순서로 담은 이터러블을 반환하는 함수입니다. 예를 들어 [`sorted`](../../../../python/builtins/functions.md#sorted "(in Python v3.15)")는 노드를 오름차순으로 정렬합니다.

  **반환값:**
    **nodes: generator**
      깊이 우선 탐색 후위 순서로 노드를 생성하는 제너레이터입니다.

  더 보기

  **[`dfs_edges`](networkx.algorithms.traversal.depth_first_search.dfs_edges.md#networkx.algorithms.traversal.depth_first_search.dfs_edges "networkx.algorithms.traversal.depth_first_search.dfs_edges")**

  **[`dfs_preorder_nodes`](networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes")**

  **[`dfs_labeled_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_labeled_edges.html)**

  **[`edge_dfs()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgedfs.edge_dfs.html)**

  **[`bfs_tree()`](networkx.algorithms.traversal.breadth_first_search.bfs_tree.md#networkx.algorithms.traversal.breadth_first_search.bfs_tree "networkx.algorithms.traversal.breadth_first_search.bfs_tree")**

  참고 사항

  source를 지정하지 않으면 임의로 source를 골라 그래프의 모든 요소를 탐색할 때까지 반복합니다.

  이 함수의 구현은 [PADS](http://www.ics.uci.edu/~eppstein/PADS)에 있는 David Eppstein의 깊이 우선 탐색 함수를 가져와 Wikipedia 문서 “[Depth-limited search](https://en.wikipedia.org/wiki/Depth-limited_search)”를 기반으로 깊이 제한을 허용하도록 수정한 것입니다.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> list(nx.dfs_postorder_nodes(G, source=0))
  [4, 3, 2, 1, 0]
  >>> list(nx.dfs_postorder_nodes(G, source=0, depth_limit=2))
  [1, 0]
  ```
