<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.harmonic_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# harmonic_centrality

**harmonic_centrality(*G*, *nbunch=None*, *distance=None*, *sources=None*)**
  노드의 조화 중심성을 계산합니다.

  노드 `u`의 조화 중심성 [[1]](#r481de30df411-1)은 다른 모든 노드에서 `u`까지의 최단 경로 거리의 역수를 합한 값입니다

  \[C(u) = \sum_{v \neq u} \frac{1}{d(v, u)}\]

  여기서 `d(v, u)`는 `v`와 `u` 사이의 최단 경로 거리입니다.

  `sources`를 인수로 주면, 반환되는 조화 중심성 값은 모든 노드에서 `u`까지가 아니라 `sources`에 지정한 노드에서 `u`까지의 최단 경로 거리의 역수를 합해 계산합니다.

  값이 클수록 중심성이 높다는 점에 유의하세요.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

    **nbunch : 컨테이너 (default: G의 모든 노드)**
      조화 중심성 값을 계산할 노드의 컨테이너입니다.

    **sources : 컨테이너 (default: G의 모든 노드)**
      역수 거리를 계산할 대상 노드 `v`의 컨테이너입니다. `G`에 없는 노드는 조용히 무시됩니다.

    **distance : 간선 속성 키, optional (default=None)**
      최단 경로 계산에서 지정한 간선 속성을 간선 거리로 사용합니다. [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이면 각 간선의 거리는 1입니다.

  **반환값:**
    **nodes : 딕셔너리**
      노드를 키로, 조화 중심성을 값으로 하는 딕셔너리입니다.

  더 보기

  **[`betweenness_centrality`](networkx.algorithms.centrality.betweenness_centrality.md#networkx.algorithms.centrality.betweenness_centrality "networkx.algorithms.centrality.betweenness_centrality"), [`load_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.load_centrality.html), [`eigenvector_centrality`](networkx.algorithms.centrality.eigenvector_centrality.md#networkx.algorithms.centrality.eigenvector_centrality "networkx.algorithms.centrality.eigenvector_centrality")**

  **[`degree_centrality`](networkx.algorithms.centrality.degree_centrality.md#networkx.algorithms.centrality.degree_centrality "networkx.algorithms.centrality.degree_centrality"), [`closeness_centrality`](networkx.algorithms.centrality.closeness_centrality.md#networkx.algorithms.centrality.closeness_centrality "networkx.algorithms.centrality.closeness_centrality")**

  참고 사항

  ‘distance’ 키워드를 간선 속성 키로 설정하면 해당 간선 속성을 간선 가중치로 사용하는 데이크스트라 알고리즘으로 최단 경로 길이를 계산합니다.

  참고 문헌

  [[1](#id1)]

  Boldi, Paolo, and Sebastiano Vigna. “Axioms for centrality.”
  Internet Mathematics 10.3-4 (2014): 222-262.
