<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_connected.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# is_connected

**is_connected(*G*)**
  그래프가 연결되어 있으면 True, 아니면 False를 반환합니다.

  서로 다른 모든 노드 쌍에 대해 두 노드 사이에 경로가 있으면 그래프는 연결되어 있습니다. 그러한 경로가 없는 노드 쌍이 있으면 그래프는 연결되어 있지 않습니다(“비연결”이라고도 합니다).

  노드가 하나이고 간선이 없는 그래프는 연결되어 있습니다. 널 그래프(노드가 없는 그래프)의 연결성은 정의되지 않습니다.

  **매개변수:**
    **G : NetworkX Graph**
      무향 그래프입니다.

  **반환값:**
    **connected : bool**
      그래프가 연결되어 있으면 True, 그렇지 않으면 False입니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 유향 그래프인 경우.

  더 보기

  **[`is_strongly_connected`](networkx.algorithms.components.is_strongly_connected.md#networkx.algorithms.components.is_strongly_connected "networkx.algorithms.components.is_strongly_connected")**

  **[`is_weakly_connected`](networkx.algorithms.components.is_weakly_connected.md#networkx.algorithms.components.is_weakly_connected "networkx.algorithms.components.is_weakly_connected")**

  **[`is_semiconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_semiconnected.html)**

  **[`is_biconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_biconnected.html)**

  **[`connected_components`](networkx.algorithms.components.connected_components.md#networkx.algorithms.components.connected_components "networkx.algorithms.components.connected_components")**

  참고 사항

  이 함수는 무향 그래프에만 사용할 수 있습니다. 유향 그래프에는 [`is_strongly_connected()`](networkx.algorithms.components.is_strongly_connected.md#networkx.algorithms.components.is_strongly_connected "networkx.algorithms.components.is_strongly_connected")나 [`is_weakly_connected()`](networkx.algorithms.components.is_weakly_connected.md#networkx.algorithms.components.is_weakly_connected "networkx.algorithms.components.is_weakly_connected")를 사용하세요.

  이 알고리즘은 너비 우선 탐색(BFS) 순회를 기반으로 하며 시간 복잡도는 \(O(n + m)\)입니다. 여기서 \(n\)은 그래프의 노드 수, \(m\)은 간선 수입니다.

  예제

  ```python
  >>> G = nx.path_graph(4)
  >>> print(nx.is_connected(G))
  True
  ```
