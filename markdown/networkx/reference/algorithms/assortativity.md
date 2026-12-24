<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/assortativity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 동류성

## 동류성

|  |  |
| --- | --- |
| [`degree_assortativity_coefficient`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.degree_assortativity_coefficient.html)(G[, x, y, ...]) | 그래프의 차수 동류성(assortativity)을 계산합니다. |
| [`attribute_assortativity_coefficient`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.attribute_assortativity_coefficient.html)(G, attribute) | 노드 속성의 동류성을 계산합니다. |
| [`numeric_assortativity_coefficient`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.numeric_assortativity_coefficient.html)(G, attribute) | 수치 노드 속성의 동류성을 계산합니다. |
| [`degree_pearson_correlation_coefficient`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.degree_pearson_correlation_coefficient.html)(G[, ...]) | 그래프의 차수 동류성(assortativity)을 계산합니다. |

## 평균 이웃 차수

|  |  |
| --- | --- |
| [`average_neighbor_degree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.average_neighbor_degree.html)(G[, source, target, ...]) | 각 노드의 이웃의 평균 차수를 반환합니다. |

## 평균 차수 연결성

|  |  |
| --- | --- |
| [`average_degree_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.average_degree_connectivity.html)(G[, source, ...]) | 그래프의 평균 차수 연결성을 계산합니다. |

## 혼합

|  |  |
| --- | --- |
| [`attribute_mixing_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.attribute_mixing_matrix.html)(G, attribute[, ...]) | 속성의 혼합 행렬을 반환합니다. |
| [`degree_mixing_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.degree_mixing_matrix.html)(G[, x, y, weight, ...]) | 속성의 혼합 행렬을 반환합니다. |
| [`attribute_mixing_dict`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.attribute_mixing_dict.html)(G, attribute[, nodes, ...]) | 속성의 혼합 행렬을 딕셔너리 표현으로 반환합니다. |
| [`degree_mixing_dict`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.degree_mixing_dict.html)(G[, x, y, weight, nodes, ...]) | 차수의 혼합 행렬을 딕셔너리 표현으로 반환합니다. |
| [`mixing_dict`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.mixing_dict.html)(xy[, normalized]) | 혼합 행렬의 딕셔너리 표현을 반환합니다. |

## 쌍

|  |  |
| --- | --- |
| [`node_attribute_xy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.node_attribute_xy.html)(G, attribute[, nodes]) | `G`의 모든 간선에 대해 노드 속성 값의 2-튜플을 산출합니다. |
| [`node_degree_xy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.assortativity.node_degree_xy.html)(G[, x, y, weight, nodes]) | `G`의 간선에 대해 `(degree, degree)` 값의 2-튜플을 산출합니다. |
