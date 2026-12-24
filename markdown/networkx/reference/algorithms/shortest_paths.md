<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/shortest_paths.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 최단 경로

최단 경로 문제는 그래프에서 총거리가 최소가 되는 두 노드 사이의 경로를 찾는 문제입니다. 비가중 그래프에서는 간선 수가 가장 적은 경로를 찾는다는 뜻입니다. 가중 그래프에서는 경로의 간선에 연관된 가중치의 합이 최소인 경로입니다.

이 문제 정의는 무향 그래프와 유향 그래프 모두에 적용됩니다. 무향 그래프에서는 간선을 어느 방향으로든 지날 수 있습니다. 유향 그래프에서는 간선을 정의된 방향으로만 따라갈 수 있으며 경로는 그 제약 조건을 지켜야 합니다. 그래프 타입과 그 특성에 대한 자세한 내용은 [그래프 타입](../classes/index.md#classes)을 참고하세요.

NetworkX는 가중과 비가중, 유향과 무향 최단 경로를 위한 통합된 인터페이스를 제공합니다. 모든 쌍 최단 경로 같은 최단 경로 문제의 다른 변형도 지원합니다.

그래프가 가중 그래프임을 지정하려면 `weight` 매개변수를 사용해 간선의 가중치를 제공해야 합니다. 이 값은 간선 속성의 이름을 담은 문자열이거나 간선의 가중치를 반환하는 함수일 수 있습니다. 가중치를 지정하지 않으면 그래프를 비가중 그래프로 취급합니다. `weight`를 지정했지만 간선에 지정된 속성이 없으면 그 간선의 가중치가 \(1\)인 것으로 취급합니다.

```python
>>> import networkx as nx
>>>
>>> # Create an undirected weighted graph
>>> G = nx.Graph()
>>> G.add_edge("A", "B", weight=4)
>>> G.add_edge("A", "C", weight=2)
>>> G.add_edge("B", "C", weight=5)
>>> G.add_edge("B", "D", weight=10)
>>> G.add_edge("C", "E", weight=3)
>>> G.add_edge("E", "D", weight=4)
>>> G.add_edge("D", "F", weight=11)
>>>
>>> # Compute shortest path from A to F considering weights
>>> weighted_path = nx.shortest_path(G, source="A", target="F", weight="weight")
>>> print(weighted_path)
['A', 'C', 'E', 'D', 'F']
>>> # Compute shortest path length from A to F ignoring weights
>>> unweighted_path = nx.shortest_path(G, source="A", target="F")
>>> print(unweighted_path)
['A', 'B', 'D', 'F']
```

## 알고리즘

그래프의 유형과 문제에 따라 다른 것보다 성능이 좋은 알고리즘이 달라질 수 있습니다. 아래 표는 NetworkX가 지원하는 알고리즘과 그 일반적인 시간 복잡도를 요약합니다. 여기서 \(V\)는 그래프의 노드 수이고 \(E\)는 간선 수입니다.

| 알고리즘 | 가중치 지원 여부 | 쿼리 유형 | 시간 복잡도 | 권장 용도 |
| --- | --- | --- | --- | --- |
| 너비 우선 탐색(BFS) | 비가중만 | 단일 소스, 단일 쌍 | \(O(V + E)\) | 비가중 그래프에서 가장 빠른 선택. 홉 수 기준 최단 경로 |
| [데이크스트라 알고리즘](shortest_paths/dijkstra.md) | 예, 둘 다 | 단일 소스, 단일 쌍 | \(O((V + E) \log V)\) | 음이 아닌 가중치를 위한 범용 선택 |
| Bellman–Ford | 예, 둘 다 | 단일 소스, 단일 쌍 | \(O(VE)\) | 음의 간선 가중치가 있는 그래프 |
| Floyd–Warshall | 예, 둘 다 | 모든 쌍 | \(O(V^3)\) | 밀집 그래프이거나 모든 쌍 최단 경로가 필요한 경우 |
| Johnson | 예, 둘 다 | 모든 쌍 | \(O(V(V + E) \log V)\) | 음의 가중치가 있는 모든 쌍 최단 경로 |

**쿼리 유형**은 알고리즘이 한 노드에서 다른 모든 노드로(단일 소스), 지정한 두 노드 사이에서(단일 쌍), 또는 모든 노드 쌍 사이에서(모든 쌍) 최단 경로를 계산하는지를 결정합니다. 예를 들어 BFS, [데이크스트라 알고리즘](shortest_paths/dijkstra.md), Bellman–Ford는 단일 소스 쿼리나 단일 쌍 쿼리에 흔히 사용하고, Floyd–Warshall과 Johnson은 모든 쌍 최단 경로를 위해 설계되었습니다.

단일 소스 알고리즘은 타깃 노드에 도달하면 중단하는 방식으로 단일 쌍 쿼리에 맞게 바꿀 수 있습니다(시간 복잡도는 같음). 모든 시작 노드에서 알고리즘을 실행하여 다중 소스 쿼리로 확장할 수도 있습니다. 이 경우 시간 복잡도는 소스의 수(\(V\))만큼 배로 늘어납니다.

쿼리가 노드 쌍 하나로 제한될 때는 일부 알고리즘의 양방향 변형을 적용해 효율을 높일 수 있습니다. NetworkX에서는 양방향 너비 우선 탐색과 양방향 [데이크스트라 알고리즘](shortest_paths/dijkstra.md)을 모두 사용할 수 있습니다.

덜 흔한 쿼리 유형으로 단일 타깃 최단 경로가 있으며, 모든 노드에서 주어진 타깃으로 가는 경로를 찾는 것이 목표입니다. 그래프의 방향을 뒤집고 타깃 노드에서 단일 소스 최단 경로 알고리즘을 실행하면 계산할 수 있습니다.

이런 선택을 쉽게 하기 위해 NetworkX는 쿼리 유형에 따라 가장 적합한 알고리즘을 자동으로 선택하는 **단순화된 인터페이스**를 제공합니다.

## 단순화된 인터페이스

단순화된 인터페이스를 사용하면 NetworkX가 사용 사례에 가장 적합한 알고리즘을 고릅니다. 선택은 주로 쿼리의 유형과 지정한 방법(“unweighted”, “dijkstra”, “bellman-ford”)에 따라 이루어집니다.

최단 경로 쿼리의 유형은 `source`와 `target`의 지정 여부에 따라 달라집니다. 이 매개변수가 `None`이면 쿼리의 유형은 각각 모든 소스 또는 모든 타깃에 해당합니다. 예를 들어 `source`만 지정하면 지정한 소스에서 그래프의 가능한 모든 정점 타깃으로 가는 쿼리라는 뜻입니다. `source`와 `target`을 모두 전달하지 않으면 모든 쌍 최단 경로 쿼리를 나타냅니다.

| `source` | `target` | 쿼리 유형 |
| --- | --- | --- |
| `None` | `None` | 모든 쌍 최단 경로 |
| 지정됨 | `None` | 소스에서 도달할 수 있는 모든 노드로 |
| `None` | 지정됨 | 타깃에 도달할 수 있는 모든 노드에서 |
| 지정됨 | 지정됨 | 단일 소스–타깃 최단 경로 |

기본적으로 단순화된 인터페이스는 비가중 그래프에는 너비 우선 탐색을, 가중 그래프(`weight` 매개변수가 `None`이 아님)에는 [데이크스트라 알고리즘](shortest_paths/dijkstra.md)을 사용합니다.

`method` 매개변수를 “bellman-ford”로 지정하면 기본 알고리즘을 재정의해 Bellman-Ford를 선택할 수 있습니다. 단순화된 인터페이스에서는 [데이크스트라 알고리즘](shortest_paths/dijkstra.md), Bellman-Ford, 너비 우선 탐색 이외의 알고리즘을 지원하지 않습니다.

단일 쌍 쿼리(`source`와 `target`을 모두 지정)에서 [데이크스트라 알고리즘](shortest_paths/dijkstra.md)과 BFS가 선택되면 이들의 양방향 변형을 사용합니다.

### 단순화된 인터페이스의 메서드

그래프의 노드 사이의 최단 경로와 경로 길이를 계산합니다.

이 알고리즘은 무향 그래프와 유향 그래프에서 동작합니다.

|  |  |
| --- | --- |
| [`shortest_path`](generated/networkx.algorithms.shortest_paths.generic.shortest_path.md#networkx.algorithms.shortest_paths.generic.shortest_path "networkx.algorithms.shortest_paths.generic.shortest_path")(G[, source, target, weight, ...]) | 그래프에서 최단 경로를 계산합니다. |
| [`all_shortest_paths`](generated/networkx.algorithms.shortest_paths.generic.all_shortest_paths.md#networkx.algorithms.shortest_paths.generic.all_shortest_paths "networkx.algorithms.shortest_paths.generic.all_shortest_paths")(G, source, target[, ...]) | 그래프에서 모든 최단 단순 경로를 계산합니다. |
| [`all_pairs_all_shortest_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.all_pairs_all_shortest_paths.html)(G[, weight, method]) | 모든 노드 사이의 모든 최단 경로를 계산합니다. |
| [`single_source_all_shortest_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.single_source_all_shortest_paths.html)(G, source) | 그래프에서 주어진 소스로부터의 모든 최단 단순 경로를 계산합니다. |
| [`shortest_path_length`](generated/networkx.algorithms.shortest_paths.generic.shortest_path_length.md#networkx.algorithms.shortest_paths.generic.shortest_path_length "networkx.algorithms.shortest_paths.generic.shortest_path_length")(G[, source, target, ...]) | 그래프에서 최단 경로 길이를 계산합니다. |
| [`average_shortest_path_length`](generated/networkx.algorithms.shortest_paths.generic.average_shortest_path_length.md#networkx.algorithms.shortest_paths.generic.average_shortest_path_length "networkx.algorithms.shortest_paths.generic.average_shortest_path_length")(G[, weight, method]) | 평균 최단 경로 길이를 반환합니다. |
| [`has_path`](generated/networkx.algorithms.shortest_paths.generic.has_path.md#networkx.algorithms.shortest_paths.generic.has_path "networkx.algorithms.shortest_paths.generic.has_path")(G, source, target) | *G*에 *source*에서 *target*으로 가는 경로가 있으면 *True*를 반환합니다. |

## 고급 인터페이스

비가중 그래프를 위한 최단 경로 알고리즘입니다.

|  |  |
| --- | --- |
| [`single_source_shortest_path`](generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path.md#networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path "networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path")(G, source[, cutoff]) | 소스와, 소스에서 도달할 수 있는 다른 모든 노드 사이의 최단 경로를 계산합니다. |
| [`single_source_shortest_path_length`](generated/networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path_length.md#networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path_length "networkx.algorithms.shortest_paths.unweighted.single_source_shortest_path_length")(G, source) | `source`에서 `G`의 도달 가능한 모든 노드까지의 최단 경로 길이를 계산합니다. |
| [`single_target_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_target_shortest_path.html)(G, target[, cutoff]) | 타깃에 도달하는 모든 노드에서 타깃까지의 최단 경로를 계산합니다. |
| [`single_target_shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.single_target_shortest_path_length.html)(G, target) | 도달 가능한 모든 노드에서 타깃까지의 최단 경로 길이를 계산합니다. |
| [`bidirectional_shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.bidirectional_shortest_path.html)(G, source, target) | 소스와 타깃 사이의 최단 경로에 있는 노드의 리스트를 반환합니다. |
| [`all_pairs_shortest_path`](generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path.md#networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path "networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path")(G[, cutoff]) | 모든 노드 사이의 최단 경로를 계산합니다. |
| [`all_pairs_shortest_path_length`](generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.md#networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length "networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length")(G[, cutoff]) | `G`의 모든 노드 사이의 최단 경로 길이를 계산합니다. |
| [`predecessor`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.predecessor.html)(G, source[, target, cutoff, ...]) | G에서 소스에서 모든 노드로 가는 경로의 선행 노드 딕셔너리를 반환합니다. |

가중 그래프를 위한 최단 경로 알고리즘입니다.

|  |  |
| --- | --- |
| [`dijkstra_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.dijkstra_predecessor_and_distance.html)(G, source) | 가중 최단 경로 길이와 선행 노드를 계산합니다. |
| [`dijkstra_path`](generated/networkx.algorithms.shortest_paths.weighted.dijkstra_path.md#networkx.algorithms.shortest_paths.weighted.dijkstra_path "networkx.algorithms.shortest_paths.weighted.dijkstra_path")(G, source, target[, weight]) | G에서 소스에서 타깃으로 가는 가중 최단 경로를 반환합니다. |
| [`dijkstra_path_length`](generated/networkx.algorithms.shortest_paths.weighted.dijkstra_path_length.md#networkx.algorithms.shortest_paths.weighted.dijkstra_path_length "networkx.algorithms.shortest_paths.weighted.dijkstra_path_length")(G, source, target[, weight]) | G에서 소스에서 타깃까지의 가중 최단 경로 길이를 반환합니다. |
| [`single_source_dijkstra`](generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.single_source_dijkstra "networkx.algorithms.shortest_paths.weighted.single_source_dijkstra")(G, source[, target, ...]) | 소스 노드로부터의 가중 최단 경로와 길이를 찾습니다. |
| [`single_source_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path.html)(G, source[, ...]) | G에서 소스 노드로부터의 가중 최단 경로를 찾습니다. |
| [`single_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path_length.html)(G, source) | G에서 소스 노드로부터의 가중 최단 경로 길이를 찾습니다. |
| [`multi_source_dijkstra`](generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra "networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra")(G, sources[, target, ...]) | 주어진 소스 노드 집합으로부터의 가중 최단 경로와 길이를 찾습니다. |
| [`multi_source_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra_path.html)(G, sources[, ...]) | G에서 주어진 소스 노드 집합으로부터의 가중 최단 경로를 찾습니다. |
| [`multi_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra_path_length.html)(G, sources) | G에서 주어진 소스 노드 집합으로부터의 가중 최단 경로 길이를 찾습니다. |
| [`all_pairs_dijkstra`](generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra.md#networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra "networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra")(G[, cutoff, weight]) | 모든 노드 사이의 가중 최단 경로와 길이를 찾습니다. |
| [`all_pairs_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path.html)(G[, cutoff, weight]) | 가중 그래프의 모든 노드 사이의 최단 경로를 계산합니다. |
| [`all_pairs_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path_length.html)(G[, cutoff, ...]) | 가중 그래프의 모든 노드 사이의 최단 경로 길이를 계산합니다. |
| [`bidirectional_dijkstra`](generated/networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra.md#networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra "networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra")(G, source, target[, ...]) | 양방향 탐색을 사용한 데이크스트라 최단 경로 알고리즘입니다. |
| [`bellman_ford_path`](generated/networkx.algorithms.shortest_paths.weighted.bellman_ford_path.md#networkx.algorithms.shortest_paths.weighted.bellman_ford_path "networkx.algorithms.shortest_paths.weighted.bellman_ford_path")(G, source, target[, weight]) | 가중 그래프 G에서 소스에서 타깃으로 가는 최단 경로를 반환합니다. |
| [`bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.bellman_ford_path_length.html)(G, source, target) | 가중 그래프에서 소스에서 타깃까지의 최단 경로 길이를 반환합니다. |
| [`single_source_bellman_ford`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford.html)(G, source[, ...]) | 가중 그래프 G에서 최단 경로와 길이를 계산합니다. |
| [`single_source_bellman_ford_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford_path.html)(G, source[, ...]) | 가중 그래프에서 소스와 도달 가능한 다른 모든 노드 사이의 최단 경로를 계산합니다. |
| [`single_source_bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_bellman_ford_path_length.html)(G, source) | 가중 그래프에서 소스와 도달 가능한 다른 모든 노드 사이의 최단 경로 길이를 계산합니다. |
| [`all_pairs_bellman_ford_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path.html)(G[, weight]) | 가중 그래프의 모든 노드 사이의 최단 경로를 계산합니다. |
| [`all_pairs_bellman_ford_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_bellman_ford_path_length.html)(G[, weight]) | 가중 그래프의 모든 노드 사이의 최단 경로 길이를 계산합니다. |
| [`bellman_ford_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.bellman_ford_predecessor_and_distance.html)(G, source) | 가중 그래프에서 최단 경로 길이와 최단 경로의 선행 노드를 계산합니다. |
| [`negative_edge_cycle`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.negative_edge_cycle.html)(G[, weight, heuristic]) | G의 어디에든 음의 간선 사이클이 존재하면 True를 반환합니다. |
| [`find_negative_cycle`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.find_negative_cycle.html)(G, source[, weight]) | 총가중치가 음수인 사이클이 존재하면 반환합니다. |
| [`goldberg_radzik`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.goldberg_radzik.html)(G, source[, weight]) | 가중 그래프에서 최단 경로 길이와 최단 경로의 선행 노드를 계산합니다. |
| [`johnson`](generated/networkx.algorithms.shortest_paths.weighted.johnson.md#networkx.algorithms.shortest_paths.weighted.johnson "networkx.algorithms.shortest_paths.weighted.johnson")(G[, weight]) | Johnson의 알고리즘을 사용해 최단 경로를 계산합니다. |

## 밀집 그래프

최단 경로를 위한 Floyd-Warshall 알고리즘입니다.

|  |  |
| --- | --- |
| [`floyd_warshall`](generated/networkx.algorithms.shortest_paths.dense.floyd_warshall.md#networkx.algorithms.shortest_paths.dense.floyd_warshall "networkx.algorithms.shortest_paths.dense.floyd_warshall")(G[, weight]) | Floyd의 알고리즘을 사용해 모든 쌍 최단 경로 길이를 찾습니다. |
| [`floyd_warshall_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_predecessor_and_distance.html)(G[, ...]) | Floyd의 알고리즘을 사용해 모든 쌍 최단 경로 길이를 찾습니다. |
| [`floyd_warshall_numpy`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_numpy.html)(G[, nodelist, weight]) | Floyd의 알고리즘을 사용해 모든 쌍 최단 경로 길이를 찾습니다. |
| [`floyd_warshall_tree`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.floyd_warshall_tree.html)(G[, weight]) | Floyd의 알고리즘을 트리 기반으로 수정한 방법으로 모든 쌍 최단 경로 길이를 찾습니다. |
| [`reconstruct_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.dense.reconstruct_path.html)(source, target, predecessors) | floyd_warshall_predecessor_and_distance가 반환한 선행 노드 딕셔너리를 사용해 소스에서 타깃으로 가는 경로를 재구성합니다. |

## A* 알고리즘

A*(“A star”) 알고리즘을 사용한 최단 경로와 경로 길이입니다.

|  |  |
| --- | --- |
| [`astar_path`](generated/networkx.algorithms.shortest_paths.astar.astar_path.md#networkx.algorithms.shortest_paths.astar.astar_path "networkx.algorithms.shortest_paths.astar.astar_path")(G, source, target[, heuristic, ...]) | A*("A-star") 알고리즘을 사용해 소스와 타깃 사이의 최단 경로에 있는 노드의 리스트를 반환합니다. |
| [`astar_path_length`](generated/networkx.algorithms.shortest_paths.astar.astar_path_length.md#networkx.algorithms.shortest_paths.astar.astar_path_length "networkx.algorithms.shortest_paths.astar.astar_path_length")(G, source, target[, ...]) | A*("A-star") 알고리즘을 사용해 소스와 타깃 사이의 최단 경로 길이를 반환합니다. |

## 다중 타깃 최단 경로 쿼리에 대한 참고 사항

현재 NetworkX는 단일 소스에서 여러 타깃 집합 중 *가장 가까운* 노드까지의 최단 경로를 계산하는 내장 함수를 제공하지 않습니다.

\[\min_{t \in \text{targets}} \mathrm{distance}(s, t)\]

이런 유형의 쿼리는 내비게이션, 시설 입지 선정, 비상 대응 계획 같은 응용에서 유용합니다. 문제를 표준 단일 타깃 쿼리로 변환하는 **센티널 노드 기법**을 사용하면 효율적으로 구현할 수 있습니다.

**참고:** 원래 그래프를 수정하는 것이 바람직하지 않다면 [`Graph.copy`](../classes/generated/networkx.Graph.copy.md#networkx.Graph.copy "networkx.Graph.copy")를 사용해 복제본에서 작업하세요.

## 다중 타깃 쿼리를 위한 센티널 노드 기법

소스 노드 \(s\)에서 여러 타깃 노드 \(\{t_1, t_2, \ldots, t_k\}\) 중 가장 가까운 것까지의 최단 경로를 찾으려면 다음과 같이 합니다.

1. 그래프에 **센티널 노드** \(T\)를 추가합니다.
2. 각 타깃 노드 \(t_i\)를 **비용이 0**인 간선으로 \(T\)에 연결합니다(가중 그래프의 경우).
3. 소스 노드 \(s\)에서 센티널 노드 \(T\)까지 최단 경로 알고리즘을 실행합니다.
4. \(T\) 바로 앞의 경로를 조사해 실제 타깃을 알아냅니다.

이 방법은 데이크스트라 알고리즘과 (비가중 그래프를 위한) 너비 우선 탐색을 포함해 NetworkX가 지원하는 모든 최단 경로 알고리즘에서 동작합니다.

소스 집합의 임의의 노드에서 가장 가까운 타깃까지의 최단 경로를 찾으려는 다중 소스 쿼리에서도 동작합니다. 이 경우 소스 집합에서 센티널 노드까지 다중 소스 최단 경로 알고리즘(예: [`multi_source_dijkstra`](generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra "networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra"))을 실행한 다음, 앞에서와 같이 결과 경로를 조사해 가장 가까운 소스와 타깃을 알아냅니다.

가장 가까운 타깃까지의 실제 거리를 얻으려면 최단 경로 알고리즘이 반환한 결과를 조정해야 할 수 있습니다. **가중 그래프**에서는 추가한 간선의 가중치가 0이므로 **조정이 필요 없습니다**. 하지만 **비가중 그래프**에서는 센티널로 가는 추가 간선이 **거리 1**을 더하므로, 총합에서 **1을 빼야** 가장 가까운 타깃까지의 올바른 거리를 얻을 수 있습니다.

### 예제

센티널 노드를 제자리에서 추가하고 최단 경로 함수를 호출하는 예입니다:

```python
>>> import networkx as nx

>>> # Create a simple path graph: A - B - C - D - E
>>> G = nx.Graph()
>>> G.add_edge('A', 'B', weight=1)
>>> G.add_edge('B', 'C', weight=1)
>>> G.add_edge('C', 'D', weight=1)
>>> G.add_edge('D', 'E', weight=1)

>>> # Suppose we're at source node 'A'
>>> source = 'A'
>>> # And we want the closest of targets 'C', 'D', or 'E'
>>> targets = {'C', 'D', 'E'}

>>> # Add a sentinel node connected to each target with weight 0
>>> sentinel = '_sentinel_'
>>> G.add_node(sentinel)
>>> for target in targets:
>>>     G.add_edge(target, sentinel, weight=0)

>>> # Compute shortest path from source to sentinel
>>> path = nx.shortest_path(
        G,
        source=source,
        target=sentinel,
        weight='weight'
     )
>>> # Compute the true distance
>>> # No adjustment needed because added edges have zero weight
>>> distance = nx.shortest_path_length(
        G,
        source=source,
        target=sentinel,
        weight='weight'
     )

>>> # The real closest target is the node before the sentinel
>>> closest_target = path[-2]

>>> print("Shortest path to closest target:", path[:-1])  # exclude sentinel
>>> print("Closest target:", closest_target)
>>> print("Distance:", distance)
Shortest path to closest target: ['A', 'B', 'C']
Closest target: C
Distance: 2

>>> # Clean up (optional)
>>> G.remove_node(sentinel) # we restore graph
>>> list(G)
['A', 'B', 'C', 'D', 'E']
```

## 함께 보기

- [데이크스트라 알고리즘](shortest_paths/dijkstra.md)
