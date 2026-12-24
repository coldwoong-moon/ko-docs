<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.leiden.leiden_communities.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# leiden_communities

**leiden_communities(*G*, *, *weight='weight'*, *resolution=1.0*, *max_level=None*, *seed=None*, *metric='cpm'*, *theta=0.01*)**
  `G`의 가장 좋은 노드 커뮤니티를 반환합니다.

  이 함수는 Leiden 커뮤니티 탐지 알고리즘 [[1]](#r37c8f65bb0ea-1)을 사용해 지표 최적화를 바탕으로 커뮤니티 구조를 추정합니다. 지표는 모듈성 또는 상수 Potts 모델(Constant Potts Model, CPM)일 수 있습니다. Louvain과 달리 Leiden은 커뮤니티가 잘 연결되도록 보장합니다. 이 두 지표를 계산하는 함수는 [`modularity()`](networkx.algorithms.community.quality.modularity.md#networkx.algorithms.community.quality.modularity "networkx.algorithms.community.quality.modularity")와 [`constant_potts_model`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.constant_potts_model.html)입니다

  이 알고리즘은 3단계로 동작합니다. 첫 번째 단계에서는 모든 노드가 단일 노드인 분할과 모든 노드를 무작위로 섞은 큐에서 시작해, 큐의 각 노드를 순서대로 고려하고 지표 값을 가장 많이 높이는 현재 커뮤니티로 옮깁니다. 노드는 현재 커뮤니티에 머무를 수도 있습니다. 노드가 옮겨지면, 옮겨진 노드의 이웃 중 현재 큐에 없는 모든 이웃을 큐의 끝에 추가해 차례로 이동을 고려합니다. 첫 번째 단계는 큐가 빌 때까지 계속되며, 그 결과로 노드 분할 \(P\)를 얻습니다.

  두 번째 단계에서는 \(P\)를 세분화해 \(P_{refined}\)를 얻습니다. \(P\)의 각 커뮤니티를 따로 고려해 첫 번째 단계와 매우 비슷한 방법으로 하위 커뮤니티로 나눕니다. 단일 노드로 이루어진 하위 분할과 무작위 순서의 큐에서 시작해, 두 하위 커뮤니티가 모두 충분히 잘 연결되어 있을 때만 병합합니다. 이는 간선 가중치에 기반하고 매개변수 `theta`로 제어하는 분포를 사용해 무작위로 결정됩니다. 병합의 결과로 \(P\)의 커뮤니티가 나뉘거나 세분화되어, \(P_{refined}\)의 각 집합은 \(P\)의 한 커뮤니티의 부분 집합이 됩니다. 따라서 \(P\)의 각 커뮤니티는 \(P_{refined}\)에 속한 하위 커뮤니티의 커뮤니티를 나타내기도 합니다.

  세 번째 단계에서는 커뮤니티 연결의 집계 네트워크를 만듭니다. \(P_{refined}\)의 커뮤니티가 새 네트워크의 노드 역할을 합니다. 한 커뮤니티에 속한 노드가 다른 커뮤니티의 노드와 연결되어 있으면 두 커뮤니티 사이에 간선이 존재합니다. 이러한 각 간선의 가중치는 두 분할에 속한 노드 사이의 원래 그래프 간선 가중치의 합입니다. 새 네트워크의 초기 분할은 \(P\)를 통해 제공되며, \(P\)의 각 커뮤니티의 하위 커뮤니티를 새 네트워크의 집계 커뮤니티로 합쳐서 만듭니다. \(P_{refined}\)의 각 하위 커뮤니티는 \(P\)의 한 커뮤니티의 부분 집합이므로 새 네트워크에서 한 커뮤니티에 속합니다.

  3단계의 결과는 원래 네트워크의 새 분할을 나타내는 새 네트워크(집계 수준)입니다. 3단계를 다시 적용해 지표 값이 더 높은, 더 큰 집계를 만들 수 있습니다. 각 수준에서 네트워크는 노드와 간선이 줄어 더 작아지므로 수렴이 보장됩니다. 이 세 단계는 이득이 없거나 `max_level`번 적용할 때까지 반복해서 적용됩니다.

  **매개변수:**
    **G : NetworkX graph**

    **weight : string or None, optional (default=”weight”)**
      가중치로 사용할 수치 값을 담은 간선 속성의 이름입니다. None이면 각 간선의 가중치는 1입니다.

    **metric : {“cpm”, “modularity”}, default=”cpm”**
      알고리즘이 최적화하는 분할 품질 지표의 이름입니다. 허용되는 이름은 “cpm”과 “modularity”이며, 각각 상수 Potts 모델과 모듈성을 뜻합니다. 자세한 내용은 [`modularity()`](networkx.algorithms.community.quality.modularity.md#networkx.algorithms.community.quality.modularity "networkx.algorithms.community.quality.modularity")와 [`constant_potts_model`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.constant_potts_model.html) 함수를 참고하세요.

    **resolution : float, optional (default=1)**
      해상도는 만들어지는 커뮤니티의 거친 정도를 나타내는 양수여야 합니다. 해상도가 낮으면 더 큰 커뮤니티가 만들어집니다. 더 작은 하위 커뮤니티를 보려면 더 높은 해상도를 사용하세요.

    **max_level : int or None, optional (default=None)**
      계산할 최대 수준 수(알고리즘의 단계 수)입니다. 양의 정수이거나, 지표가 더 이상 높아지지 않을 때까지 과정을 다시 적용함을 나타내는 None이어야 합니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지표입니다. [무작위성](../../randomness.md#randomness)을 참고하세요.

    **theta : float (default=0.01)**
      알고리즘의 두 번째 단계인 _refine_partition 단계에서 무작위성의 정도를 결정하는 매개변수입니다.

  **반환값:**
    **list of sets of nodes**
      서로소인 노드 집합의 리스트로 나타낸 `G`의 분할입니다. 각 집합은 노드의 커뮤니티 하나를 나타내며, `G`의 각 노드는 정확히 한 집합에 나타납니다.

  더 보기

  **[`leiden_partitions`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.leiden.leiden_partitions.html)**

  **[`louvain_communities`](networkx.algorithms.community.louvain.louvain_communities.md#networkx.algorithms.community.louvain.louvain_communities "networkx.algorithms.community.louvain.louvain_communities")**

  **[`networkx.algorithms.community.quality.modularity()`](networkx.algorithms.community.quality.modularity.md#networkx.algorithms.community.quality.modularity "networkx.algorithms.community.quality.modularity")**

  **[`constant_potts_model`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.quality.constant_potts_model.html)**

  참고 사항

  노드를 고려하는 순서가 최종 출력에 영향을 줄 수 있습니다. 이 알고리즘에서는 `seed`로 제어하는 무작위 섞기로 순서를 정하며, 이 값은 세분화(두 번째) 단계에서 병합할 커뮤니티를 선택할 때의 무작위성도 제어합니다.

  참고 문헌

  [[1](#id1)]

  Traag, V.A., Waltman, L. & van Eck, N.J.
  From Louvain to Leiden: guaranteeing well-connected communities.
  Sci Rep 9, 5233 (2019).
  <https://doi.org/10.1038/s41598-019-41695-z>

  예제

  ```python
  >>> G = nx.barbell_graph(3, 4)
  >>> cpm_comm = nx.community.leiden_communities(G, resolution=0.2, seed=62537113)
  >>> len(cpm_comm)
  3
  >>> sorted(sorted(c) for c in cpm_comm)
  [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9]]
  ```

  해상도가 높을수록 더 작은 하위 커뮤니티가 만들어집니다.

  ```python
  >>> cpm_comm = nx.community.leiden_communities(G, resolution=0.4, seed=62537114)
  >>> len(cpm_comm)
  4
  >>> sorted(sorted(c) for c in cpm_comm)
  [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9]]
  ```
