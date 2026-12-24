<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.connected_components.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# connected_components

**connected_components(*G*)**
  연결 요소를 생성합니다.

  무향 그래프의 연결 요소는 그래프를 서로소인 노드 집합들로 분할합니다. 각 집합은 그래프 `G`의 부분 그래프를 유도하며, 이 부분 그래프는 연결되어 있고 더 큰 연결 부분 그래프에 포함되지 않습니다.

  서로 다른 모든 노드 쌍에 대해 두 노드 사이에 경로가 있으면 그래프는 연결되어 있습니다([`is_connected()`](networkx.algorithms.components.is_connected.md#networkx.algorithms.components.is_connected "networkx.algorithms.components.is_connected")). 그러한 경로가 없는 노드 쌍이 있으면 그래프는 연결되어 있지 않습니다(“비연결”이라고도 합니다).

  노드가 하나이고 간선이 없는 그래프는 연결되어 있습니다. 널 그래프(노드가 없는 그래프)의 연결성은 정의되지 않습니다.

  **매개변수:**
    **G : NetworkX graph**
      무향 그래프입니다.

  **산출값:**
    **comp : set**
      그래프의 한 연결 요소에 속한 노드의 집합입니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 유향 그래프인 경우.

  더 보기

  **[`number_connected_components`](networkx.algorithms.components.number_connected_components.md#networkx.algorithms.components.number_connected_components "networkx.algorithms.components.number_connected_components")**

  **[`is_connected`](networkx.algorithms.components.is_connected.md#networkx.algorithms.components.is_connected "networkx.algorithms.components.is_connected")**

  **[`number_weakly_connected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.number_weakly_connected_components.html)**

  **[`number_strongly_connected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.number_strongly_connected_components.html)**

  참고 사항

  이 함수는 무향 그래프에만 사용할 수 있습니다. 유향 그래프에는 [`strongly_connected_components()`](networkx.algorithms.components.strongly_connected_components.md#networkx.algorithms.components.strongly_connected_components "networkx.algorithms.components.strongly_connected_components")나 [`weakly_connected_components()`](networkx.algorithms.components.weakly_connected_components.md#networkx.algorithms.components.weakly_connected_components "networkx.algorithms.components.weakly_connected_components")를 사용하세요.

  이 알고리즘은 너비 우선 탐색(BFS) 순회를 기반으로 하며 시간 복잡도는 \(O(n + m)\)입니다. 여기서 \(n\)은 그래프의 노드 수, \(m\)은 간선 수입니다.

  예제

  연결 요소를 큰 것부터 정렬한 리스트를 생성합니다.

  ```python
  >>> G = nx.path_graph(4)
  >>> nx.add_path(G, [10, 11, 12])
  >>> [len(c) for c in sorted(nx.connected_components(G), key=len, reverse=True)]
  [4, 3]
  ```

  가장 큰 연결 요소만 필요하다면 정렬하는 대신 max를 사용하는 것이 더 효율적입니다.

  ```python
  >>> largest_cc = max(nx.connected_components(G), key=len)
  ```

  각 요소의 유도 부분 그래프를 만들려면 다음을 사용합니다.

  ```python
  >>> S = [G.subgraph(c).copy() for c in nx.connected_components(G)]
  ```
