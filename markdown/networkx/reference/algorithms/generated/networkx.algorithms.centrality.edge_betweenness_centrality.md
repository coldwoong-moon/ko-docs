<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_betweenness_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# edge_betweenness_centrality

**edge_betweenness_centrality(*G*, *k=None*, *normalized=True*, *weight=None*, *seed=None*)**
  간선의 매개 중심성을 계산합니다.

  간선 \(e\)의 매개 중심성은 모든 쌍 최단 경로 중 \(e\)를 지나는 경로의 비율을 합한 값입니다.

  \[c_B(e) = \frac{1}{P} \sum_{s, t \in V} \frac{\sigma(s, t | e)}{\sigma(s, t)}\]

  여기서 \(V\)는 노드의 집합이고, \(\sigma(s, t)\)는 최단 \((s, t)\)-경로의 수이며, \(\sigma(s, t | e)\)는 그 경로 중 간선 \(e\)를 지나는 경로의 수입니다 [[1]](#rc3df3f41cd0d-1). \(P\)는 최단 경로를 센 노드 쌍의 수를 나타내는 정규화 인자입니다. 이 값은 `normalized`와 `endpoints`의 값, 그리고 그래프가 유향 그래프인지에 따라 달라집니다(참고 사항을 참고하세요). `normalized=False`로 이 값을 `1`로 설정할 수 있습니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프입니다.

    **k : int, optional (default=None)**
      `k`가 [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이 아니면 표본으로 뽑은 `k`개의 노드를 고려할 경로의 소스로 사용합니다. 그런 다음 표본에서 얻은 개수를 확대해 매개 중심성을 근사합니다. `k` 값이 클수록 근사가 더 정확합니다. `k <= len(G)`여야 합니다.

    **normalized : bool, optional (default=True)**
      [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 매개 중심성 값을 그래프에서 가능한 \((s, t)\)-쌍의 수로 나누어 크기를 조정합니다.

    **weight : None or string, optional (default=None)**
      [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이면 모든 간선의 가중치가 1입니다. 그렇지 않으면 가중치로 사용할 간선 속성의 이름입니다. 가중치는 가중 최단 경로를 계산하는 데 사용되므로 거리로 해석됩니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지시자입니다. [무작위성](../../randomness.md#randomness)을 참고하세요. 이 값은 `k is not None`일 때만 사용됩니다.

  **반환값:**
    **edges : dict**
      간선을 키로, 매개 중심성을 값으로 하는 딕셔너리입니다.

  더 보기

  **[`betweenness_centrality`](networkx.algorithms.centrality.betweenness_centrality.md#networkx.algorithms.centrality.betweenness_centrality "networkx.algorithms.centrality.betweenness_centrality")**

  **[`edge_betweenness_centrality_subset`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.edge_betweenness_centrality_subset.html)**

  **`edge_load`**

  참고 사항

  이 알고리즘은 Ulrik Brandes의 것입니다 [[1]](#rc3df3f41cd0d-1).

  가중 그래프에서 간선 가중치는 0보다 커야 합니다. 간선 가중치가 0이면 노드 쌍 사이에 길이가 같은 경로가 무한히 많이 생길 수 있습니다.

  참고 문헌

  [1]
  ([1](#id1),[2](#id2))

  Ulrik Brandes: On Variants of Shortest-Path Betweenness
  Centrality and their Generic Computation.
  Social Networks 30(2):136–145, 2008.
  <https://doi.org/10.1016/j.socnet.2007.11.001>

  예제

  무향 3-경로를 생각해 봅시다. 각 노드 쌍 사이에는 최단 경로가 정확히 하나 있습니다. 그래프가 무향이므로 순서쌍만 셉니다. 각 간선을 지나는 최단 경로는 두 개입니다. 따라서 원시 개수는 `{(0, 1): 2, (1, 2): 2}`가 되어야 합니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> nx.edge_betweenness_centrality(G, normalized=False)
  {(0, 1): 2.0, (1, 2): 2.0}
  ```

  정규화하면 값을 순서 있는 \((s, t)\)-쌍의 수인 \(n(n-1)/2\)로 나눕니다. 3-경로에서는 \(3(3-1)/2 = 3\)입니다.

  ```python
  >>> nx.edge_betweenness_centrality(G, normalized=True)
  {(0, 1): 0.6666666666666666, (1, 2): 0.6666666666666666}
  ```

  유향 그래프에서는 모든 \((s, t)\)-쌍을 고려합니다. 이를 반영해 정규화 인자는 \(n(n-1)\)입니다.

  ```python
  >>> DG = nx.path_graph(3, create_using=nx.DiGraph)
  >>> nx.edge_betweenness_centrality(DG, normalized=False)
  {(0, 1): 2.0, (1, 2): 2.0}
  >>> nx.edge_betweenness_centrality(DG, normalized=True)
  {(0, 1): 0.3333333333333333, (1, 2): 0.3333333333333333}
  ```

  간선 매개 중심성 전체를 계산하는 데는 비용이 많이 들 수 있습니다. 이 함수에서 `k`를 설정하면 근사 간선 매개 중심성을 계산할 수도 있습니다. 이 값은 표본으로 뽑을 소스 노드의 수를 결정합니다.

  부분합에는 `n`개가 아니라 `k`개의 항만 포함되므로 `n / k`를 곱해 전체 합을 근사합니다. 소스 집합과 타깃 집합이 더 이상 같지 않으므로 경로를 방향이 있는 방식으로 세어야 합니다. 따라서 각 경로를 절반으로 셉니다. 이렇게 하면 `k == n`일 때 결과가 표준 매개 중심성을 근사합니다.

  예를 들어 무향 3-경로 그래프에서 `k = 2`로 설정하면(`seed=42` 사용) 노드 0과 2가 소스로 선택됩니다. 즉 이 노드에서 시작하는 최단 경로만 고려합니다. 원시 개수는 `{(0, 1): 3, (1, 2): 3}`입니다. 부분합을 감안하고 무향성에 따른 절반 경로 보정을 적용하면 다음을 얻습니다.

  ```python
  >>> nx.edge_betweenness_centrality(G, k=2, normalized=False, seed=42)
  {(0, 1): 2.25, (1, 2): 2.25}
  ```

  정규화할 때는 대신 \((s, t)\)-쌍의 총수로 나누려고 합니다. 이 값은 \(k(n-1)\)이며, 이 예에서는 \(4\)입니다.

  ```python
  >>> nx.edge_betweenness_centrality(G, k=2, normalized=True, seed=42)
  {(0, 1): 0.75, (1, 2): 0.75}
  ```
