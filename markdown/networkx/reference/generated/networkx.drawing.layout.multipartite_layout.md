<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.drawing.layout.multipartite_layout.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# multipartite_layout

**multipartite_layout(*G*, *subset_key='subset'*, *align='vertical'*, *scale=1*, *center=None*, *store_pos_as=None*)**
  노드를 직선의 층으로 배치합니다.

  **매개변수:**
    **G : NetworkX graph or list of nodes**
      G의 모든 노드에 위치를 지정합니다.

    **subset_key : string or dict (default=’subset’)**
      문자열이면 G의 노드 데이터에서 노드 부분 집합을 담은 키입니다. 딕셔너리이면 레이어 번호를 키로 하고 해당 레이어/부분 집합의 노드를 값으로 합니다.

    **align : string (default=’vertical’)**
      노드의 정렬 방향입니다. 수직 또는 수평입니다.

    **scale : number (default: 1)**
      위치의 배율입니다.

    **center : array-like or None**
      레이아웃의 중심이 되는 좌표쌍입니다.

    **store_pos_as : str, default None**
      None이 아니면 각 노드의 위치를 이 문자열을 이름으로 하는 속성으로 그래프에 저장하며, `G.nodes[...][store_pos_as]`로 접근할 수 있습니다. 이때도 함수는 딕셔너리를 반환합니다.

  **반환값:**
    **pos : dict**
      노드를 키로 하는 위치 딕셔너리입니다.

  참고 사항

  이 알고리즘은 현재 2차원에서만 동작하며 간선 교차를 최소화하려고 하지 않습니다.

  네트워크가 완전 다분 그래프일 필요는 없습니다. 노드에 subset_key 데이터가 있기만 하면 해당 레이어에 배치됩니다.

  예제

  ```python
  >>> G = nx.complete_multipartite_graph(28, 16, 10)
  >>> pos = nx.multipartite_layout(G)
  >>> # suppress the returned dict and store on the graph directly
  >>> G = nx.complete_multipartite_graph(28, 16, 10)
  >>> _ = nx.multipartite_layout(G, store_pos_as="pos")
  ```

  또는 딕셔너리를 사용해 레이아웃의 레이어를 제공할 수 있습니다.

  ```python
  >>> G = nx.Graph([(0, 1), (1, 2), (1, 3), (3, 4)])
  >>> layers = {"a": [0], "b": [1], "c": [2, 3], "d": [4]}
  >>> pos = nx.multipartite_layout(G, subset_key=layers)
  ```
