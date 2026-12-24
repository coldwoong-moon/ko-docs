<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.in_degree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# in_degree

**DiGraph.in_degree**
  (node, in_degree) 또는 단일 노드의 in_degree에 대한 InDegreeView입니다.

  노드의 in_degree는 그 노드로 들어오는 간선의 수입니다. 가중 노드 차수는 그 노드에 접한 간선의 간선 가중치 합입니다.

  이 객체는 (node, in_degree)에 대한 반복과 단일 노드의 차수 조회를 제공합니다.

  **매개변수:**
    **nbunch : 단일 노드, 컨테이너 또는 모든 노드(default= 모든 노드)**
      뷰는 이 노드에 접속한 간선만 보고합니다.

    **weight : string or None, optional (default=None)**
      가중치로 사용할 숫자 값을 담은 간선 속성의 이름입니다. None이면 각 간선의 가중치는 1입니다. 차수는 노드에 인접한 간선 가중치의 합입니다.

  **반환값:**
    **단일 노드를 요청한 경우**

    **deg : int**
      노드의 진입 차수입니다.

    **또는 여러 노드를 요청한 경우**

    **nd_iter : iterator**
      이터레이터가 (node, in-degree) 2-튜플을 반환합니다.

  더 보기

  **[`degree`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.DiGraph.degree.html), [`out_degree`](networkx.DiGraph.out_degree.md#networkx.DiGraph.out_degree "networkx.DiGraph.out_degree")**

  예제

  ```python
  >>> G = nx.DiGraph()
  >>> nx.add_path(G, [0, 1, 2, 3])
  >>> G.in_degree(0)  # node 0 with degree 0
  0
  >>> dict(G.in_degree([0, 1, 2]))
  {0: 0, 1: 1, 2: 1}
  ```
