<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/boundary.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 경계

노드 집합의 경계를 찾는 루틴입니다.

간선 경계는 각 간선의 끝점 중 정확히 하나가 주어진 노드 집합에 속하는 간선의 집합입니다(유향 그래프에서는 소스 노드가 집합에 속하는 간선의 집합입니다).

노드 집합 *S*의 노드 경계는 *S*에 속한 노드의 (나가는) 이웃 가운데 *S* 밖에 있는 것의 집합입니다.

|  |  |
| --- | --- |
| [`edge_boundary`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.boundary.edge_boundary.html)(G, nbunch1[, nbunch2, data, ...]) | `nbunch1`의 간선 경계를 반환합니다. |
| [`node_boundary`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.boundary.node_boundary.html)(G, nbunch1[, nbunch2]) | `nbunch1`의 노드 경계를 반환합니다. |
