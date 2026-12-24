<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/flow.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 흐름

## 최대 흐름

|  |  |
| --- | --- |
| [`maximum_flow`](generated/networkx.algorithms.flow.maximum_flow.md#networkx.algorithms.flow.maximum_flow "networkx.algorithms.flow.maximum_flow")(flowG, _s, _t[, capacity, ...]) | 단일 상품 최대 흐름을 찾습니다. |
| [`maximum_flow_value`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.maximum_flow_value.html)(flowG, _s, _t[, ...]) | 단일 상품 최대 흐름의 값을 찾습니다. |
| [`minimum_cut`](generated/networkx.algorithms.flow.minimum_cut.md#networkx.algorithms.flow.minimum_cut "networkx.algorithms.flow.minimum_cut")(flowG, _s, _t[, capacity, flow_func]) | 최소 (s, t)-컷의 값과 노드 분할을 계산합니다. |
| [`minimum_cut_value`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.minimum_cut_value.html)(flowG, _s, _t[, capacity, ...]) | 최소 (s, t)-컷의 값을 계산합니다. |

## Edmonds-Karp

|  |  |
| --- | --- |
| [`edmonds_karp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.edmonds_karp.html)(G, s, t[, capacity, residual, ...]) | Edmonds-Karp 알고리즘을 사용해 단일 상품 최대 흐름을 찾습니다. |

## 최단 증가 경로

|  |  |
| --- | --- |
| [`shortest_augmenting_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.shortest_augmenting_path.html)(G, s, t[, ...]) | 최단 증가 경로 알고리즘을 사용해 단일 상품 최대 흐름을 찾습니다. |

## 프리플로 푸시(Preflow-Push)

|  |  |
| --- | --- |
| [`preflow_push`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.preflow_push.html)(G, s, t[, capacity, residual, ...]) | 최고 레이블 프리플로 푸시 알고리즘을 사용해 단일 상품 최대 흐름을 찾습니다. |

## Dinitz

|  |  |
| --- | --- |
| [`dinitz`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.dinitz.html)(G, s, t[, capacity, residual, ...]) | Dinitz 알고리즘을 사용해 단일 상품 최대 흐름을 찾습니다. |

## Boykov-Kolmogorov

|  |  |
| --- | --- |
| [`boykov_kolmogorov`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.boykov_kolmogorov.html)(G, s, t[, capacity, ...]) | Boykov-Kolmogorov 알고리즘을 사용해 단일 상품 최대 흐름을 찾습니다. |

## Gomory-Hu 트리

|  |  |
| --- | --- |
| [`gomory_hu_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.gomory_hu_tree.html)(G[, capacity, flow_func]) | 무향 그래프 G의 Gomory-Hu 트리를 반환합니다. |

## 유틸리티

|  |  |
| --- | --- |
| [`build_residual_network`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.build_residual_network.html)(G, capacity) | 잔여 네트워크를 만들고 영 흐름으로 초기화합니다. |

## 네트워크 심플렉스

|  |  |
| --- | --- |
| [`network_simplex`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.network_simplex.html)(G[, demand, capacity, weight]) | 유향 그래프 G에서 모든 수요를 만족하는 최소 비용 흐름을 찾습니다. |
| [`min_cost_flow_cost`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.min_cost_flow_cost.html)(G[, demand, capacity, weight]) | 유향 그래프 G에서 모든 수요를 만족하는 최소 비용 흐름의 비용을 찾습니다. |
| [`min_cost_flow`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.min_cost_flow.html)(G[, demand, capacity, weight]) | 유향 그래프 G에서 모든 수요를 만족하는 최소 비용 흐름을 반환합니다. |
| [`cost_of_flow`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.cost_of_flow.html)(G, flowDict[, weight]) | 그래프 G에서 flowDict로 주어진 흐름의 비용을 계산합니다. |
| [`max_flow_min_cost`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.max_flow_min_cost.html)(G, s, t[, capacity, weight]) | 비용이 최소인 최대 (s, t)-흐름을 반환합니다. |

## 용량 스케일링 최소 비용 흐름

|  |  |
| --- | --- |
| [`capacity_scaling`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.flow.capacity_scaling.html)(G[, demand, capacity, ...]) | 유향 그래프 G에서 모든 수요를 만족하는 최소 비용 흐름을 찾습니다. |
