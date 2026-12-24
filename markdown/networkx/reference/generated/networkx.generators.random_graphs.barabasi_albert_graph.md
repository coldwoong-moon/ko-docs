<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.barabasi_albert_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# barabasi_albert_graph

**barabasi_albert_graph(*n*, *m*, *seed=None*, *initial_graph=None*, *, *create_using=None*)**
  Barabási–Albert 선호적 연결을 사용한 무작위 그래프를 반환합니다.

  노드가 \(n\)개인 그래프를, 각각 \(m\)개의 간선을 가진 새 노드를 붙여 나가며 성장시킵니다. 이 간선은 차수가 높은 기존 노드에 우선적으로 연결됩니다.

  **매개변수:**
    **n : int**
      노드 수입니다.

    **m : int**
      새 노드에서 기존 노드로 연결할 간선의 수입니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지표입니다. [무작위성](../randomness.md#randomness)을 참고하세요.

    **initial_graph : Graph or None (default)**
      Barabási–Albert 알고리즘의 초기 네트워크입니다. 대부분의 사용 사례에서 연결 그래프여야 합니다. `initial_graph`의 사본을 사용합니다. None이면 노드가 (m+1)개인 별 그래프에서 시작합니다.

    **create_using : 그래프 생성자, optional (default=nx.Graph)**
      생성할 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다. 다중 그래프와 유향 그래프 유형은 지원하지 않으며 `NetworkXError`가 발생합니다.

  **반환값:**
    **G : Graph**

  **예외:**
    **NetworkXError**
      `m`이 `1 <= m < n`을 만족하지 않거나, 초기 그래프의 노드 수 m0이 `m <= m0 <= n`을 만족하지 않는 경우.

  참고 문헌

  [1]

  A. L. Barabási and R. Albert “Emergence of scaling in
  random networks”, Science 286, pp 509-512, 1999.
