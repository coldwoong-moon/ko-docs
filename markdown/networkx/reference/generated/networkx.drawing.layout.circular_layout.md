<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.circular_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# circular_layout

**circular_layout(*G*, *scale=1*, *center=None*, *dim=2*, *store_pos_as=None*)**
  노드를 원 위에 배치합니다.

  **매개변수:**
    **G : NetworkX graph or list of nodes**
      G의 모든 노드에 위치를 지정합니다.

    **scale : number (default: 1)**
      위치의 배율입니다.

    **center : array-like or None**
      레이아웃의 중심이 되는 좌표쌍입니다.

    **dim : int**
      레이아웃의 차원입니다. dim>2이면 반환되는 위치에서 나머지 차원은 0으로 설정됩니다. dim<2이면 ValueError가 발생합니다.

    **store_pos_as : str, default None**
      None이 아니면 각 노드의 위치를 이 문자열을 이름으로 하는 속성으로 그래프에 저장하며, `G.nodes[...][store_pos_as]`로 접근할 수 있습니다. 이때도 함수는 딕셔너리를 반환합니다.

  **반환값:**
    **pos : dict**
      노드를 키로 하는 위치 딕셔너리

  **예외:**
    **ValueError**
      dim < 2인 경우.

  참고 사항

  이 알고리즘은 현재 2차원에서만 동작하며 간선 교차를 최소화하려고 하지 않습니다.

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.path_graph(4)
  >>> pos = nx.circular_layout(G)
  >>> # suppress the returned dict and store on the graph directly
  >>> _ = nx.circular_layout(G, store_pos_as="pos")
  >>> pprint(nx.get_node_attributes(G, "pos"))
  {0: array([9.99999986e-01, 2.18556937e-08]),
   1: array([-3.57647606e-08,  1.00000000e+00]),
   2: array([-9.9999997e-01, -6.5567081e-08]),
   3: array([ 1.98715071e-08, -9.99999956e-01])}
  ```
