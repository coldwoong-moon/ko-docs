<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.remove_edge.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.remove_edge

**Graph.remove_edge(*u*, *v*)**
  u와 v 사이의 간선을 제거합니다.

  **매개변수:**
    **u, v : nodes**
      노드 u와 v 사이의 간선을 제거합니다.

  **예외:**
    **NetworkXError**
      u와 v 사이에 간선이 없는 경우.

  더 보기

  **[`remove_edges_from`](networkx.Graph.remove_edges_from.md#networkx.Graph.remove_edges_from "networkx.Graph.remove_edges_from")**
    간선 컬렉션을 제거합니다.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, etc
  >>> G.remove_edge(0, 1)
  >>> e = (1, 2)
  >>> G.remove_edge(*e)  # unpacks e from an edge tuple
  >>> e = (2, 3, {"weight": 7})  # an edge with attribute data
  >>> G.remove_edge(*e[:2])  # select first part of edge tuple
  ```
