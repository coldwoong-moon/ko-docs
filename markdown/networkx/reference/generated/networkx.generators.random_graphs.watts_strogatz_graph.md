<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.watts_strogatz_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# watts_strogatz_graph

**watts_strogatz_graph(*n*, *k*, *p*, *seed=None*, *, *create_using=None*)**
  Watts–Strogatz 작은 세상 그래프를 반환합니다.

  **매개변수:**
    **n : int**
      노드 수입니다.

    **k : int**
      각 노드는 고리 토폴로지에서 가장 가까운 이웃 `k`개와 연결됩니다.

    **p : float**
      각 간선을 재연결할 확률입니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지표입니다. [무작위성](../randomness.md#randomness)을 참고하세요.

    **create_using : 그래프 생성자, optional (default=nx.Graph)**
      생성할 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다. 다중 그래프와 유향 그래프 유형은 지원하지 않으며 `NetworkXError`가 발생합니다.

  더 보기

  **[`newman_watts_strogatz_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.newman_watts_strogatz_graph.html)**

  **[`connected_watts_strogatz_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.connected_watts_strogatz_graph.html)**

  참고 사항

  먼저 노드 \(n\)개로 고리를 만듭니다 [[1]](#r19f5bcd7aef1-1). 그런 다음 고리의 각 노드를 가장 가까운 이웃 \(k\)개(\(k\)가 홀수이면 이웃 \(k - 1\)개)와 연결합니다. 그런 다음 일부 간선을 다음과 같이 교체해 지름길을 만듭니다. 바탕이 되는 “가장 가까운 이웃 \(k\)개와 연결된 \(n\)-고리”의 각 간선 \((u, v)\)를 확률 \(p\)로 새 간선 \((u, w)\)로 교체하며, 이때 기존 노드 \(w\)는 균등하게 무작위로 선택합니다.

  [`newman_watts_strogatz_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.newman_watts_strogatz_graph.html)와 달리 무작위 재연결은 간선 수를 늘리지 않습니다. 재연결된 그래프는 [`connected_watts_strogatz_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.connected_watts_strogatz_graph.html)에서처럼 연결되어 있다고 보장되지 않습니다.

  참고 문헌

  [[1](#id1)]

  Duncan J. Watts and Steven H. Strogatz,
  Collective dynamics of small-world networks,
  Nature, 393, pp. 440–442, 1998.
