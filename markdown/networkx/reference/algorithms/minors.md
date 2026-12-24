<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/minors.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 마이너

그래프 마이너 문제와 관련된 하위 패키지입니다.

그래프 이론에서, 간선과 정점을 삭제하고 간선을 축약하여 G에서 무향 그래프 H를 만들 수 있으면 H를 그래프 G의 마이너라고 합니다 [[1]](#r1ebe86ef0634-1).

## 참고 문헌

[[1](#id1)]

<https://en.wikipedia.org/wiki/Graph_minor>

|  |  |
| --- | --- |
| [`contracted_edge`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.contracted_edge.html)(G, edge[, self_loops, copy, ...]) | 지정한 간선을 축약한 결과 그래프를 반환합니다. |
| [`contracted_nodes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.contracted_nodes.html)(G, u, v[, self_loops, ...]) | `u`와 `v`를 축약한 결과 그래프를 반환합니다. |
| [`identified_nodes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.identified_nodes.html)(G, u, v[, self_loops, ...]) | `u`와 `v`를 축약한 결과 그래프를 반환합니다. |
| [`equivalence_classes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.equivalence_classes.html)(iterable, relation) | `relation`을 `iterable`에 적용했을 때의 동치류를 반환합니다. |
| [`quotient_graph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.minors.quotient_graph.html)(G, partition[, ...]) | 노드에 대한 지정된 동치 관계 아래에서 `G`의 몫 그래프를 반환합니다. |
