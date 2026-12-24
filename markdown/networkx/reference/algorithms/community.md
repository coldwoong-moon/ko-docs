<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/community.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 커뮤니티

커뮤니티 구조를 계산하고 측정하는 함수입니다.

`community` 하위 패키지는 `networkx.community`를 사용한 다음 함수를 `community`의 어트리뷰트로 접근해 사용할 수 있습니다. 예:

```python
>>> import networkx as nx
>>> G = nx.barbell_graph(5, 1)
>>> communities_generator = nx.community.girvan_newman(G)
>>> top_level_communities = next(communities_generator)
>>> next_level_communities = next(communities_generator)
>>> sorted(map(sorted, next_level_communities))
[[0, 1, 2, 3, 4], [5], [6, 7, 8, 9, 10]]
```

## 이분할

네트워크를 두 커뮤니티로 나누는(이분할을 찾는) 함수입니다.

|  |  |
| --- | --- |
| [`kernighan_lin_bisection`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.bipartitions.kernighan_lin_bisection.html)(G[, partition, ...]) | Kernighan–Lin 알고리즘을 사용해 그래프를 두 블록으로 분할합니다. |
| [`spectral_modularity_bipartition`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.bipartitions.spectral_modularity_bipartition.html)(G) | 그래프의 모듈성 행렬의 스펙트럼에 기반한 노드의 이분할을 반환합니다. |
| [`greedy_node_swap_bipartition`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.bipartitions.greedy_node_swap_bipartition.html)(G, *[, ...]) | 탐욕적 모듈성 최대화에 기반해 노드를 두 커뮤니티로 나눕니다. |

## 분할식 커뮤니티

|  |  |
| --- | --- |
| [`edge_betweenness_partition`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.divisive.edge_betweenness_partition.html)(G, number_of_sets, *) | 간선 매개성이 가장 높은 간선을 반복해서 제거하여 만든 분할입니다. |
| [`edge_current_flow_betweenness_partition`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.divisive.edge_current_flow_betweenness_partition.html)(G, ...) | 전류 흐름 매개성이 가장 높은 간선을 제거하여 만든 분할입니다. |

## K-클릭

|  |  |
| --- | --- |
| [`k_clique_communities`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.kclique.k_clique_communities.html)(G, k[, cliques]) | 침투 방법을 사용해 그래프에서 k-클릭 커뮤니티를 찾습니다. |

## 모듈성 기반 커뮤니티

모듈성에 기반해 커뮤니티를 탐지하는 함수입니다.

