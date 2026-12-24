<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.in_edges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# in_edges

**DiGraph.in_edges**
  G.in_edges 또는 G.in_edges()로 얻는, 그래프의 진입 간선에 대한 뷰입니다.

  in_edges(self, nbunch=None, data=False, default=None):

  **매개변수:**
    **nbunch : 단일 노드, 컨테이너 또는 모든 노드(default= 모든 노드)**
      뷰는 이 노드에 접속한 간선만 보고합니다.

    **data : string or bool, optional (default=False)**
      3-튜플 (u, v, ddict[data])로 반환할 간선 속성입니다. True이면 간선 속성 딕셔너리를 3-튜플 (u, v, ddict)로 반환합니다. False이면 2-튜플 (u, v)를 반환합니다.

    **default : 값, optional (default=None)**
      요청한 속성이 없는 간선에 사용할 값입니다. data가 True나 False가 아닐 때만 의미가 있습니다.

  **반환값:**
    **in_edges : InEdgeView 또는 InEdgeDataView**
      간선 속성의 뷰입니다. 보통 간선 튜플 (u, v)나 (u, v, d)를 순회하지만, `edges[u, v]['foo']`처럼 속성을 조회하는 데도 사용할 수 있습니다.

  더 보기

  **[`edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.edges.html)**

  예제

  ```python
  >>> G = nx.DiGraph()
  >>> G.add_edge(1, 2, color="blue")
  >>> G.in_edges()
  InEdgeView([(1, 2)])
  >>> G.in_edges(nbunch=2)
  InEdgeDataView([(1, 2)])
  ```
