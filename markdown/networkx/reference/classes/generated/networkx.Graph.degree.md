<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.degree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# degree

**Graph.degree**
  G.degree 또는 G.degree()로 얻는 Graph의 DegreeView입니다.

  노드 차수는 노드에 인접한 간선의 수입니다. 가중 노드 차수는 그 노드에 접한 간선의 간선 가중치 합입니다.

  이 객체는 (node, degree)에 대한 이터레이터와 단일 노드의 차수 조회를 제공합니다.

  **매개변수:**
    **nbunch : 단일 노드, 컨테이너 또는 모든 노드(default= 모든 노드)**
      뷰는 이 노드에 접속한 간선만 보고합니다.

    **weight : string or None, optional (default=None)**
      가중치로 사용할 숫자 값을 담은 간선 속성의 이름입니다. None이면 각 간선의 가중치는 1입니다. 차수는 노드에 인접한 간선 가중치의 합입니다.

  **반환값:**
    **DegreeView 또는 int**
      여러 노드를 요청하면(기본값) 노드를 차수에 매핑하는 [`DegreeView`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.classes.reportviews.DegreeView.html)를 반환합니다. 단일 노드를 요청하면 그 노드의 차수를 정수로 반환합니다.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.degree[0]  # node 0 has degree 1
  1
  >>> dict(G.degree([0, 1, 2]))
  {0: 1, 1: 2, 2: 2}
  ```
