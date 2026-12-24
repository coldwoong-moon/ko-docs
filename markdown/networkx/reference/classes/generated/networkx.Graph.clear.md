<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.clear.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.clear

**Graph.clear()**
  그래프에서 모든 노드와 간선을 제거합니다.

  이름과 모든 그래프, 노드, 간선 속성도 제거합니다.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.clear()
  >>> list(G.nodes)
  []
  >>> list(G.edges)
  []
  ```
