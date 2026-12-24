<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/similarity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 유사도 측도

그래프 편집 거리를 사용해 유사도를 측정하는 함수입니다.

그래프 편집 거리는 두 그래프를 동형으로 만드는 데 필요한 간선/노드 변경의 수입니다.

기본 알고리즘/구현은 일부 그래프에서 최적이 아닙니다. 정확한 그래프 편집 거리(Graph Edit Distance, GED)를 찾는 문제는 NP-난해이므로 느린 경우가 많습니다. 단순한 인터페이스 [`graph_edit_distance`](generated/networkx.algorithms.similarity.graph_edit_distance.md#networkx.algorithms.similarity.graph_edit_distance "networkx.algorithms.similarity.graph_edit_distance")가 그래프에 대해 너무 오래 걸리면 [`optimize_graph_edit_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimize_graph_edit_distance.html)나 [`optimize_edit_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimize_edit_paths.html)를 사용해 보세요.

동시에, 사용할 수 있는 선택지를 개선하기 위해 역량 있는 분들이 다른 GED 알고리즘을 연구해 보기를 권합니다.

|  |  |
| --- | --- |
| [`graph_edit_distance`](generated/networkx.algorithms.similarity.graph_edit_distance.md#networkx.algorithms.similarity.graph_edit_distance "networkx.algorithms.similarity.graph_edit_distance")(G1, G2[, node_match, ...]) | 그래프 G1과 G2 사이의 GED(그래프 편집 거리)를 반환합니다. |
| [`optimal_edit_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimal_edit_paths.html)(G1, G2[, node_match, ...]) | G1을 G2로 변환하는 모든 최소 비용 편집 경로를 반환합니다. |
| [`optimize_graph_edit_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimize_graph_edit_distance.html)(G1, G2[, ...]) | 그래프 G1과 G2 사이의 GED(그래프 편집 거리)의 연속적인 근삿값을 반환합니다. |
| [`optimize_edit_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.optimize_edit_paths.html)(G1, G2[, node_match, ...]) | GED(그래프 편집 거리) 계산: 고급 인터페이스. |
| [`simrank_similarity`](generated/networkx.algorithms.similarity.simrank_similarity.md#networkx.algorithms.similarity.simrank_similarity "networkx.algorithms.similarity.simrank_similarity")(G[, source, target, ...]) | 그래프 `G`에 있는 노드의 SimRank 유사도를 반환합니다. |
| [`panther_similarity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.panther_similarity.html)(G, source[, k, ...]) | 그래프 `G`에 있는 노드의, 노드 `v`에 대한 Panther 유사도를 반환합니다. |
| [`panther_vector_similarity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.panther_vector_similarity.html)(G, source, *[, D, ...]) | `G`에 있는 노드의 Panther 벡터 유사도(Panther++)를 반환합니다. |
| [`generate_random_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.similarity.generate_random_paths.html)(G, sample_size[, ...]) | 길이가 `path_length`인 경로를 `sample_size`개 무작위로 생성합니다. |
