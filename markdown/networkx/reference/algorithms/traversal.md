<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/traversal.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 순회

## 깊이 우선 탐색

그래프의 노드를 깊이 우선 탐색하는 기본 알고리즘입니다.

|  |  |
| --- | --- |
| [`dfs_edges`](generated/networkx.algorithms.traversal.depth_first_search.dfs_edges.md#networkx.algorithms.traversal.depth_first_search.dfs_edges "networkx.algorithms.traversal.depth_first_search.dfs_edges")(G[, source, depth_limit, ...]) | 깊이 우선 탐색(DFS)으로 간선을 순회합니다. |
| [`dfs_tree`](generated/networkx.algorithms.traversal.depth_first_search.dfs_tree.md#networkx.algorithms.traversal.depth_first_search.dfs_tree "networkx.algorithms.traversal.depth_first_search.dfs_tree")(G[, source, depth_limit, ...]) | 소스에서 시작하는 깊이 우선 탐색으로 만든 유향 트리를 반환합니다. |
| [`dfs_predecessors`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_predecessors.html)(G[, source, depth_limit, ...]) | 소스에서 시작하는 깊이 우선 탐색의 선행 노드 딕셔너리를 반환합니다. |
| [`dfs_successors`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_successors.html)(G[, source, depth_limit, ...]) | 소스에서 시작하는 깊이 우선 탐색의 후속 노드 딕셔너리를 반환합니다. |
| [`dfs_preorder_nodes`](generated/networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_preorder_nodes")(G[, source, depth_limit, ...]) | 소스에서 시작하는 깊이 우선 탐색의 전위 순서로 노드를 생성합니다. |
| [`dfs_postorder_nodes`](generated/networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes.md#networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes "networkx.algorithms.traversal.depth_first_search.dfs_postorder_nodes")(G[, source, ...]) | 소스에서 시작하는 깊이 우선 탐색의 후위 순서로 노드를 생성합니다. |
| [`dfs_labeled_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.depth_first_search.dfs_labeled_edges.html)(G[, source, depth_limit, ...]) | 유형으로 레이블을 붙인 깊이 우선 탐색(DFS)으로 간선을 순회합니다. |

## 너비 우선 탐색

그래프의 노드를 너비 우선 탐색하는 기본 알고리즘입니다.

|  |  |
| --- | --- |
| [`bfs_edges`](generated/networkx.algorithms.traversal.breadth_first_search.bfs_edges.md#networkx.algorithms.traversal.breadth_first_search.bfs_edges "networkx.algorithms.traversal.breadth_first_search.bfs_edges")(G, source[, reverse, depth_limit, ...]) | 소스에서 시작하는 너비 우선 탐색으로 간선을 순회합니다. |
| [`bfs_layers`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.bfs_layers.html)(G, sources) | 너비 우선 탐색 순회의 모든 층에 대한 이터레이터를 반환합니다. |
| [`bfs_tree`](generated/networkx.algorithms.traversal.breadth_first_search.bfs_tree.md#networkx.algorithms.traversal.breadth_first_search.bfs_tree "networkx.algorithms.traversal.breadth_first_search.bfs_tree")(G, source[, reverse, depth_limit, ...]) | 소스에서 시작하는 너비 우선 탐색으로 만든 유향 트리를 반환합니다. |
| [`bfs_predecessors`](generated/networkx.algorithms.traversal.breadth_first_search.bfs_predecessors.md#networkx.algorithms.traversal.breadth_first_search.bfs_predecessors "networkx.algorithms.traversal.breadth_first_search.bfs_predecessors")(G, source[, depth_limit, ...]) | 소스에서 시작하는 너비 우선 탐색의 선행 노드에 대한 이터레이터를 반환합니다. |
| [`bfs_successors`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.bfs_successors.html)(G, source[, depth_limit, ...]) | 소스에서 시작하는 너비 우선 탐색의 후속 노드에 대한 이터레이터를 반환합니다. |
| [`descendants_at_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.descendants_at_distance.html)(G, source, distance) | `G`에서 `source`로부터 고정된 `distance`에 있는 모든 노드를 반환합니다. |
| [`bfs_labeled_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.bfs_labeled_edges.html)(G, sources) | 유형으로 레이블을 붙인 너비 우선 탐색(BFS)으로 간선을 순회합니다. |
| [`generic_bfs_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.breadth_first_search.generic_bfs_edges.html)(G, source[, neighbors, ...]) | 너비 우선 탐색으로 간선을 순회합니다. |

## 빔 탐색

그래프의 노드를 너비 우선 탐색하는 기본 알고리즘입니다.

|  |  |
| --- | --- |
| [`bfs_beam_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.beamsearch.bfs_beam_edges.html)(G, source, value[, width]) | 빔 탐색으로 간선을 순회합니다. |

## 간선에 대한 깊이 우선 탐색

그래프의 간선을 깊이 우선 순회하는 알고리즘입니다.

|  |  |
| --- | --- |
| [`edge_dfs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgedfs.edge_dfs.html)(G[, source, orientation]) | `G`에서 `source`에서 시작하는, 간선의 유향 깊이 우선 탐색입니다. |

## 간선에 대한 너비 우선 탐색

그래프의 간선을 너비 우선 순회하는 알고리즘입니다.

|  |  |
| --- | --- |
| [`edge_bfs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.traversal.edgebfs.edge_bfs.html)(G[, source, orientation]) | `G`에서 `source`에서 시작하는, 간선의 유향 너비 우선 탐색입니다. |
