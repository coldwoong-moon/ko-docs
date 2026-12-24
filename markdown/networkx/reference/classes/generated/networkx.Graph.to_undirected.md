<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.to_undirected.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.to_undirected

**Graph.to_undirected(*as_view=False*)**
  그래프의 무향 사본을 반환합니다.

  **매개변수:**
    **as_view : bool (optional, default=False)**
      True이면 원본 무향 그래프의 뷰를 반환합니다.

  **반환값:**
    **G : Graph/MultiGraph**
      그래프의 깊은 사본입니다.

  더 보기

  **[`Graph`](../graph.md#networkx.Graph "networkx.Graph"), [`copy`](networkx.Graph.copy.md#networkx.Graph.copy "networkx.Graph.copy"), [`add_edge`](networkx.Graph.add_edge.md#networkx.Graph.add_edge "networkx.Graph.add_edge"), [`add_edges_from`](networkx.Graph.add_edges_from.md#networkx.Graph.add_edges_from "networkx.Graph.add_edges_from")**

  참고 사항

  간선, 노드, 그래프 속성의 “깊은 사본(deepcopy)”을 반환하며, 모든 데이터와 참조를 완전히 복사하려고 시도합니다.

  이는 데이터의 얕은 사본을 반환하는 비슷한 `G = nx.DiGraph(D)`와 대조됩니다.

  얕은 복사와 깊은 복사에 관한 자세한 내용은 Python copy 모듈을 참고하세요. <https://docs.python.org/3/library/copy.html>.

  경고: 데이터 구조에 딕셔너리와 비슷한 객체를 사용하도록 DiGraph를 서브클래싱한 경우, 그 변경 사항은 이 메서드가 만드는 Graph로 전달되지 않습니다.

  예제

  ```python
  >>> G = nx.path_graph(2)  # or MultiGraph, etc
  >>> H = G.to_directed()
  >>> list(H.edges)
  [(0, 1), (1, 0)]
  >>> G2 = H.to_undirected()
  >>> list(G2.edges)
  [(0, 1)]
  ```
