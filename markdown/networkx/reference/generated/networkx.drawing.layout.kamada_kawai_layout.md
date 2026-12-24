<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.kamada_kawai_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# kamada_kawai_layout

**kamada_kawai_layout(*G*, *dist=None*, *pos=None*, *weight='weight'*, *scale=1*, *center=None*, *dim=2*, *store_pos_as=None*)**
  Kamada-Kawai 경로 길이 비용 함수를 사용해 노드를 배치합니다.

  **매개변수:**
    **G : NetworkX graph or list of nodes**
      G의 모든 노드에 위치를 지정합니다.

    **dist : dict (default=None)**
      출발 노드와 도착 노드로 인덱싱되는, 노드 간 최적 거리를 담은 2단계 딕셔너리입니다. None이면 shortest_path_length()를 사용해 거리를 계산합니다.

    **pos : dict or None optional (default=None)**
      노드의 초기 위치로, 노드를 키로 하고 좌표 리스트나 튜플을 값으로 하는 딕셔너리입니다. None이면 dim >= 2일 때는 circular_layout()을, dim == 1일 때는 선형 레이아웃을 사용합니다.

    **weight : string or None optional (default=’weight’)**
      간선 가중치로 사용할 숫자 값을 담은 간선 속성입니다. None이면 모든 간선의 가중치가 1입니다.

    **scale : number (default: 1)**
      위치의 배율입니다.

    **center : array-like or None**
      레이아웃의 중심이 되는 좌표쌍입니다.

    **dim : int**
      레이아웃의 차원입니다.

    **store_pos_as : str, default None**
      None이 아니면 각 노드의 위치를 이 문자열을 이름으로 하는 속성으로 그래프에 저장하며, `G.nodes[...][store_pos_as]`로 접근할 수 있습니다. 이때도 함수는 딕셔너리를 반환합니다.

  **반환값:**
    **pos : dict**
      노드를 키로 하는 위치 딕셔너리

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.path_graph(4)
  >>> pos = nx.kamada_kawai_layout(G)
  >>> # suppress the returned dict and store on the graph directly
  >>> _ = nx.kamada_kawai_layout(G, store_pos_as="pos")
  >>> pprint(nx.get_node_attributes(G, "pos"))
  {0: array([0.99996577, 0.99366857]),
   1: array([0.32913544, 0.33543827]),
   2: array([-0.33544334, -0.32910684]),
   3: array([-0.99365787, -1.        ])}
  ```
