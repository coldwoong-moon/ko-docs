<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.erdos_renyi_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# erdos_renyi_graph

**erdos_renyi_graph(*n*, *p*, *seed=None*, *directed=False*, *, *create_using=None*)**
  Erdős-Rényi 그래프 또는 이항 그래프라고도 하는 \(G_{n,p}\) 무작위 그래프를 반환합니다.

  \(G_{n,p}\) 모델은 가능한 각 간선을 확률 \(p\)로 선택합니다.

  **매개변수:**
    **n : int**
      노드 수입니다.

    **p : float**
      간선이 생성될 확률입니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지표입니다. [무작위성](../randomness.md#randomness)을 참고하세요.

    **directed : bool, optional (default=False)**
      True이면 이 함수는 유향 그래프를 반환합니다.

    **create_using : 그래프 생성자, optional (default=nx.Graph 또는 nx.DiGraph)**
      생성할 그래프 유형입니다. 그래프 인스턴스이면 채우기 전에 비웁니다. 다중 그래프 유형은 지원하지 않으며 `NetworkXError`가 발생합니다. 기본적으로 `directed`에 따라 NetworkX Graph 또는 DiGraph를 사용합니다.

  더 보기

  **[`fast_gnp_random_graph`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.fast_gnp_random_graph.html)**

  참고 사항

  이 알고리즘 [[2]](#rf62e773f8347-2)은 \(O(n^2)\) 시간에 실행됩니다. 희소 그래프(즉 \(p\) 값이 작은 경우)에는 [`fast_gnp_random_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.fast_gnp_random_graph.html)가 더 빠른 알고리즘입니다.

  [`binomial_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.binomial_graph.html)와 [`erdos_renyi_graph()`](#networkx.generators.random_graphs.erdos_renyi_graph "networkx.generators.random_graphs.erdos_renyi_graph")는 [`gnp_random_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.random_graphs.gnp_random_graph.html)의 별칭입니다.

  ```python
  >>> nx.binomial_graph is nx.gnp_random_graph
  True
  >>> nx.erdos_renyi_graph is nx.gnp_random_graph
  True
  ```

  참고 문헌

  [1]

  16. Erdős and A. Rényi, On Random Graphs, Publ. Math. 6, 290 (1959).

  [[2](#id1)]

  5. 14. Gilbert, Random Graphs, Ann. Math. Stat., 30, 1141 (1959).
