<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/approximation.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 근사와 휴리스틱

그래프 특성의 근사와 최적화를 위한 휴리스틱 방법입니다.

이 분류의 함수는 최상위 `networkx` 네임스페이스로 임포트되지 않으므로, 가장 쉬운 사용 방법은 다음과 같습니다:

```python
>>> from networkx.algorithms import approximation
```

다른 방법은 `from networkx.algorithms.approximation import function_name`으로 특정 함수를 임포트하는 것입니다.

## 연결성

노드 연결도의 빠른 근사입니다.

|  |  |
| --- | --- |
| [`all_pairs_node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.connectivity.all_pairs_node_connectivity.html)(G[, nbunch, cutoff]) | 모든 노드 쌍 사이의 노드 연결도를 계산합니다. |
| [`local_node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.connectivity.local_node_connectivity.html)(G, source, target[, ...]) | 소스와 타깃 사이의 노드 연결도를 계산합니다. |
| [`node_connectivity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.connectivity.node_connectivity.html)(G[, s, t]) | 그래프 또는 유향 그래프 G의 노드 연결도의 근삿값을 반환합니다. |

## K-요소

k-요소 구조의 빠른 근사입니다.

|  |  |
| --- | --- |
| [`k_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.kcomponents.k_components.html)(G[, min_density]) | 그래프 G의 근사 k-요소 구조를 반환합니다. |

## 클릭

큰 클릭(clique)과 최대 독립 집합을 계산하는 함수입니다.

|  |  |
| --- | --- |
| [`maximum_independent_set`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.clique.maximum_independent_set.html)(G) | 근사 최대 독립 집합을 반환합니다. |
| [`max_clique`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.clique.max_clique.html)(G) | 최대 클릭을 찾습니다. |
| [`clique_removal`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.clique.clique_removal.html)(G) | 그래프에서 클릭을 반복해서 제거합니다. |
| [`large_clique_size`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.clique.large_clique_size.html)(G) | 그래프에서 큰 클릭의 크기를 찾습니다. |

## 군집화

|  |  |
| --- | --- |
| [`average_clustering`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.clustering_coefficient.average_clustering.html)(G[, trials, seed]) | G의 평균 군집 계수를 추정합니다. |

## 밀도

최밀 부분 그래프 문제를 위한 빠른 알고리즘입니다.

|  |  |
| --- | --- |
| [`densest_subgraph`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.density.densest_subgraph.html)(G[, iterations, method]) | 그래프 `G`의 근사 최밀 부분 그래프를 반환합니다. |

## 거리 측도

근사한 거리 측도 지표입니다.

|  |  |
| --- | --- |
| [`diameter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.distance_measures.diameter.html)(G[, seed]) | 그래프 G의 지름의 하한을 반환합니다. |

## 지배 집합

노드 지배 집합과 간선 지배 집합을 찾는 함수입니다.

노드 집합이 *V*이고 간선 집합이 *E*인 무향 그래프 *G*의 [지배 집합](https://en.wikipedia.org/wiki/Dominating_set)(dominating set)은, *D*에 속하지 않는 모든 노드가 *D*의 구성원 하나 이상과 인접하는 *V*의 부분 집합 *D*입니다. [간선 지배 집합](https://en.wikipedia.org/wiki/Edge_dominating_set)은, *F*에 속하지 않는 모든 간선이 *F*의 간선 하나 이상의 끝점에 접하는 *E*의 부분 집합 *F*입니다.

|  |  |
| --- | --- |
| [`min_weighted_dominating_set`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.dominating_set.min_weighted_dominating_set.html)(G[, weight]) | 최소 가중 노드 지배 집합을 근사하는 지배 집합을 반환합니다. |
| [`min_edge_dominating_set`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.dominating_set.min_edge_dominating_set.html)(G) | 최소 크기 간선 지배 집합을 반환합니다. |

## 매칭

그래프 G = (V,E)가 주어질 때, G의 매칭 M은 서로 인접하지 않는 간선의 집합입니다. 즉, 어떤 두 간선도 공통 정점을 공유하지 않습니다.

[위키백과: Matching](https://en.wikipedia.org/wiki/Matching_(graph_theory))

|  |  |
| --- | --- |
| [`min_maximal_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.matching.min_maximal_matching.html)(G) | G의 최소 극대 매칭을 반환합니다. |

## 램지

램지 수(Ramsey number)입니다.

|  |  |
| --- | --- |
| [`ramsey_R2`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.ramsey.ramsey_R2.html)(G) | `G`의 가장 큰 클릭과 가장 큰 독립 집합을 계산합니다. |

## 슈타이너 트리

