<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/graph_hashing.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그래프 해싱

그래프를 문자열로 해싱하는 함수입니다. 동형인 그래프에는 같은 해시가 할당되어야 합니다. 현재는 Weisfeiler-Lehman 해싱만 구현되어 있습니다.

|  |  |
| --- | --- |
| [`weisfeiler_lehman_graph_hash`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graph_hashing.weisfeiler_lehman_graph_hash.html)(G[, edge_attr, ...]) | Weisfeiler Lehman(WL) 그래프 해시를 반환합니다. |
| [`weisfeiler_lehman_subgraph_hashes`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.graph_hashing.weisfeiler_lehman_subgraph_hashes.html)(G[, ...]) | 노드별 부분 그래프 해시의 딕셔너리를 반환합니다. |
