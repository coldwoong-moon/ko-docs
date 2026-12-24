<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/clique.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 클릭

클릭을 찾고 조작하는 함수입니다.

그래프에서 가장 큰 클릭을 찾는 것은 NP-완전 문제이므로 이 알고리즘의 대부분은 실행 시간이 지수적입니다. 자세한 정보는 [클릭 문제에 대한 위키백과 문서](https://en.wikipedia.org/wiki/Clique_problem)를 참고하세요.

|  |  |
| --- | --- |
| [`enumerate_all_cliques`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.enumerate_all_cliques.html)(G) | 무향 그래프의 모든 클릭을 반환합니다. |
| [`find_cliques`](generated/networkx.algorithms.clique.find_cliques.md#networkx.algorithms.clique.find_cliques "networkx.algorithms.clique.find_cliques")(G[, nodes]) | 무향 그래프의 모든 극대 클릭을 반환합니다. |
| [`find_cliques_recursive`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.find_cliques_recursive.html)(G[, nodes]) | 그래프의 모든 극대 클릭을 반환합니다. |
| [`make_max_clique_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.make_max_clique_graph.html)(G[, create_using]) | 주어진 그래프의 극대 클릭 그래프를 반환합니다. |
| [`make_clique_bipartite`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.make_clique_bipartite.html)(G[, fpos, ...]) | `G`에 대응하는 이분 클릭 그래프를 반환합니다. |
| [`node_clique_number`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.node_clique_number.html)(G[, nodes, cliques, ...]) | 주어진 각 노드를 포함하는 가장 큰 극대 클릭의 크기를 반환합니다. |
| [`number_of_cliques`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.number_of_cliques.html)(G[, nodes, cliques]) | 각 노드가 속한 극대 클릭의 수를 반환합니다. |
| [`max_weight_clique`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.max_weight_clique.html)(G[, weight]) | G에서 최대 가중 클릭을 찾습니다. |
