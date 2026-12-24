<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.remove_node.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.remove_node

**Graph.remove_node(*n*)**
  노드 n을 제거합니다.

  노드 n과 그 노드에 인접한 모든 간선을 제거합니다. 존재하지 않는 노드를 제거하려고 하면 예외가 발생합니다.

  **매개변수:**
    **n : 노드**
      그래프의 노드

  **예외:**
    **NetworkXError**
      n이 그래프에 없는 경우.

  더 보기

  **[`remove_nodes_from`](networkx.Graph.remove_nodes_from.md#networkx.Graph.remove_nodes_from "networkx.Graph.remove_nodes_from")**

  예제

  ```python
  >>> G = nx.path_graph(3)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> list(G.edges)
  [(0, 1), (1, 2)]
  >>> G.remove_node(1)
  >>> list(G.edges)
  []
  ```
