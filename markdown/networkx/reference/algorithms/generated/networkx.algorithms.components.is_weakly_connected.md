<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_weakly_connected.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# is_weakly_connected

**is_weakly_connected(*G*)**
  유향 그래프가 약하게 연결되어 있는지 검사합니다.

  유향 그래프가 약하게 연결되어 있을 필요충분조건은 노드 사이 간선의 방향을 무시했을 때 그래프가 연결되어 있는 것입니다.

  그래프가 강하게 연결되어 있으면(즉, 방향성을 고려해도 그래프가 연결되어 있으면) 정의에 따라 약하게도 연결되어 있습니다.

  **매개변수:**
    **G : NetworkX Graph**
      유향 그래프입니다.

  **반환값:**
    **connected : bool**
      그래프가 약하게 연결되어 있으면 True, 그렇지 않으면 False입니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 무향 그래프인 경우.

  더 보기

  **[`is_strongly_connected`](networkx.algorithms.components.is_strongly_connected.md#networkx.algorithms.components.is_strongly_connected "networkx.algorithms.components.is_strongly_connected")**

  **[`is_semiconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_semiconnected.html)**

  **[`is_connected`](networkx.algorithms.components.is_connected.md#networkx.algorithms.components.is_connected "networkx.algorithms.components.is_connected")**

  **[`is_biconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_biconnected.html)**

  **[`weakly_connected_components`](networkx.algorithms.components.weakly_connected_components.md#networkx.algorithms.components.weakly_connected_components "networkx.algorithms.components.weakly_connected_components")**

  참고 사항

  유향 그래프 전용입니다.

  예제

  ```python
  >>> G = nx.DiGraph([(0, 1), (2, 1)])
  >>> G.add_node(3)
  >>> nx.is_weakly_connected(G)  # node 3 is not connected to the graph
  False
  >>> G.add_edge(2, 3)
  >>> nx.is_weakly_connected(G)
  True
  ```
