<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 중심성

## 차수

|  |  |
| --- | --- |
| [`degree_centrality`](generated/networkx.algorithms.centrality.degree_centrality.md#networkx.algorithms.centrality.degree_centrality "networkx.algorithms.centrality.degree_centrality")(G) | 노드의 차수 중심성을 계산합니다. |
| [`in_degree_centrality`](generated/networkx.algorithms.centrality.in_degree_centrality.md#networkx.algorithms.centrality.in_degree_centrality "networkx.algorithms.centrality.in_degree_centrality")(G) | 노드의 진입 차수 중심성을 계산합니다. |
| [`out_degree_centrality`](generated/networkx.algorithms.centrality.out_degree_centrality.md#networkx.algorithms.centrality.out_degree_centrality "networkx.algorithms.centrality.out_degree_centrality")(G) | 노드의 진출 차수 중심성을 계산합니다. |

## 고유벡터

|  |  |
| --- | --- |
| [`eigenvector_centrality`](generated/networkx.algorithms.centrality.eigenvector_centrality.md#networkx.algorithms.centrality.eigenvector_centrality "networkx.algorithms.centrality.eigenvector_centrality")(G[, max_iter, tol, ...]) | 그래프 G의 고유벡터 중심성을 계산합니다. |
| [`eigenvector_centrality_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.eigenvector_centrality_numpy.html)(G[, weight, ...]) | 그래프 `G`의 고유벡터 중심성을 계산합니다. |
| [`katz_centrality`](generated/networkx.algorithms.centrality.katz_centrality.md#networkx.algorithms.centrality.katz_centrality "networkx.algorithms.centrality.katz_centrality")(G[, alpha, beta, max_iter, ...]) | 그래프 G에 있는 노드의 Katz 중심성을 계산합니다. |
| [`katz_centrality_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.katz_centrality_numpy.html)(G[, alpha, beta, ...]) | 그래프 G의 Katz 중심성을 계산합니다. |

## 근접성

|  |  |
| --- | --- |
| [`closeness_centrality`](generated/networkx.algorithms.centrality.closeness_centrality.md#networkx.algorithms.centrality.closeness_centrality "networkx.algorithms.centrality.closeness_centrality")(G[, u, distance, ...]) | 노드의 근접 중심성을 계산합니다. |
| [`incremental_closeness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.incremental_closeness_centrality.html)(G, edge[, ...]) | 노드의 근접 중심성을 점진적으로 계산합니다. |

## 전류 흐름 근접성

|  |  |
| --- | --- |
| [`current_flow_closeness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.current_flow_closeness_centrality.html)(G[, ...]) | 노드의 전류 흐름 근접 중심성을 계산합니다. |
| [`information_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.information_centrality.html)(G[, weight, dtype, ...]) | 노드의 전류 흐름 근접 중심성을 계산합니다. |

## (최단 경로) 매개성

|  |  |
| --- | --- |
| [`betweenness_centrality`](generated/networkx.algorithms.centrality.betweenness_centrality.md#networkx.algorithms.centrality.betweenness_centrality "networkx.algorithms.centrality.betweenness_centrality")(G[, k, normalized, ...]) | 노드의 최단 경로 매개 중심성을 계산합니다. |
| [`betweenness_centrality_subset`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.betweenness_centrality_subset.html)(G, sources, ...) | 노드 부분 집합의 매개 중심성을 계산합니다. |
| [`edge_betweenness_centrality`](generated/networkx.algorithms.centrality.edge_betweenness_centrality.md#networkx.algorithms.centrality.edge_betweenness_centrality "networkx.algorithms.centrality.edge_betweenness_centrality")(G[, k, ...]) | 간선의 매개 중심성을 계산합니다. |
| [`edge_betweenness_centrality_subset`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_betweenness_centrality_subset.html)(G, ...[, ...]) | 노드 부분 집합에 대한 간선의 매개 중심성을 계산합니다. |

## 전류 흐름 매개성

|  |  |
| --- | --- |
| [`current_flow_betweenness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.current_flow_betweenness_centrality.html)(G[, ...]) | 노드의 전류 흐름 매개 중심성을 계산합니다. |
| [`edge_current_flow_betweenness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_current_flow_betweenness_centrality.html)(G) | 간선의 전류 흐름 매개 중심성을 계산합니다. |
| [`approximate_current_flow_betweenness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.approximate_current_flow_betweenness_centrality.html)(G) | 노드의 근사 전류 흐름 매개 중심성을 계산합니다. |
| [`current_flow_betweenness_centrality_subset`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.current_flow_betweenness_centrality_subset.html)(G, ...) | 노드 부분 집합의 전류 흐름 매개 중심성을 계산합니다. |
| [`edge_current_flow_betweenness_centrality_subset`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_current_flow_betweenness_centrality_subset.html)(G, ...) | 노드의 부분 집합을 사용해 간선의 전류 흐름 매개 중심성을 계산합니다. |

## 소통성 매개성

|  |  |
| --- | --- |
| [`communicability_betweenness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.communicability_betweenness_centrality.html)(G) | G의 모든 노드 쌍에 대한 부분 그래프 소통성을 반환합니다. |

## 그룹 중심성

|  |  |
| --- | --- |
| [`group_betweenness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.group_betweenness_centrality.html)(G, C[, ...]) | 노드 그룹의 그룹 매개 중심성을 계산합니다. |
| [`group_closeness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.group_closeness_centrality.html)(G, S[, weight]) | 노드 그룹의 그룹 근접 중심성을 계산합니다. |
| [`group_degree_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.group_degree_centrality.html)(G, S) | 노드 그룹의 그룹 차수 중심성을 계산합니다. |
| [`group_in_degree_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.group_in_degree_centrality.html)(G, S) | 노드 그룹의 그룹 진입 차수 중심성을 계산합니다. |
| [`group_out_degree_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.group_out_degree_centrality.html)(G, S) | 노드 그룹의 그룹 진출 차수 중심성을 계산합니다. |
| [`prominent_group`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.prominent_group.html)(G, k[, weight, C, ...]) | 그래프 \(G\)에서 크기가 \(k\)인 두드러진 그룹을 찾습니다. |

## 부하

|  |  |
| --- | --- |
| [`load_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.load_centrality.html)(G[, v, cutoff, normalized, ...]) | 노드의 부하 중심성을 계산합니다. |
| [`edge_load_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_load_centrality.html)(G[, cutoff]) | 간선 부하를 계산합니다. |

## 부분 그래프

|  |  |
| --- | --- |
| [`subgraph_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.subgraph_centrality.html)(G, *[, normalized]) | G의 각 노드에 대한 부분 그래프 중심성을 반환합니다. |
| [`subgraph_centrality_exp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.subgraph_centrality_exp.html)(G, *[, normalized]) | G의 각 노드의 부분 그래프 중심성을 반환합니다. |
| [`estrada_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.estrada_index.html)(G) | 그래프 G의 Estrada 지수를 반환합니다. |

## 조화 중심성

|  |  |
| --- | --- |
| [`harmonic_centrality`](generated/networkx.algorithms.centrality.harmonic_centrality.md#networkx.algorithms.centrality.harmonic_centrality "networkx.algorithms.centrality.harmonic_centrality")(G[, nbunch, distance, ...]) | 노드의 조화 중심성을 계산합니다. |

## 분산도

|  |  |
| --- | --- |
| [`dispersion`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.dispersion.html)(G[, u, v, normalized, alpha, b, c]) | `G`에서 `u`와 `v` 사이의 분산도(dispersion)를 계산합니다. |

## 도달

|  |  |
| --- | --- |
| [`local_reaching_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.local_reaching_centrality.html)(G, v[, paths, ...]) | 유향 그래프에 있는 노드의 지역 도달 중심성을 반환합니다. |
| [`global_reaching_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.global_reaching_centrality.html)(G[, weight, ...]) | 유향 그래프의 전역 도달 중심성을 반환합니다. |

## 침투

|  |  |
| --- | --- |
| [`percolation_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.percolation_centrality.html)(G[, attribute, ...]) | 노드의 침투 중심성을 계산합니다. |

## 2차 중심성

|  |  |
| --- | --- |
| [`second_order_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.second_order_centrality.html)(G[, weight]) | G에 있는 노드의 2차 중심성을 계산합니다. |

## 영양 단계

|  |  |
| --- | --- |
| [`trophic_levels`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.trophic_levels.html)(G[, weight]) | 노드의 영양 단계(trophic level)를 계산합니다. |
| [`trophic_differences`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.trophic_differences.html)(G[, weight]) | 유향 그래프에 있는 간선의 영양 차이를 계산합니다. |
| [`trophic_incoherence_parameter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.trophic_incoherence_parameter.html)(G[, weight, ...]) | 그래프의 영양 비일관성 매개변수를 계산합니다. |

## VoteRank

|  |  |
| --- | --- |
| [`voterank`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.voterank.html)(G[, number_of_nodes]) | VoteRank 알고리즘을 사용해 그래프에서 영향력 있는 노드의 리스트를 선택합니다. |

## 라플라시안

|  |  |
| --- | --- |
| [`laplacian_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.laplacian_centrality.html)(G[, normalized, ...]) | 그래프 `G`에 있는 노드의 라플라시안 중심성을 계산합니다. |
