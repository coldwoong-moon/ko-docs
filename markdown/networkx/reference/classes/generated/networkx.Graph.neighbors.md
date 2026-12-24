<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.neighbors.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.neighbors

**Graph.neighbors(*n*)**
  노드 n의 모든 이웃에 대한 이터레이터를 반환합니다.

  `iter(G[n])`와 동일합니다.

  **매개변수:**
    **n : 노드**
      그래프의 노드

  **반환값:**
    **neighbors : iterator**
      노드 n의 모든 이웃에 대한 이터레이터입니다.

  **예외:**
    **NetworkXError**
      노드 n이 그래프에 없는 경우.

  참고 사항

  이웃에 접근하는 다른 방법은 `G.adj[n]` 또는 `G[n]`입니다.

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.add_edge("a", "b", weight=7)
  >>> G["a"]
  AtlasView({'b': {'weight': 7}})
  >>> G = nx.path_graph(4)
  >>> [n for n in G[0]]
  [1]
  ```

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> [n for n in G.neighbors(0)]
  [1]
  ```