|  |  |
| --- | --- |
| [`metric_closure`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.steinertree.metric_closure.html)(G[, weight]) | 그래프의 계량 폐포(metric closure)를 반환합니다. |
| [`steiner_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.steinertree.steiner_tree.html)(G, terminal_nodes[, weight, method]) | 그래프의 최소 슈타이너 트리의 근삿값을 반환합니다. |

## 외판원 문제

### 외판원 문제(Travelling Salesman Problem, TSP)

TSP 문제를 풀고 근사하는 근사 알고리즘의 구현입니다.

구현된 알고리즘의 범주는 다음과 같습니다.

- Christofides(TSP의 3/2 근사를 제공)
- 탐욕(Greedy)
- 담금질 기법(Simulated Annealing, SA)
- 임계값 수용(Threshold Accepting, TA)
- Asadpour 비대칭 외판원 알고리즘

외판원 문제는 외판원이 방문해야 하는 모든 지점 사이의 가중치(거리)가 주어질 때, 다음을 만족하는 경로를 찾으려는 문제입니다.

- 외판원이 이동하는 총거리(비용)가 최소화됩니다.
- 외판원이 출발점으로 돌아옵니다.
- 완전 그래프에서는 외판원이 각 지점을 한 번씩 방문한다는 점에 유의하세요.

`travelling_salesman_problem` 함수는 모든 쌍 최단 경로를 찾아 문제를 사실상 완전 그래프 문제로 변환함으로써 불완전 그래프도 허용합니다. 이 함수는 변환된 문제에 근사 방법 중 하나를 호출한 다음, 앞서 찾은 최단 경로를 사용해 결과를 원래 그래프로 다시 변환합니다.

TSP는 조합 최적화의 NP-난해(NP-hard) 문제로, 운용 과학과 이론 컴퓨터 과학에서 중요합니다.

<http://en.wikipedia.org/wiki/Travelling_salesman_problem>

|  |  |
| --- | --- |
| [`christofides`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.christofides.html)(G[, weight, tree]) | 외판원 문제의 해를 근사합니다. |
| [`traveling_salesman_problem`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.traveling_salesman_problem.html)(G[, weight, ...]) | `G`에서 지정한 노드를 잇는 최단 경로를 찾습니다. |
| [`greedy_tsp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.greedy_tsp.html)(G[, weight, source]) | `source`에서 시작하는 비용이 낮은 사이클과 그 비용을 반환합니다. |
| [`simulated_annealing_tsp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.simulated_annealing_tsp.html)(G, init_cycle[, ...]) | 외판원 문제의 근사해를 반환합니다. |
| [`threshold_accepting_tsp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.threshold_accepting_tsp.html)(G, init_cycle[, ...]) | 외판원 문제의 근사해를 반환합니다. |
| [`asadpour_atsp`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.traveling_salesman.asadpour_atsp.html)(G[, weight, seed, source]) | 외판원 문제의 근사해를 반환합니다. |

## 트리 너비

트리 너비 분해를 계산하는 함수입니다.

무향 그래프의 트리 너비(treewidth)는 그래프에 연관된 수입니다. 그래프의 트리 분해에서 가장 큰 정점 집합(백, bag)의 크기에서 1을 뺀 값으로 정의할 수 있습니다.

[위키백과: Treewidth](https://en.wikipedia.org/wiki/Treewidth)

트리 너비와 트리 분해의 개념이 주목받게 된 이유 중 하나는, 임의의 그래프에서 다루기 어려운(예: NP-난해) 많은 그래프 및 네트워크 문제가 입력 그래프의 트리 너비가 상수로 제한될 때 효율적으로(예: 선형 시간 알고리즘으로) 풀 수 있게 되기 때문입니다 [[1]](#rfd2b568a4a59-1) [[2]](#rfd2b568a4a59-2).

트리 분해를 계산하는 함수는 [`treewidth_min_degree()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.treewidth.treewidth_min_degree.html)와 [`treewidth_min_fill_in()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.treewidth.treewidth_min_fill_in.html) 두 가지입니다.

[[1](#id2)]

Hans L. Bodlaender and Arie M. C. A. Koster. 2010. “Treewidth
computations I.Upper bounds”. Inf. Comput. 208, 3 (March 2010),259-275.
<http://dx.doi.org/10.1016/j.ic.2009.03.008>

[[2](#id3)]

Hans L. Bodlaender. “Discovering Treewidth”. Institute of Information
and Computing Sciences, Utrecht University.
Technical Report UU-CS-2005-018.
<http://www.cs.uu.nl>

[3]

K. Wang, Z. Lu, and J. Hicks *Treewidth*.
<https://web.archive.org/web/20210507025929/http://web.eecs.utk.edu/~cphill25/cs594_spring2015_projects/treewidth.pdf>

|  |  |
| --- | --- |
| [`treewidth_min_degree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.treewidth.treewidth_min_degree.html)(G) | 최소 차수(Minimum Degree) 휴리스틱을 사용해 트리 너비 분해를 반환합니다. |
| [`treewidth_min_fill_in`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.treewidth.treewidth_min_fill_in.html)(G) | 최소 채움(Minimum Fill-in) 휴리스틱을 사용해 트리 너비 분해를 반환합니다. |

## 정점 덮개

근사 최소 가중 정점 덮개를 계산하는 함수입니다.

[*vertex cover*](https://en.wikipedia.org/wiki/Vertex_cover)는 그래프의 각 간선이 부분 집합의 노드 하나 이상에 접하는 노드의 부분 집합입니다.

|  |  |
| --- | --- |
| [`min_weighted_vertex_cover`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.vertex_cover.min_weighted_vertex_cover.html)(G[, weight]) | 근사 최소 가중 정점 덮개를 반환합니다. |

## 최대 컷

|  |  |
| --- | --- |
| [`randomized_partitioning`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.maxcut.randomized_partitioning.html)(G[, seed, p, weight]) | 그래프 노드의 무작위 분할과 그 컷 값을 계산합니다. |
| [`one_exchange`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.approximation.maxcut.one_exchange.html)(G[, initial_cut, seed, weight]) | 그래프 노드의 분할과 그에 해당하는 컷 값을 계산합니다. |
