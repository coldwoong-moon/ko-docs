<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.betweenness_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# betweenness_centrality

**betweenness_centrality(*G*, *k=None*, *normalized=True*, *weight=None*, *endpoints=False*, *seed=None*)**
  노드의 최단 경로 매개 중심성을 계산합니다.

  노드 \(v\)의 매개 중심성은 모든 쌍 최단 경로 중 \(v\)를 지나는 경로의 비율을 합한 값입니다.

  \[c_B(v) = \frac{1}{P} \sum_{s, t \in V} \frac{\sigma(s, t | v)}{\sigma(s, t)}\]

  여기서 \(V\)는 노드의 집합이고, \(\sigma(s, t)\)는 최단 \((s, t)\)-경로의 수이며, \(\sigma(s, t | v)\)는 그 경로 중 \(s\)와 \(t\)가 아닌 어떤 노드 \(v\)를 지나는 경로의 수입니다. \(s = t\)이면 \(\sigma(s, t) = 1\)이고, \(v \in \{s, t\}\)이면 \(\sigma(s, t | v) = 0\)입니다(`endpoints`가 기본값 [`False`](../../../../python/builtins/constants.md#False "(in Python v3.15)")일 때) [[2]](#rc26535240760-2). \(P\)는 최단 경로를 센 노드 쌍의 수를 나타내는 정규화 인자입니다. 이 값은 `normalized`와 `endpoints`의 값, 그리고 그래프가 유향 그래프인지에 따라 달라집니다(참고 사항을 참고하세요). `normalized=False`로 이 값을 `1`로 설정할 수 있습니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프입니다.

    **k : int, optional (default=None)**
      `k`가 [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이 아니면 표본으로 뽑은 `k`개의 노드를 고려할 경로의 소스로 사용합니다. 그런 다음 표본에서 얻은 개수를 확대해 매개 중심성을 근사합니다. `k` 값이 클수록 근사가 더 정확합니다. `k <= len(G)`여야 합니다.

    **normalized : bool, optional (default=True)**
      [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 매개 중심성 값을 그래프에서 가능한 \((s, t)\)-쌍의 수로 나누어 크기를 조정합니다.

    **weight : None or string, optional (default=None)**
      [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이면 모든 간선의 가중치가 1입니다. 그렇지 않으면 가중치로 사용할 간선 속성의 이름입니다. 가중치는 가중 최단 경로를 계산하는 데 사용되므로 거리로 해석됩니다.

    **endpoints : bool, optional (default=False)**
      [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 최단 경로의 수에 끝점 \(s\)와 \(t\)를 포함합니다. 값의 크기를 조정할 때 이 점이 반영됩니다.

    **seed : integer, random_state, or None (default)**
      난수 생성 상태를 나타내는 지시자입니다. [무작위성](../../randomness.md#randomness)을 참고하세요. 이 값은 `k is not None`일 때만 사용됩니다.

  **반환값:**
    **nodes : dict**
      노드를 키로, 매개 중심성을 값으로 하는 딕셔너리입니다.

  더 보기

  **[`betweenness_centrality_subset`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.betweenness_centrality_subset.html)**

  **[`edge_betweenness_centrality`](networkx.algorithms.centrality.edge_betweenness_centrality.md#networkx.algorithms.centrality.edge_betweenness_centrality "networkx.algorithms.centrality.edge_betweenness_centrality")**

  **[`load_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.load_centrality.html)**

  참고 사항

  이 알고리즘은 Ulrik Brandes의 것입니다 [[1]](#rc26535240760-1). 처음 발표된 원래 버전은 [[4]](#rc26535240760-4)를, 변형과 관련 지표를 위한 알고리즘의 자세한 내용은 [[2]](#rc26535240760-2)를 참고하세요.

  매개 중심성을 근사 계산하려면 매개 중심성 값을 추정하기 위한 소스로 사용할 표본 노드(“피벗”)의 수를 `k`에 설정하세요. 그러면 공식은 모든 노드 대신 이 피벗에 속하는 \(s\)에 대해서만 합을 구합니다. 그런 다음 그 결과로 얻은 합을 확대해 전체 합을 근사합니다. 효율을 위해 `k`를 선택하는 방법에 관한 논의는 [[3]](#rc26535240760-3)을 참고하세요.

  가중 그래프에서 간선 가중치는 0보다 커야 합니다. 간선 가중치가 0이면 노드 쌍 사이에 길이가 같은 경로가 무한히 많이 생길 수 있습니다.

  유향 그래프와 무향 그래프는 경로를 세는 방식이 다릅니다. 유향 그래프에서는 방향에 따라 최단 경로가 다를 수 있으므로 소스와 타깃 노드의 각 쌍을 방향별로 따로 고려합니다. 반면 무향 그래프에서는 최단 경로가 대칭이므로 각 노드 쌍을 한 번만 고려합니다. 따라서 나누는 정규화 인자는 유향 그래프에서는 \(N(N-1)\), 무향 그래프에서는 \(N(N-1)/2\)입니다. 여기서 끝점을 포함하면 \(N = n\)(노드 수)이고, 그렇지 않으면 \(N = n-1\)입니다.

  간선 가중치가 부동소수점 수이면 이 알고리즘의 정확성이 보장되지 않습니다. 해결 방법으로, 관련 간선 속성에 적당한 상수(예: 100)를 곱하고 정수로 변환해 정수를 사용할 수 있습니다.

  참고 문헌

  [[1](#id2)]

  Ulrik Brandes:
  A Faster Algorithm for Betweenness Centrality.
  Journal of Mathematical Sociology 25(2):163–177, 2001.
  <https://doi.org/10.1080/0022250X.2001.9990249>

  [2]
  ([1](#id1),[2](#id4))

  Ulrik Brandes:
  On Variants of Shortest-Path Betweenness
  Centrality and their Generic Computation.
  Social Networks 30(2):136–145, 2008.
  <https://doi.org/10.1016/j.socnet.2007.11.001>

  [[3](#id5)]

  Ulrik Brandes and Christian Pich:
  Centrality Estimation in Large Networks.
  International Journal of Bifurcation and Chaos 17(7):2303–2318, 2007.
  <https://dx.doi.org/10.1142/S0218127407018403>

  [[4](#id3)]

  Linton C. Freeman:
  A set of measures of centrality based on betweenness.
  Sociometry 40: 35–41, 1977
  <https://doi.org/10.2307/3033543>

  예제

  무향 3-경로를 생각해 봅시다. 각 노드 쌍 사이에는 최단 경로가 정확히 하나 있습니다. 그래프가 무향이므로 순서쌍만 셉니다. 이 중에서(그리고 `endpoints`가 [`False`](../../../../python/builtins/constants.md#False "(in Python v3.15)")일 때) 0과 2를 지나는 최단 경로는 없으며, 0과 2 사이의 최단 경로만 1을 지납니다. 따라서 개수는 `{0: 0, 1: 1, 2: 0}`이 되어야 합니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> nx.betweenness_centrality(G, normalized=False, endpoints=False)
  {0: 0.0, 1: 1.0, 2: 0.0}
  ```

  `endpoints`가 [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 끝점도 경로 위에 있는 것으로 세어야 합니다. 즉 \(\sigma(s, t | s) = \sigma(s, t | t) = \sigma(s, t)\)입니다. 이 예에서 0은 두 최단 경로(0에서 1, 0에서 2)에 속하고, 마찬가지로 2도 두 최단 경로(0에서 2, 1에서 2)에 속합니다. 1은 세 최단 경로 모두에 속합니다. 따라서 새 원시 개수는 `{0: 2, 1: 3, 2: 2}`입니다.

  ```python
  >>> nx.betweenness_centrality(G, normalized=False, endpoints=True)
  {0: 2.0, 1: 3.0, 2: 2.0}
  ```

  정규화하면 값을 순서 있는 \((s, t)\)-쌍의 수로 나눕니다. 끝점을 세지 않으면 \(s\)로 가능한 선택은 \(n - 1\)가지(매개 중심성을 계산하는 노드를 제외한 모든 노드)이고, \(s \ne t\)이므로 \(t\)로 가능한 선택은 \(n - 2\)가지가 남습니다. `endpoints`가 [`False`](../../../../python/builtins/constants.md#False "(in Python v3.15)")일 때 순서쌍의 총수는 \((n - 1)(n - 2)/2 = 1\)입니다. `endpoints`가 [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 나눌 순서 있는 \((s, t)\)-쌍은 \(n(n - 1)/2 = 3\)개입니다.

  ```python
  >>> nx.betweenness_centrality(G, normalized=True, endpoints=False)
  {0: 0.0, 1: 1.0, 2: 0.0}
  >>> nx.betweenness_centrality(G, normalized=True, endpoints=True)
  {0: 0.6666666666666666, 1: 1.0, 2: 0.6666666666666666}
  ```

  그래프가 유향 그래프이면 이제 양방향의 \((s, t)\)-쌍을 고려해야 합니다. 이 예는 방향 3-경로가 됩니다. 끝점을 세지 않으면 1을 지나는 경로는 하나(0에서 2)뿐입니다. 따라서 원시 개수는 `{0: 0, 1: 1, 2: 0}`입니다.

  ```python
  >>> DG = nx.path_graph(3, create_using=nx.DiGraph)
  >>> nx.betweenness_centrality(DG, normalized=False, endpoints=False)
  {0: 0.0, 1: 1.0, 2: 0.0}
  ```

  끝점을 포함하면 원시 개수는 `{0: 2, 1: 3, 2: 2}`입니다.

  ```python
  >>> nx.betweenness_centrality(DG, normalized=False, endpoints=True)
  {0: 2.0, 1: 3.0, 2: 2.0}
  ```

  유향 그래프의 매개 중심성을 정규화하려면 원시 개수를 \((s, t)\)-쌍의 수로 정규화합니다. 가능한 경로는 끝점을 포함하면 \(n(n - 1)\)개, 포함하지 않으면 \((n - 1)(n - 2)\)개입니다. 이 예에서는 끝점을 포함하면 6, 포함하지 않으면 2입니다.

  ```python
  >>> nx.betweenness_centrality(DG, normalized=True, endpoints=True)
  {0: 0.3333333333333333, 1: 0.5, 2: 0.3333333333333333}
  >>> nx.betweenness_centrality(DG, normalized=True, endpoints=False)
  {0: 0.0, 1: 0.5, 2: 0.0}
  ```

  매개 중심성 전체를 계산하는 데는 비용이 많이 들 수 있습니다. 이 함수에서 `k`를 설정하면 근사 매개 중심성을 계산할 수도 있습니다. 이 값은 표본으로 뽑을 소스 노드의 수만 결정하며, 타깃은 모든 노드입니다.

  단순하게 하기 위해 끝점을 개수에 포함하는 경우만 고려합니다. 부분합에는 `n`개가 아니라 `k`개의 항만 포함되므로 `n / k`를 곱해 전체 합을 근사합니다. 소스 집합과 타깃 집합이 더 이상 같지 않으므로 경로를 방향이 있는 방식으로 세어야 합니다. 따라서 각 경로를 절반으로 셉니다. 이렇게 하면 `k == n`일 때 결과가 표준 매개 중심성을 근사합니다.

  예를 들어 무향 3-경로 그래프에서 `k = 2`로 설정하면(`seed=42` 사용) 노드 0과 2가 소스로 선택됩니다. 즉 이 노드에서 시작하는 최단 경로만 고려합니다. 끝점을 포함한 원시 개수는 `{0: 3, 1: 4, 2: 3}`입니다. 부분합을 감안하고 무향성에 따른 절반 경로 보정을 적용하면 다음을 얻습니다.

  ```python
  >>> nx.betweenness_centrality(G, k=2, normalized=False, endpoints=True, seed=42)
  {0: 2.25, 1: 3.0, 2: 2.25}
  ```

  정규화할 때는 대신 \((s, t)\)-쌍의 총수로 나누려고 합니다. 끝점을 포함하면 이 값은 \(k(n - 1)\)입니다.

  ```python
  >>> nx.betweenness_centrality(G, k=2, normalized=True, endpoints=True, seed=42)
  {0: 0.75, 1: 1.0, 2: 0.75}
  ```
