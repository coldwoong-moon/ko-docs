<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.condensation.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# condensation

**condensation(*G*, *scc=None*)**
  G의 응축을 반환합니다.

  G의 응축은 각 강한 연결 요소를 하나의 노드로 축약한 그래프입니다.

  **매개변수:**
    **G : NetworkX DiGraph**
      유향 그래프입니다.

    **scc: list or generator (optional, default=None)**
      강한 연결 요소입니다. 제공하는 경우 `scc`의 요소는 `G`의 노드를 분할해야 합니다. 제공하지 않으면 scc=nx.strongly_connected_components(G)로 계산합니다.

  **반환값:**
    **C : NetworkX DiGraph**
      G의 응축 그래프 C입니다. 노드 레이블은 G의 강한 연결 요소 리스트에서 해당 요소의 인덱스에 대응하는 정수입니다. C에는 ‘mapping’이라는 그래프 속성이 있으며, 원래 노드를 그 노드가 속한 C의 노드로 매핑하는 딕셔너리를 담습니다. C의 각 노드에는 ‘members’라는 노드 속성도 있으며, C의 해당 노드가 나타내는 SCC를 이루는 G의 원래 노드 집합을 담습니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 무향 그래프인 경우.

  참고 사항

  모든 강한 연결 요소를 하나의 노드로 축약하면, 그 결과 그래프는 유향 비순환 그래프가 됩니다.

  예제

  바벨 그래프를 사용하여 강하게 연결된 노드 집합 두 개를 서로 다른 두 SCC로 축약합니다.

  ```python
  >>> G = nx.barbell_graph(4, 0)
  >>> G.remove_edge(3, 4)
  >>> G = nx.DiGraph(G)
  >>> H = nx.condensation(G)
  >>> H.nodes.data()
  NodeDataView({0: {'members': {0, 1, 2, 3}}, 1: {'members': {4, 5, 6, 7}}})
  >>> H.graph["mapping"]
  {0: 0, 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 1, 7: 1}
  ```

  완전 그래프를 하나의 SCC로 축약합니다.

  ```python
  >>> G = nx.complete_graph(7, create_using=nx.DiGraph)
  >>> H = nx.condensation(G)
  >>> H.nodes
  NodeView((0,))
  >>> H.nodes.data()
  NodeDataView({0: {'members': {0, 1, 2, 3, 4, 5, 6}}})
  ```
