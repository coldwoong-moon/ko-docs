<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/shortest_paths/dijkstra.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이크스트라 알고리즘

데이크스트라 알고리즘(Dijkstra’s algorithm)은 간선 가중치가 음이 아닌 가중 그래프에서 단일 소스 노드에서 다른 모든 노드로 가는 최단 경로를 찾는 고전적인 알고리즘입니다. 1956년에 Edsger W. Dijkstra가 고안했으며, 라우팅, 네트워크 최적화, 경로 탐색 문제에 널리 사용됩니다.

데이크스트라 알고리즘은 음이 아닌 간선 가중치에서만 동작하므로, 음의 가중치가 있는 그래프에는 Bellman-Ford나 Johnson의 알고리즘 같은 다른 알고리즘을 사용합니다. 최단 경로 문제의 일반적인 개요는 [최단 경로](../shortest_paths.md)를 참고하세요.

## 문제 정의

가중 그래프 \(G = (V, E)\)와 소스 노드 \(s \in V\)가 주어질 때, 각 간선 \((u, v) \in E\)에 음이 아닌 가중치 \(w(u, v)\)가 있다고 하고, \(s\)에서 모든 노드 \(v \in V\)까지의 최단 경로 거리 \(d(s, v)\)를 계산합니다. 선택적으로 알고리즘이 실제 최단 경로를 만들어 낼 수도 있습니다.

## 알고리즘

데이크스트라 알고리즘은 탐욕적이고 반복적인 알고리즘입니다. 주된 아이디어는 최단 거리가 알려진 노드의 집합을 점진적으로 만들어 가면서, 각 단계에서 임시 거리가 가장 작은 노드를 선택하는 것입니다. 각 단계에서 선택된 노드로 가는 더 짧은 경로는 찾을 수 없으므로, 그 노드의 임시 거리가 최종 거리가 됩니다.

데이크스트라 알고리즘의 핵심 연산은 **간선 완화**(edge relaxation)입니다. 노드가 선택되면 알고리즘은 그 노드에서 나가는 모든 간선을 조사해, 그 노드를 거쳐 이웃 노드에 도달하는 것이 현재 알려진 경로보다 더 짧은 경로가 되는지 확인합니다. 그렇다면 그 이웃의 임시 거리를 업데이트합니다.

간선 완화를 반복하면서 알고리즘은 모든 거리가 확정될 때까지 최단 경로 추정값을 점차 개선합니다. 절차는 아래와 같이 **초기화**, **반복**, **종료**의 세 가지 주요 단계로 요약할 수 있습니다.

**초기화**

1. 소스 노드 \(s\)에 임시 거리 값 \(0\)을 할당합니다(\(dist[s] = 0\)).
2. 선택적으로, 최단 경로를 재구성하기 위해 \(predecessor\) 딕셔너리를 초기화합니다.

이 시점에서 모든 노드는 **방문하지 않은** 것으로 간주되며, 어떤 최단 거리도 **최종**으로 간주되지 않습니다.

**반복**

방문하지 않은 노드가 있는 동안 다음을 수행합니다.

1. 방문하지 않은 노드 중 임시 거리가 가장 작은 노드 \(u\)를 선택합니다.
2. \(u\)를 방문한 것으로 표시합니다. 이것이 그 노드로 가는 최단 경로이므로 방문한 노드는 다시 확인하지 않습니다. \(u\)까지의 거리는 이제 **최종**으로 간주됩니다.
3. **간선 완화**. \(u\)의 각 이웃 \(v\)에 대해 다음을 수행합니다.

   - 대안 거리를 계산합니다: \(alt = dist[u] + w(u, v)\)
   - \(alt < dist[v]\)이면 \(dist[v] = alt\)로 업데이트하고 \(predecessor[v] = u\)로 설정합니다.

**종료**

모든 노드를 방문하면 알고리즘이 종료됩니다. 최종 거리는 소스에서 도달 가능한 모든 노드까지의 최단 경로를 나타냅니다. 각 타깃 노드에서 소스까지 선행 노드 딕셔너리를 거꾸로 따라가면 최단 경로를 재구성할 수 있습니다.

## 예제

다음 가중 그래프를 생각해 봅시다.

```text
     (2)
 A ------- B
 |         |
(1)       (3)
 |         |
 C ------- D
     (1)
```

다음과 같이 `A`에서 모든 노드로 가는 최단 경로를 계산할 수 있습니다.

