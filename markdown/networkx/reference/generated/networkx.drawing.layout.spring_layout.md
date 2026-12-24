<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.spring_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# spring_layout

**spring_layout(*G*, *k=None*, *pos=None*, *fixed=None*, *iterations=50*, *threshold=0.0001*, *weight='weight'*, *scale=1*, *center=None*, *dim=2*, *seed=None*, *store_pos_as=None*, *, *method='auto'*, *gravity=1.0*)**
  Fruchterman-Reingold 힘 기반 알고리즘을 사용해 노드를 배치합니다.

  이 알고리즘은 간선을 노드들을 가까이 붙잡아 두는 용수철로 취급하고, 노드는 서로 밀어내는 물체로 취급하여(반중력이라고도 합니다) 네트워크의 힘 기반(force-directed) 표현을 시뮬레이션합니다. 시뮬레이션은 위치가 평형에 가까워질 때까지 계속됩니다.

  몇 가지 값은 코드에 고정되어 있습니다. 노드 간 최소 거리(0.01)와, 노드가 멀리 날아가지 않도록 하는 “온도” 0.1입니다. 시뮬레이션 중에는 `k`가 노드 간 거리를 정하는 데 도움을 주지만, 크기와 위치는 시뮬레이션이 끝날 때 크기 재조정이 이루어진 뒤 `scale`과 [`center`](../algorithms/generated/networkx.algorithms.distance_measures.center.md)가 결정합니다.

  일부 노드를 고정하면 시뮬레이션에서 그 노드는 움직이지 않습니다. 또한 시뮬레이션이 끝날 때의 크기 재조정 기능도 꺼집니다. 아울러 `scale`을 [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")으로 설정해도 크기 재조정이 꺼집니다.

  **매개변수:**
    **G : NetworkX graph or list of nodes**
      G의 모든 노드에 위치를 지정합니다.

    **k : float (default=None)**
      노드 간 최적 거리입니다. None이면 거리는 1/sqrt(n)으로 설정되며, 여기서 n은 노드 수입니다. 노드를 더 멀리 떨어뜨리려면 이 값을 늘리세요.

    **pos : dict or None optional (default=None)**
      노드의 초기 위치로, 노드를 키로 하고 좌표 리스트나 튜플을 값으로 하는 딕셔너리입니다. None이면 임의의 초기 위치를 사용합니다.

    **fixed : list or None optional (default=None)**
      초기 위치에 고정해 둘 노드입니다. `G.nodes`에 없는 노드는 무시됩니다. `fixed`를 지정하고 `pos`를 지정하지 않으면 ValueError가 발생합니다.

    **iterations : int optional (default=50)**
      수행할 최대 반복 횟수입니다.

    **threshold: float optional (default = 1e-4)**
      노드 위치 변화의 상대 오차에 대한 임계값입니다. 오차가 이 임계값보다 작으면 반복을 멈춥니다.

    **weight : string or None optional (default=’weight’)**
      간선 가중치로 사용할 숫자 값을 담은 간선 속성입니다. 값이 클수록 끌어당기는 힘이 강합니다. None이면 모든 간선의 가중치가 1입니다.

    **scale : number or None (default: 1)**
      위치의 크기 조정 계수입니다. `fixed is None`이 아니면 사용하지 않습니다. scale이 None이면 크기 재조정을 하지 않습니다.

    **center : array-like or None**
      레이아웃의 중심으로 삼을 좌표 쌍입니다. `fixed is None`이 아니면 사용하지 않습니다.

    **dim : int**
      레이아웃의 차원입니다.

    **seed : int, RandomState instance or None optional (default=None)**
      알고리즘의 초기 위치에만 사용합니다. 결정론적인 노드 레이아웃을 얻으려면 난수 상태를 설정하세요. int이면 `seed`는 난수 생성기가 사용하는 시드이고, numpy.random.RandomState 인스턴스이면 `seed`가 곧 난수 생성기이며, None이면 numpy.random이 사용하는 RandomState 인스턴스가 난수 생성기가 됩니다.

    **store_pos_as : str, default None**
      None이 아니면 각 노드의 위치를 이 문자열을 이름으로 하는 속성으로 그래프에 저장하며, `G.nodes[...][store_pos_as]`로 접근할 수 있습니다. 이때도 함수는 딕셔너리를 반환합니다.

    **method : str optional (default=’auto’)**
      레이아웃을 계산하는 방법입니다. ‘force’이면 힘 기반의 Fruchterman-Reingold 알고리즘 [[1]](#rca48d0a3b42e-1)을 사용합니다. ‘energy’이면 간선 가중치의 절댓값과 각 연결 요소에 작용하는 중력을 사용하는 에너지 기반 최적화 알고리즘 [[2]](#rca48d0a3b42e-2)을 사용합니다. ‘auto’이면 `len(G) < 500`일 때는 ‘force’를, 그 외에는 ‘energy’를 사용합니다.

    **gravity: float optional (default=1.0)**
      method=’energy’일 때만 사용합니다. 연결 요소마다 작용하는 중력의 양수 계수입니다.

  **반환값:**
    **pos : dict**
      노드를 키로 하는 위치 딕셔너리

  참고 문헌

  [[1](#id1)]

  Fruchterman, Thomas MJ, and Edward M. Reingold.
  “Graph drawing by force-directed placement.”
  Software: Practice and experience 21, no. 11 (1991): 1129-1164.
  <http://dx.doi.org/10.1002/spe.4380211102>

  [[2](#id2)]

  Hamaguchi, Hiroki, Naoki Marumo, and Akiko Takeda.
  “Initial Placement for Fruchterman–Reingold Force Model With Coordinate Newton Direction.”
  arXiv preprint arXiv:2412.20317 (2024).
  https://arxiv.org/abs/2412.20317

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.path_graph(4)
  >>> pos = nx.spring_layout(G)
  >>> # suppress the returned dict and store on the graph directly
  >>> _ = nx.spring_layout(G, seed=123, store_pos_as="pos")
  >>> pprint(nx.get_node_attributes(G, "pos"))
  {0: array([-0.61495802, -1.        ]),
   1: array([-0.21789544, -0.35432583]),
   2: array([0.21847843, 0.35527369]),
   3: array([0.61437502, 0.99905215])}
  ```

  # 더 길지만 동등한 함수 이름을 사용한 같은 예 >>> pos = nx.fruchterman_reingold_layout(G)
