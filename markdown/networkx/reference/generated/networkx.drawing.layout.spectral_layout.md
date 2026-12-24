<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.spectral_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# spectral_layout

**spectral_layout(*G*, *weight='weight'*, *scale=1*, *center=None*, *dim=2*, *store_pos_as=None*)**
  그래프 라플라시안의 고유벡터를 사용해 노드를 배치합니다.

  정규화되지 않은 라플라시안을 사용하므로, 이 레이아웃은 비율 컷(ratio cut)의 근사인 가능한 노드 클러스터를 보여 줍니다. dim이 차원 수일 때, 위치는 두 번째 고윳값부터 오름차순으로 dim개의 고윳값에 대응하는 고유 벡터 dim개의 요소입니다.

  **매개변수:**
    **G : NetworkX graph or list of nodes**
      G의 모든 노드에 위치를 지정합니다.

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

  참고 사항

  노드를 배치할 때 유향 그래프는 무향 그래프로 간주합니다.

  큰 그래프(노드가 500개 초과)에는 SciPy의 희소 고윳값 솔버(ARPACK)를 사용합니다.

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.path_graph(4)
  >>> pos = nx.spectral_layout(G)
  >>> # suppress the returned dict and store on the graph directly
  >>> _ = nx.spectral_layout(G, store_pos_as="pos")
  >>> pprint(nx.get_node_attributes(G, "pos"))
  {0: array([-1.        ,  0.76536686]),
   1: array([-0.41421356, -0.76536686]),
   2: array([ 0.41421356, -0.76536686]),
   3: array([1.        , 0.76536686])}
  ```
