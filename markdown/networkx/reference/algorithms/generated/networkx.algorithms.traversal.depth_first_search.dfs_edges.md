<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_edges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dfs_edges

**dfs_edges(*G*, *source=None*, *depth_limit=None*, *, *sort_neighbors=None*)**
  깊이 우선 탐색(DFS)으로 간선을 순회합니다.

  `G`의 노드에 대해 깊이 우선 탐색을 수행하고 간선을 순서대로 생성합니다. `G`의 모든 간선을 생성하지는 않을 수 있습니다([`edge_dfs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgedfs.edge_dfs.html)를 참고하세요).

  **매개변수:**
    **G : NetworkX graph**

    **source : node, optional**
      깊이 우선 탐색의 시작 노드를 지정하고 source에서 도달 가능한 요소의 간선을 생성합니다.

    **depth_limit : int, optional (default=len(G))**
      최대 탐색 깊이를 지정합니다.

    **sort_neighbors : function (default=None)**
      노드에 대한 이터레이터를 입력으로 받아 같은 노드를 사용자 정의 순서로 담은 이터러블을 반환하는 함수입니다. 예를 들어 [`sorted`](../../../../python/builtins/functions.md#sorted "(in Python v3.15)")는 노드를 오름차순으로 정렬합니다.

  **산출값:**
    **edge: 노드의 2-튜플**
      깊이 우선 탐색으로 얻은 간선을 생성합니다.

  더 보기

  **[`dfs_preorder_nodes`](networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes")**

  **[`dfs_postorder_nodes`](networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes")**

  **[`dfs_labeled_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_labeled_edges.html)**

  **[`edge_dfs()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgedfs.edge_dfs.html)**

  **[`bfs_edges()`](networkx.algorithms.traversal.breadth_first_search.bfs_edges.md#networkx.algorithms.traversal.breadth_first_search.bfs_edges "networkx.algorithms.traversal.breadth_first_search.bfs_edges")**

  참고 사항

  source를 지정하지 않으면 임의로 source를 골라 그래프의 모든 요소를 탐색할 때까지 반복합니다.

  이 함수의 구현은 PADS [[1]](#r5c8dd6b4b609-1) 에 있는 David Eppstein의 깊이 우선 탐색 함수를 가져와 Wikipedia 문서 “Depth-limited search” [[2]](#r5c8dd6b4b609-2) 를 기반으로 깊이 제한을 허용하도록 수정한 것입니다.

  참고 문헌

  [[1](#id1)]

  <http://www.ics.uci.edu/~eppstein/PADS>

  [[2](#id2)]

  <https://en.wikipedia.org/wiki/Depth-limited_search>

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> list(nx.dfs_edges(G, source=0))
  [(0, 1), (1, 2), (2, 3), (3, 4)]
  >>> list(nx.dfs_edges(G, source=0, depth_limit=2))
  [(0, 1), (1, 2)]
  ```
