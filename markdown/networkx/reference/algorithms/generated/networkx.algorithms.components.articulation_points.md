<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.articulation_points.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# articulation_points

**articulation_points(*G*)**
  그래프의 단절점(articulation point, cut vertex)을 산출합니다.

  단절점(articulation point 또는 cut vertex)은 (그 노드에 접한 모든 간선과 함께) 제거하면 그래프의 연결 요소 수가 늘어나는 노드입니다. 단절점이 없는 무향 연결 그래프는 이중 연결 그래프입니다. 단절점은 그래프의 이중 연결 요소 둘 이상에 속합니다.

  관례상 다이애드(dyad, 간선 하나로 이어진 두 노드)는 이중 연결 요소로 간주합니다.

  **매개변수:**
    **G : NetworkX Graph**
      무향 그래프입니다.

  **산출값:**
    **노드**
      그래프의 단절점입니다.

  **예외:**
    **NetworkXNotImplemented**
      입력 그래프가 무향이 아닌 경우.

  더 보기

  **[`is_biconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_biconnected.html)**

  **[`biconnected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.biconnected_components.html)**

  **[`biconnected_component_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.biconnected_component_edges.html)**

  참고 사항

  단절점과 이중 연결 요소를 찾는 알고리즘은 비재귀 깊이 우선 탐색(DFS)으로 구현되어 있으며, 역방향 간선(back edge)이 DFS 트리에서 도달하는 가장 높은 레벨을 추적합니다. 노드 `n`이 단절점일 필요충분조건은, `n`을 루트로 하는 서브트리 중에서 `n`의 어떤 후속 노드에서도 DFS 트리에서 `n`의 선행 노드로 이어지는 역방향 간선이 없는 서브트리가 존재하는 것입니다. 이중 연결 요소의 모든 간선은 단절점 사이에서 연속으로 순회되므로, DFS가 순회한 모든 간선을 추적하면 이중 연결 요소를 얻을 수 있습니다.

  참고 문헌

  [1]

  Hopcroft, J.; Tarjan, R. (1973).
  “Efficient algorithms for graph manipulation”.
  Communications of the ACM 16: 372–378. doi:10.1145/362248.362272

  예제

  ```python
  >>> G = nx.barbell_graph(4, 2)
  >>> nx.is_biconnected(G)
  False
  >>> list(nx.articulation_points(G))
  [6, 5, 4, 3]
  >>> G.add_edge(2, 8)
  >>> nx.is_biconnected(G)
  True
  >>> list(nx.articulation_points(G))
  []
  ```