|  |  |
| --- | --- |
| [`greedy_modularity_communities`](generated/networkx.algorithms.community.modularity_max.greedy_modularity_communities.md#networkx.algorithms.community.modularity_max.greedy_modularity_communities "networkx.algorithms.community.modularity_max.greedy_modularity_communities")(G[, weight, ...]) | 탐욕적 모듈성 최대화를 사용해 G에서 커뮤니티를 찾습니다. |
| [`naive_greedy_modularity_communities`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.modularity_max.naive_greedy_modularity_communities.html)(G[, ...]) | 탐욕적 모듈성 최대화를 사용해 G에서 커뮤니티를 찾습니다. |

## 트리 분할

정확한 최적 가중 트리 분할을 위한 Lukes 알고리즘입니다.

|  |  |
| --- | --- |
| [`lukes_partitioning`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.lukes.lukes_partitioning.html)(G, max_size[, ...]) | Lukes 알고리즘을 사용한 가중 트리의 최적 분할입니다. |

## 레이블 전파

레이블 전파 커뮤니티 탐지 알고리즘입니다.

|  |  |
| --- | --- |
| [`asyn_lpa_communities`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.label_propagation.asyn_lpa_communities.html)(G[, weight, seed]) | 비동기 레이블 전파로 탐지한 `G`의 커뮤니티를 반환합니다. |
| [`label_propagation_communities`](generated/networkx.algorithms.community.label_propagation.label_propagation_communities.md#networkx.algorithms.community.label_propagation.label_propagation_communities "networkx.algorithms.community.label_propagation.label_propagation_communities")(G) | 레이블 전파로 결정된 커뮤니티 집합을 생성합니다. |
| [`fast_label_propagation_communities`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.label_propagation.fast_label_propagation_communities.html)(G, *[, ...]) | 빠른 레이블 전파로 탐지한 `G`의 커뮤니티를 반환합니다. |

## 지역 커뮤니티 탐지

지역 커뮤니티 탐지 알고리즘

지역 커뮤니티 탐지(Local Community Detection, LCD)는 네트워크의 특정 소스 노드에서 시작해 하나 또는 몇 개의 커뮤니티를 탐지하는 것을 목표로 합니다. 이는 전체 네트워크를 커뮤니티로 분할하는 것을 목표로 하는 전역 커뮤니티 탐지(Global Community Detection, GCD)와 다릅니다.

LCD는 그래프의 일부만 알려져 있거나 그래프가 너무 커서 GCD를 실행하기 어려울 때 유용한 경우가 많습니다.

[[1]](#r1d7301d99ee2-1)은 LCD에 대한 좋은 소개와 개요를 제공합니다.

### 참고 문헌

[[1](#id1)]

Baltsou, Georgia, Konstantinos Christopoulos, and Konstantinos Tsichlas.
Local community detection: A survey. IEEE Access 10 (2022): 110701-110726.
<https://doi.org/10.1109/ACCESS.2022.3213980>

|  |  |
| --- | --- |
| [`greedy_source_expansion`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.local.greedy_source_expansion.html)(G, *, source[, ...]) | 소스 노드 주변의 지역 커뮤니티를 찾습니다. |

## Louvain 커뮤니티 탐지

Louvain 커뮤니티 탐지 알고리즘에 기반해 커뮤니티를 탐지합니다.

|  |  |
| --- | --- |
| [`louvain_communities`](generated/networkx.algorithms.community.louvain.louvain_communities.md#networkx.algorithms.community.louvain.louvain_communities "networkx.algorithms.community.louvain.louvain_communities")(G[, weight, resolution, ...]) | Louvain 커뮤니티 탐지 알고리즘을 사용해 그래프의 가장 좋은 분할을 찾습니다. |
| [`louvain_partitions`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.louvain.louvain_partitions.html)(G[, weight, resolution, ...]) | Louvain 커뮤니티 탐지 알고리즘의 각 수준에 대한 분할을 산출합니다. |

## Leiden 커뮤니티 탐지

Leiden 커뮤니티 탐지 알고리즘에 기반해 커뮤니티를 탐지합니다.

|  |  |
| --- | --- |
| [`leiden_communities`](generated/networkx.algorithms.community.leiden.leiden_communities.md#networkx.algorithms.community.leiden.leiden_communities "networkx.algorithms.community.leiden.leiden_communities")(G, *[, weight, ...]) | `G`의 가장 좋은 노드 커뮤니티를 반환합니다. |
| [`leiden_partitions`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.leiden.leiden_partitions.html)(G, *[, weight, metric, ...]) | Leiden 커뮤니티 탐지의 각 수준에서 분할을 산출합니다. |

## 유체 커뮤니티

커뮤니티 탐지를 위한 비동기 유체 커뮤니티(Fluid Communities) 알고리즘입니다.

|  |  |
| --- | --- |
| [`asyn_fluidc`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.asyn_fluid.asyn_fluidc.html)(G, k[, max_iter, seed]) | 유체 커뮤니티 알고리즘으로 탐지한 `G`의 커뮤니티를 반환합니다. |

## 분할 측정하기

(커뮤니티로 나눈) 분할의 품질을 측정하는 함수입니다.

|  |  |
| --- | --- |
| [`modularity`](generated/networkx.algorithms.community.quality.modularity.md#networkx.algorithms.community.quality.modularity "networkx.algorithms.community.quality.modularity")(G, communities[, weight, resolution]) | 그래프의 주어진 분할의 모듈성을 반환합니다. |
| [`overlapping_modularity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.overlapping_modularity.html)(G, communities, *[, ...]) | 겹치는 덮개에 대한 Shen 등의 확장 모듈성을 반환합니다. |
| [`constant_potts_model`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.constant_potts_model.html)(G, communities[, ...]) | 분할의 품질 측도인 상수 Potts 모델(Constant Potts Model)을 계산합니다. |
| [`partition_quality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.partition_quality.html)(G, partition) | G의 분할의 커버리지와 성능을 반환합니다. |

## 중심성 측도를 통한 분할

중심성 개념에 기반해 커뮤니티를 계산하는 함수입니다.

|  |  |
| --- | --- |
| [`girvan_newman`](generated/networkx.algorithms.community.centrality.girvan_newman.md#networkx.algorithms.community.centrality.girvan_newman "networkx.algorithms.community.centrality.girvan_newman")(G[, most_valuable_edge]) | Girvan–Newman 방법을 사용해 그래프에서 커뮤니티를 찾습니다. |

## 분할 검증하기

커뮤니티를 찾는 알고리즘을 위한 도우미 함수입니다.

|  |  |
| --- | --- |
| [`is_partition`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.community_utils.is_partition.html)(G, communities) | `communities`가 `G` 노드의 분할이면 *True*를 반환합니다. |
| [`is_cover`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.community_utils.is_cover.html)(G, communities) | `communities`가 `G` 노드의 덮개이면 *True*를 반환합니다. |
