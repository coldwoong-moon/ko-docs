<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.out_edges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# out_edges

**DiGraph.out_edges**
  G.edges 또는 G.edges()로 얻는 DiGraph의 OutEdgeView입니다.

  edges(self, nbunch=None, data=False, default=None)

  OutEdgeView는 간선 튜플에 대한 집합과 비슷한 연산과 간선 속성 조회를 제공합니다. 호출하면 간선 속성에 대한 접근을 제어할 수 있는 EdgeDataView 객체도 제공합니다(단, 집합과 비슷한 연산은 제공하지 않습니다). 따라서 `G.edges[u, v]['color']`는 간선 `(u, v)`의 color 속성 값을 제공하고, `for (u, v, c) in G.edges.data('color', default='red'):`는 모든 간선을 반복하면서 color 속성을 생성하며, color 속성이 없으면 기본값 `'red'`를 생성합니다.

  **매개변수:**
    **nbunch : 단일 노드, 컨테이너 또는 모든 노드(default= 모든 노드)**
      뷰는 이 노드들에서 나가는 간선만 보고합니다.

    **data : string or bool, optional (default=False)**
      3-튜플 (u, v, ddict[data])로 반환할 간선 속성입니다. True이면 간선 속성 딕셔너리를 3-튜플 (u, v, ddict)로 반환합니다. False이면 2-튜플 (u, v)를 반환합니다.

    **default : 값, optional (default=None)**
      요청한 속성이 없는 간선에 사용할 값입니다. data가 True나 False가 아닐 때만 의미가 있습니다.

  **반환값:**
    **edges : OutEdgeView**
      간선 속성의 뷰입니다. 보통 간선 튜플 (u, v)나 (u, v, d)를 순회하지만, `edges[u, v]['foo']`처럼 속성을 조회하는 데도 사용할 수 있습니다.

  더 보기

  **[`in_edges`](networkx.DiGraph.in_edges.md#networkx.DiGraph.in_edges "networkx.DiGraph.in_edges"), [`out_edges`](#networkx.DiGraph.out_edges "networkx.DiGraph.out_edges")**

  참고 사항

  nbunch의 노드 중 그래프에 없는 노드는 (조용히) 무시됩니다. 유향 그래프에서는 나가는 간선을 반환합니다.

  예제

  ```python
  >>> G = nx.DiGraph()  # or MultiDiGraph, etc
  >>> nx.add_path(G, [0, 1, 2])
  >>> G.add_edge(2, 3, weight=5)
  >>> [e for e in G.edges]
  [(0, 1), (1, 2), (2, 3)]
  >>> G.edges.data()  # default data is {} (empty dict)
  OutEdgeDataView([(0, 1, {}), (1, 2, {}), (2, 3, {'weight': 5})])
  >>> G.edges.data("weight", default=1)
  OutEdgeDataView([(0, 1, 1), (1, 2, 1), (2, 3, 5)])
  >>> G.edges([0, 2])  # only edges originating from these nodes
  OutEdgeDataView([(0, 1), (2, 3)])
  >>> G.edges(0)  # only edges from node 0
  OutEdgeDataView([(0, 1)])
  ```