```python
>>> import networkx as nx
>>> # Create a weighted graph
>>> G = nx.Graph()
>>> edges = [('A', 'B', 2), ('A', 'C', 1), ('B', 'D', 3), ('C', 'D', 1)]
>>> G.add_weighted_edges_from(edges)
>>> distances = nx.single_source_dijkstra_path_length(G, source='A')
>>> print("Shortest distances from A:", distances)
Shortest distances from A: {'A': 0, 'C': 1, 'B': 2, 'D': 2}
```

## 복잡도

데이크스트라 알고리즘의 시간 복잡도는 임시 거리가 가장 작은 노드를 선택하는 데 사용하는 자료 구조에 따라 달라집니다. 단순한 배열을 사용하면 시간 복잡도가 \(O(|V|^2)\)이고, 이진 힙을 사용하면 \(O((|V| + |E|) \log |V|)\)로 줄어듭니다. 피보나치 힙을 사용하면 복잡도가 \(O(|V| \log |V| + |E|)\)로 더 개선됩니다. 알고리즘의 공간 복잡도는 \(O(|V| + |E|)\)이며, 그래프 표현과 거리 및 선행 노드 정보를 저장하는 공간을 포함합니다.

실제로 피보나치 힙은 이진 힙에 비해 상수 오버헤드가 크므로, 점근적 성능이 더 좋은데도 일반적인 문제 크기에서는 더 느릴 수 있습니다. NetworkX의 데이크스트라 알고리즘 구현은 Python에 내장된 이진 힙을 사용합니다.

## 사용할 수 있는 함수

가중 그래프를 위한 최단 경로 알고리즘입니다.

|  |  |
| --- | --- |
| [`dijkstra_predecessor_and_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.dijkstra_predecessor_and_distance.html)(G, source) | 가중 최단 경로 길이와 선행 노드를 계산합니다. |
| [`dijkstra_path`](../generated/networkx.algorithms.shortest_paths.weighted.dijkstra_path.md#networkx.algorithms.shortest_paths.weighted.dijkstra_path "networkx.algorithms.shortest_paths.weighted.dijkstra_path")(G, source, target[, weight]) | G에서 소스에서 타깃으로 가는 가중 최단 경로를 반환합니다. |
| [`dijkstra_path_length`](../generated/networkx.algorithms.shortest_paths.weighted.dijkstra_path_length.md#networkx.algorithms.shortest_paths.weighted.dijkstra_path_length "networkx.algorithms.shortest_paths.weighted.dijkstra_path_length")(G, source, target[, weight]) | G에서 소스에서 타깃까지의 가중 최단 경로 길이를 반환합니다. |
| [`single_source_dijkstra`](../generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.single_source_dijkstra "networkx.algorithms.shortest_paths.weighted.single_source_dijkstra")(G, source[, target, ...]) | 소스 노드로부터의 가중 최단 경로와 길이를 찾습니다. |
| [`single_source_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path.html)(G, source[, ...]) | G에서 소스 노드로부터의 가중 최단 경로를 찾습니다. |
| [`single_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.single_source_dijkstra_path_length.html)(G, source) | G에서 소스 노드로부터의 가중 최단 경로 길이를 찾습니다. |
| [`multi_source_dijkstra`](../generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra.md#networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra "networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra")(G, sources[, target, ...]) | 주어진 소스 노드 집합으로부터의 가중 최단 경로와 길이를 찾습니다. |
| [`multi_source_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra_path.html)(G, sources[, ...]) | G에서 주어진 소스 노드 집합으로부터의 가중 최단 경로를 찾습니다. |
| [`multi_source_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.multi_source_dijkstra_path_length.html)(G, sources) | G에서 주어진 소스 노드 집합으로부터의 가중 최단 경로 길이를 찾습니다. |
| [`all_pairs_dijkstra`](../generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra.md#networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra "networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra")(G[, cutoff, weight]) | 모든 노드 사이의 가중 최단 경로와 길이를 찾습니다. |
| [`all_pairs_dijkstra_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path.html)(G[, cutoff, weight]) | 가중 그래프의 모든 노드 사이의 최단 경로를 계산합니다. |
| [`all_pairs_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path_length.html)(G[, cutoff, ...]) | 가중 그래프의 모든 노드 사이의 최단 경로 길이를 계산합니다. |
| [`bidirectional_dijkstra`](../generated/networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra.md#networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra "networkx.algorithms.shortest_paths.weighted.bidirectional_dijkstra")(G, source, target[, ...]) | 양방향 탐색을 사용한 데이크스트라 최단 경로 알고리즘입니다. |
