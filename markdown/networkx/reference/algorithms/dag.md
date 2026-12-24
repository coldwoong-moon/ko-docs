<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/dag.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 유향 비순환 그래프

유향 비순환 그래프(directed acyclic graph, DAG)를 위한 알고리즘입니다.

이 함수의 대부분은 DAG에서만 동작이 보장된다는 점에 유의하세요. 일반적으로 이 함수는 비순환성을 확인하지 않으므로 사용자가 직접 확인해야 합니다.

|  |  |
| --- | --- |
| [`ancestors`](generated/networkx.algorithms.dag.ancestors.md#networkx.algorithms.dag.ancestors "networkx.algorithms.dag.ancestors")(G, source) | `G`에서 `source`로 가는 경로가 있는 모든 노드를 반환합니다. |
| [`antichain_width`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.antichain_width.html)(G) | DAG `G`로 정의되는 부분 순서의 너비를 반환합니다. |
| [`descendants`](generated/networkx.algorithms.dag.descendants.md#networkx.algorithms.dag.descendants "networkx.algorithms.dag.descendants")(G, source) | `G`에서 `source`에서 도달할 수 있는 모든 노드를 반환합니다. |
| [`topological_sort`](generated/networkx.algorithms.dag.topological_sort.md#networkx.algorithms.dag.topological_sort "networkx.algorithms.dag.topological_sort")(G) | 위상 정렬된 순서로 노드의 제너레이터를 반환합니다. |
| [`topological_generations`](generated/networkx.algorithms.dag.topological_generations.md#networkx.algorithms.dag.topological_generations "networkx.algorithms.dag.topological_generations")(G) | DAG를 세대로 계층화합니다. |
| [`all_topological_sorts`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.all_topological_sorts.html)(G) | 유향 그래프 G의 _모든_ 위상 정렬의 제너레이터를 반환합니다. |
| [`lexicographical_topological_sort`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.lexicographical_topological_sort.html)(G[, key]) | 유일한 사전식 위상 정렬 순서로 노드를 생성합니다. |
| [`is_directed_acyclic_graph`](generated/networkx.algorithms.dag.is_directed_acyclic_graph.md#networkx.algorithms.dag.is_directed_acyclic_graph "networkx.algorithms.dag.is_directed_acyclic_graph")(G) | 그래프 `G`가 유향 비순환 그래프(DAG)이면 True, 아니면 False를 반환합니다. |
| [`is_aperiodic`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.is_aperiodic.html)(G) | 유향 그래프가 비주기적인지 판별합니다. |
| [`transitive_closure`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.transitive_closure.html)(G[, reflexive]) | 그래프의 추이적 폐포를 반환합니다. |
| [`transitive_closure_dag`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.transitive_closure_dag.html)(G[, topo_order]) | 유향 비순환 그래프의 추이적 폐포를 반환합니다. |
| [`transitive_reduction`](generated/networkx.algorithms.dag.transitive_reduction.md#networkx.algorithms.dag.transitive_reduction "networkx.algorithms.dag.transitive_reduction")(G) | 유향 그래프의 추이적 축소를 반환합니다. |
| [`antichains`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.antichains.html)(G[, topo_order]) | 유향 비순환 그래프(DAG)에서 반사슬을 생성합니다. |
| [`dag_longest_path`](generated/networkx.algorithms.dag.dag_longest_path.md#networkx.algorithms.dag.dag_longest_path "networkx.algorithms.dag.dag_longest_path")(G[, weight, ...]) | 유향 비순환 그래프(DAG)에서 가장 긴 경로를 반환합니다. |
| [`dag_longest_path_length`](generated/networkx.algorithms.dag.dag_longest_path_length.md#networkx.algorithms.dag.dag_longest_path_length "networkx.algorithms.dag.dag_longest_path_length")(G[, weight, ...]) | DAG에서 가장 긴 경로의 길이를 반환합니다. |
| [`dag_to_branching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.dag_to_branching.html)(G) | 주어진 유향 비순환 그래프에서 루트 노드에서 리프 노드로 가는 모든 (겹치는) 경로를 나타내는 브랜칭을 반환합니다. |
| [`colliders`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.colliders.html)(G) | `G`의 충돌자를 나타내는 3-노드 튜플을 산출합니다. |
| [`v_structures`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.v_structures.html)(G) | `G`의 v-구조를 나타내는 3-노드 튜플을 산출합니다. |
