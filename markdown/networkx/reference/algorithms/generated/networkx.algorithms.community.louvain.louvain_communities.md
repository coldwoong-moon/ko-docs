<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.louvain.louvain_communities.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# louvain_communities

**louvain_communities(*G*, *weight='weight'*, *resolution=1*, *threshold=1e-07*, *max_level=None*, *seed=None*)**
  Louvain 커뮤니티 탐지 알고리즘을 사용해 그래프의 가장 좋은 분할을 찾습니다.

  Louvain 커뮤니티 탐지는 네트워크의 커뮤니티 구조를 추출하려고 합니다. 이는 모듈성 최적화에 기반한 휴리스틱 알고리즘입니다. [[1]](#rd180461fb6d3-1)

  이 알고리즘은 모든 노드가 각자의 커뮤니티에 있는 상태에서 시작해 커뮤니티를 병합하며 반복해서 갱신합니다. 각 갱신은 두 단계로 이루어집니다. 먼저 각 노드를 검사해 다른 커뮤니티로 옮길 때 얻는 최대 양의 모듈성 이득을 찾습니다. 양의 이득을 얻을 수 없으면 노드는 원래 커뮤니티에 남습니다. 그런 다음 다음 노드를 고려합니다. 노드를 옮겨서 모듈성을 더 개선할 수 없을 때까지 노드를 계속 검사합니다. 두 번째 단계에서는 원래 네트워크의 각 커뮤니티가 새 네트워크의 노드가 되는 집계 네트워크를 만들며, 두 커뮤니티의 노드가 서로 연결되어 있으면 간선으로 연결합니다. 새 네트워크의 간선 가중치와 노드 속성은 이전 네트워크의 커뮤니티에 있던 간선 속성과 노드 속성의 합입니다. 이 두 단계는 모듈성 이득을 얻지 못할 때까지(또는 이득이 `threshold`보다 작거나 `max_levels`번 갱신할 때까지) 반복됩니다.

  고립된 노드 \(i\)를 커뮤니티 \(C\)로 옮겨 얻는 모듈성 이득은 다음 공식으로 계산할 수 있습니다([[1]](#rd180461fb6d3-1) [[2]](#rd180461fb6d3-2)와 약간의 대수 계산을 결합).

  \[\Delta Q = \frac{k_{i,in}}{2m} - \gamma\frac{ \Sigma_{tot} \cdot k_i}{2m^2}\]

  여기서 \(m\)은 그래프의 크기이고, \(k_{i,in}\)은 \(i\)에서 \(C\)에 있는 노드로 가는 간선 가중치의 합이며, \(k_i\)는 노드 \(i\)에 접한 간선 가중치의 합이고, \(\Sigma_{tot}\)은 \(C\)에 있는 노드에 접한 간선 가중치의 합이며, \(\gamma\)는 해상도 매개변수입니다. 해상도가 높으면 더 작은 커뮤니티가 만들어집니다. 해상도가 낮으면 더 큰 커뮤니티가 만들어집니다.

  유향 그래프의 경우 모듈성 이득은 다음 공식으로 계산할 수 있습니다([[3]](#rd180461fb6d3-3) 참고).

  \[\Delta Q = \frac{k_{i,in}}{m} - \gamma\frac{k_i^{out} \cdot\Sigma_{tot}^{in} + k_i^{in} \cdot \Sigma_{tot}^{out}}{m^2}\]

  여기서 \(k_i^{out}\), \(k_i^{in}\)은 노드 \(i\)의 나가는 가중 차수와 들어오는 가중 차수이고, \(\Sigma_{tot}^{in}\)과 \(\Sigma_{tot}^{out}\)은 \(C\)에 있는 노드에 접한, 들어오는 간선 가중치의 합과 나가는 간선 가중치의 합입니다.

  입력 그래프의 자기 루프에 주의하세요. 자기 루프는 이전에 축소된 커뮤니티로 취급됩니다. 마치 알고리즘의 중간에서 과정을 시작한 것과 같습니다. 따라서 자기 루프 간선의 가중치가 크면 강한 커뮤니티를 나타내며, 실제로 다른 노드를 추가하기 어려울 수 있습니다. 입력 그래프의 자기 루프 간선 가중치가 이미 축소된 커뮤니티를 나타내는 것이 아니라면, 그 그래프를 사용하기 전에 자기 루프를 제거하는 것이 좋을 수 있습니다.

  **매개변수:**
    **G : NetworkX graph**

    **weight : string or None, optional (default=”weight”)**
      가중치로 사용할 수치 값을 담은 간선 속성의 이름입니다. None이면 각 간선의 가중치는 1입니다.

    **resolution : float, optional (default=1)**
      해상도가 1보다 작으면 알고리즘은 더 큰 커뮤니티를 선호합니다. 1보다 크면 더 작은 커뮤니티를 선호합니다

    **threshold : float, optional (default=0.0000001)**
      각 수준의 모듈성 이득 임계값입니다. 알고리즘의 두 수준 사이의 모듈성 이득이 주어진 임계값보다 작으면 알고리즘은 멈추고 그 결과로 얻은 커뮤니티를 반환합니다.

    **max_level : int or None, optional (default=None)**
      계산할 최대 수준 수(알고리즘의 단계 수)입니다. 양의 정수 또는 None이어야 합니다. None이면 최대 수준이 없으며 threshold 매개변수가 정지 조건을 결정합니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지표입니다. [무작위성](../../randomness.md#randomness)을 참고하세요.

  **반환값:**
    **list**
      집합의 리스트(`G`의 분할)입니다. 각 집합은 커뮤니티 하나를 나타내며 그 커뮤니티의 모든 노드를 포함합니다.

  더 보기

  **[`louvain_partitions`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.louvain.louvain_partitions.html)**

  **[`leiden_communities`](networkx.algorithms.community.leiden.leiden_communities.md#networkx.algorithms.community.leiden.leiden_communities "networkx.algorithms.community.leiden.leiden_communities")**

  참고 사항

  노드를 고려하는 순서가 최종 출력에 영향을 줄 수 있습니다. 이 알고리즘에서는 무작위 섞기로 순서를 정합니다.

  참고 문헌

  [1]
  ([1](#id1),[2](#id2))

  Blondel, V.D. et al. Fast unfolding of communities in large networks.
  J. Stat. Mech 10008, 1-12(2008).
  <https://doi.org/10.1088/1742-5468/2008/10/P10008>

  [[2](#id3)]

  Traag, V.A., Waltman, L. & van Eck, N.J.
  From Louvain to Leiden: guaranteeing well-connected communities.
  Sci Rep 9, 5233 (2019). <https://doi.org/10.1038/s41598-019-41695-z>

  [[3](#id4)]

  Nicolas Dugué, Anthony Perez.
  Directed Louvain : maximizing modularity in directed networks.
  [Research Report] Université d’Orléans. 2015.
  hal-01231784. <https://hal.archives-ouvertes.fr/hal-01231784>

  예제

  ```python
  >>> import networkx as nx
  >>> G = nx.petersen_graph()
  >>> nx.community.louvain_communities(G, seed=111)
  [{0, 4, 5, 7, 9}, {1, 2, 3, 6, 8}]
  ```
