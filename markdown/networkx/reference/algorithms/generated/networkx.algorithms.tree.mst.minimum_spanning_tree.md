<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.mst.minimum_spanning_tree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# minimum_spanning_tree

**minimum_spanning_tree(*G*, *weight='weight'*, *algorithm='kruskal'*, *ignore_nan=False*)**
  무향 그래프 `G`의 최소 신장 트리 또는 포레스트를 반환합니다.

  **매개변수:**
    **G : 무향 그래프**
      무향 그래프입니다. `G`가 연결되어 있으면 알고리즘이 신장 트리를 찾습니다. 그렇지 않으면 신장 포리스트를 찾습니다.

    **weight : str**
      간선 가중치에 사용할 데이터 키입니다.

    **algorithm : string**
      최소 신장 트리를 찾을 때 사용할 알고리즘입니다. 유효한 선택지는 ‘kruskal’, ‘prim’, ‘boruvka’입니다. 기본값은 ‘kruskal’입니다.

    **ignore_nan : bool (default: False)**
      간선 가중치로 NaN이 발견되면 보통은 예외가 발생합니다. `ignore_nan is True`이면 예외를 발생시키는 대신 그 간선을 무시합니다.

  **반환값:**
    **G : NetworkX Graph**
      최소 신장 트리 또는 포리스트입니다.

  참고 사항

  Borůvka 알고리즘에서는 각 간선에 weight 속성이 있어야 하며, 각 간선 가중치가 서로 달라야 합니다.

  다른 알고리즘에서는 그래프 간선에 weight 속성이 없으면 기본 가중치 1을 사용합니다.

  최소 또는 최대 가중치가 같은 트리가 둘 이상 있을 수 있습니다. 더 자세한 정의는 `networkx.tree.recognition`을 참고하세요.

  자기 루프가 있는 고립 노드는 간선이 없는 고립 노드로 트리에 포함됩니다.

  예제

  ```python
  >>> G = nx.cycle_graph(4)
  >>> G.add_edge(0, 3, weight=2)
  >>> T = nx.minimum_spanning_tree(G)
  >>> sorted(T.edges(data=True))
  [(0, 1, {}), (1, 2, {}), (2, 3, {})]
  ```
