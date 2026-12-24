<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/chordal.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 코달 그래프

코달 그래프를 위한 알고리즘입니다.

길이가 4 이상인 모든 사이클에 현(사이클에서 인접하지 않은 두 노드를 잇는 간선)이 있으면 그 그래프는 코달(chordal) 그래프입니다. <https://en.wikipedia.org/wiki/Chordal_graph>

|  |  |
| --- | --- |
| [`is_chordal`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chordal.is_chordal.html)(G) | G가 코달 그래프인지 확인합니다. |
| [`chordal_graph_cliques`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chordal.chordal_graph_cliques.html)(G) | 코달 그래프의 모든 극대 클릭을 반환합니다. |
| [`chordal_graph_treewidth`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chordal.chordal_graph_treewidth.html)(G) | 코달 그래프 `G`의 트리 너비를 반환합니다. |
| [`complete_to_chordal_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chordal.complete_to_chordal_graph.html)(G) | G를 코달 그래프로 완성한 사본을 반환합니다. |
| [`find_induced_nodes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.chordal.find_induced_nodes.html)(G, s, t[, treewidth_bound]) | s에서 t까지의 경로에서 유도 노드의 집합을 반환합니다. |
