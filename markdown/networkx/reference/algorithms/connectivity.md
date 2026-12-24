<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/connectivity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 연결성

연결성과 컷 알고리즘

## 간선 증강

k-간선 증강을 찾는 알고리즘입니다.

k-간선 증강(k-edge-augmentation)은 그래프에 추가하면 그래프가 k-간선 연결임이 보장되는 간선의 집합입니다. 즉, 간선을 k개 이상 제거하지 않으면 그래프를 분리할 수 없습니다. 일반적으로 목표는 가중치가 최소인 증강을 찾는 것입니다. 일반적으로 k-간선 증강이 존재한다는 보장은 없습니다.

|  |  |
| --- | --- |
| [`k_edge_augmentation`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_augmentation.k_edge_augmentation.html)(G, k[, avail, weight, ...]) | G를 k-간선 연결로 만드는 간선의 집합을 찾습니다. |
| [`is_k_edge_connected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_augmentation.is_k_edge_connected.html)(G, k) | 그래프가 k-간선 연결인지 검사합니다. |
| [`is_locally_k_edge_connected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_augmentation.is_locally_k_edge_connected.html)(G, s, t, k) | 그래프의 간선이 국소적으로 k-간선 연결인지 검사합니다. |

## K-간선 요소

k-간선 연결 요소와 부분 그래프를 찾는 알고리즘입니다.

k-간선 연결 요소(k-edge-cc)는 모든 노드 쌍의 간선 연결도가 k 이상인, G의 극대 노드 집합입니다.

k-간선 연결 부분 그래프(k-edge-subgraph)는 그 노드로 정의되는 G의 부분 그래프의 간선 연결도가 k 이상인, G의 극대 노드 집합입니다.

|  |  |
| --- | --- |
| [`k_edge_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_kcomponents.k_edge_components.html)(G, k) | G의 각 극대 k-간선 연결 요소에 있는 노드를 생성합니다. |
| [`k_edge_subgraphs`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_kcomponents.k_edge_subgraphs.html)(G, k) | G의 각 극대 k-간선 연결 부분 그래프에 있는 노드를 생성합니다. |
| [`bridge_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_kcomponents.bridge_components.html)(G) | G의 모든 다리 연결 요소를 찾습니다. |
| [`EdgeComponentAuxGraph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.edge_kcomponents.EdgeComponentAuxGraph.html)() | 그래프의 모든 k-간선 연결 요소를 찾는 간단한 알고리즘입니다. |

## K-노드 요소

k-요소를 위한 Moody와 White의 알고리즘입니다.

|  |  |
| --- | --- |
| [`k_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.kcomponents.k_components.html)(G[, flow_func]) | 그래프 G의 k-요소 구조를 반환합니다. |

## K-노드 컷셋

모든 최소 노드 k 컷셋을 찾는 Kanevsky 알고리즘입니다.

|  |  |
| --- | --- |
| [`all_node_cuts`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.kcutsets.all_node_cuts.html)(G[, k, flow_func]) | 무향 그래프 G의 모든 최소 k 컷셋을 반환합니다. |

## 흐름 기반 서로소 경로

흐름에 기반한 노드 서로소 경로와 간선 서로소 경로입니다.

|  |  |
| --- | --- |
| [`edge_disjoint_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.disjoint_paths.edge_disjoint_paths.html)(G, s, t[, flow_func, ...]) | 소스와 타깃 사이의 간선 서로소 경로를 반환합니다. |
| [`node_disjoint_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.disjoint_paths.node_disjoint_paths.html)(G, s, t[, flow_func, ...]) | 소스와 타깃 사이의 노드 서로소 경로를 계산합니다. |

## 흐름 기반 연결성

흐름에 기반한 연결성 알고리즘입니다.

|  |  |
| --- | --- |
| [`average_node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.connectivity.average_node_connectivity.html)(G[, flow_func]) | 그래프 G의 평균 연결도를 반환합니다. |
| [`all_pairs_node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.connectivity.all_pairs_node_connectivity.html)(G[, nbunch, ...]) | G의 모든 노드 쌍 사이의 노드 연결도를 계산합니다. |
| [`edge_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.connectivity.edge_connectivity.html)(G[, s, t, flow_func, cutoff]) | 그래프 또는 유향 그래프 G의 간선 연결도를 반환합니다. |
| [`local_edge_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.connectivity.local_edge_connectivity.html)(G, s, t[, ...]) | G의 노드 s와 t에 대한 지역 간선 연결도를 반환합니다. |
| [`local_node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.connectivity.local_node_connectivity.html)(G, s, t[, ...]) | 노드 s와 t에 대한 지역 노드 연결도를 계산합니다. |
| [`node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.connectivity.node_connectivity.html)(G[, s, t, flow_func]) | 그래프 또는 유향 그래프 G의 노드 연결도를 반환합니다. |

## 흐름 기반 최소 컷

흐름에 기반한 컷 알고리즘입니다.

|  |  |
| --- | --- |
| [`minimum_edge_cut`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.cuts.minimum_edge_cut.html)(G[, s, t, flow_func]) | G를 분리하는 최소 크기의 간선 집합을 반환합니다. |
| [`minimum_node_cut`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.cuts.minimum_node_cut.html)(G[, s, t, flow_func]) | G를 분리하는 최소 크기의 노드 집합을 반환합니다. |
| [`minimum_st_edge_cut`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.cuts.minimum_st_edge_cut.html)(G, s, t[, flow_func, ...]) | 최소 (s, t)-컷의 컷셋에 있는 간선을 반환합니다. |
| [`minimum_st_node_cut`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.cuts.minimum_st_node_cut.html)(G, s, t[, flow_func, ...]) | G에서 소스와 타깃을 분리하는 최소 크기의 노드 집합을 반환합니다. |

## Stoer-Wagner 최소 컷

Stoer-Wagner 최소 컷 알고리즘입니다.

|  |  |
| --- | --- |
| [`stoer_wagner`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.stoerwagner.stoer_wagner.html)(G[, weight, heap]) | Stoer-Wagner 알고리즘을 사용해 가중 최소 간선 컷을 반환합니다. |

## 흐름 기반 연결성을 위한 유틸리티

connectivity 패키지를 위한 유틸리티입니다.

|  |  |
| --- | --- |
| [`build_auxiliary_edge_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.utils.build_auxiliary_edge_connectivity.html)(G) | 흐름에 기반한 간선 연결도를 계산하기 위한 보조 유향 그래프입니다. |
| [`build_auxiliary_node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.connectivity.utils.build_auxiliary_node_connectivity.html)(G) | 흐름에 기반한 노드 연결도를 계산하기 위해 무향 그래프 G에서 유향 그래프 D를 만듭니다. |
