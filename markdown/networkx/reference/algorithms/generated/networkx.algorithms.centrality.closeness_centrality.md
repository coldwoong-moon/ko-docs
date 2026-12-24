<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.closeness_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# closeness_centrality

**closeness_centrality(*G*, *u=None*, *distance=None*, *wf_improved=True*, *, *sp=None*)**
  노드의 근접 중심성을 계산합니다.

  노드 `u`의 근접 중심성 [[1]](#r705f8783eea0-1)은 도달 가능한 모든 `n-1`개 노드에 대한 `u`까지의 평균 최단 경로 거리의 역수입니다.

  \[C(u) = \frac{n - 1}{\sum_{v=1}^{n-1} d(v, u)},\]

  여기서 `d(v, u)`는 `v`와 `u` 사이의 최단 경로 거리이고, `n-1`은 `u`에서 도달할 수 있는 노드의 수입니다. 유향 그래프에서 근접 거리 함수는 `u`로 들어오는 거리를 계산한다는 점에 유의하세요. 나가는 거리를 사용하려면 `G.reverse()`에 적용하세요.

  근접도 값이 클수록 중심성이 높다는 점에 유의하세요.

  Wasserman과 Faust는 연결 요소가 둘 이상인 그래프를 위한 개선된 공식을 제안합니다. 그 결과는 도달 가능한 행위자로부터의 “평균 거리에 대한, 그룹에서 도달 가능한 행위자 비율의 비”입니다 [[2]](#r705f8783eea0-2). 이 배율 인자가 거꾸로 되었다고 생각할 수도 있지만 그렇지 않습니다. 이대로라면 작은 요소의 노드가 더 작은 근접도 값을 받습니다. `N`이 그래프의 노드 수를 나타낸다고 하면 다음과 같습니다.

  \[C_{WF}(u) = \frac{n-1}{N-1} \frac{n - 1}{\sum_{v=1}^{n-1} d(v, u)},\]

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **u : node, optional**
      노드 u의 값만 반환합니다

    **distance : 간선 속성 키, optional (default=None)**
      최단 경로 계산에서 지정한 간선 속성을 간선 거리로 사용합니다. [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")(기본값)이면 모든 간선의 거리가 1입니다. 간선 속성이 없으면 거리 1이 할당됩니다. 간선에 주어진 속성이 있는지 확인하는 검사는 수행하지 않는다는 점에 유의하세요.

    **wf_improved : bool, optional (default=True)**
      True이면 도달 가능한 노드의 비율로 크기를 조정합니다. 그러면 Wasserman과 Faust의 개선된 공식이 됩니다. 요소가 하나인 그래프에서는 원래 공식과 같습니다.

    **sp : dict of dicts, optional**
      딕셔너리의 딕셔너리로 나타낸 모든 쌍 최단 경로 길이입니다. sp[i][j]는 소스 i에서 타깃 j까지의 최단 경로 길이입니다. 미리 계산한 최단 경로 정보를 제공해 계산 속도를 높일 수 있습니다. 최단 경로를 이미 계산했거나 나중에 계산해야 한다면 이 함수 안에서 계산하는 것을 피할 수 있습니다. 이 함수는 `sp`가 networkx의 해당 함수가 만드는 것과 같은, 모든 쌍 최단 경로에 대한 올바른 딕셔너리의 딕셔너리라고 가정합니다. `sp`를 설정하면 `distance` 인수는 무시됩니다.

  **반환값:**
    **nodes : 딕셔너리**
      노드를 키로, 근접 중심성을 값으로 하는 딕셔너리입니다.

  더 보기

  **[`betweenness_centrality`](networkx.algorithms.centrality.betweenness_centrality.md#networkx.algorithms.centrality.betweenness_centrality "networkx.algorithms.centrality.betweenness_centrality"), [`load_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.load_centrality.html), [`eigenvector_centrality`](networkx.algorithms.centrality.eigenvector_centrality.md#networkx.algorithms.centrality.eigenvector_centrality "networkx.algorithms.centrality.eigenvector_centrality")**

  **[`degree_centrality`](networkx.algorithms.centrality.degree_centrality.md#networkx.algorithms.centrality.degree_centrality "networkx.algorithms.centrality.degree_centrality"), [`incremental_closeness_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.incremental_closeness_centrality.html)**

  **[`all_pairs_shortest_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.html), [`all_pairs_dijkstra_path_length`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path_length.html)**

  참고 사항

  근접 중심성은 `(n-1)/(|G|-1)`로 정규화됩니다. 여기서 `n`은 해당 노드를 포함하는 그래프의 연결된 부분에 있는 노드의 수입니다. 그래프가 완전히 연결되어 있지 않으면 이 알고리즘은 연결된 각 부분의 근접 중심성을 따로 계산하고 그 부분의 크기로 조정합니다.

  ‘distance’ 키워드를 간선 속성 키로 설정하면 해당 간선 속성을 간선 가중치로 사용하는 데이크스트라 알고리즘으로 최단 경로 길이를 계산합니다.

  근접 중심성은 노드에서 나가는 거리가 아니라 노드로 *들어오는* 거리를 사용합니다. 나가는 거리를 사용하려면 함수를 `G.reverse()`에 적용하세요

  NetworkX 2.2 이하에서는 버그 때문에 데이크스트라 알고리즘이 들어오는 거리가 아니라 나가는 거리를 사용했습니다. ‘distance’ 키워드와 DiGraph를 사용하면 v2.2와 v2.3 사이에 결과가 달라집니다.

  참고 문헌

  [[1](#id1)]

  Linton C. Freeman: Centrality in networks: I.
  Conceptual clarification. Social Networks 1:215-239, 1979.
  <https://doi.org/10.1016/0378-8733(78)90021-7>

  [[2](#id2)]

  pg. 201 of Wasserman, S. and Faust, K.,
  Social Network Analysis: Methods and Applications, 1994,
  Cambridge University Press.

  예제

  ```python
  >>> G = nx.Graph([(0, 1), (0, 2), (0, 3), (1, 2), (1, 3)])
  >>> nx.closeness_centrality(G)
  {0: 1.0, 1: 1.0, 2: 0.75, 3: 0.75}
  ```
