<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cycles.simple_cycles.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# simple_cycles

**simple_cycles(*G*, *length_bound=None*)**
  그래프의 단순 사이클(기본 회로)을 찾습니다.

  “단순 사이클(simple cycle)” 또는 “기본 회로(elementary circuit)”는 어떤 노드도 두 번 나타나지 않는 닫힌 경로입니다. 유향 그래프에서 두 단순 사이클은 서로의 순환 순열이 아니면 서로 다릅니다. 무향 그래프에서 두 단순 사이클은 서로의 순환 순열도 아니고 상대를 뒤집은 것의 순환 순열도 아니면 서로 다릅니다.

  선택적으로 사이클의 길이를 제한할 수 있습니다. 제한이 없는 경우에는 Johnson 알고리즘 [[1]](#r155c03fc9e2e-1)의 비재귀 이터레이터/제너레이터 버전을 사용합니다. 제한이 있는 경우에는 Gupta와 Suzumura의 알고리즘 [[2]](#r155c03fc9e2e-2)의 한 버전을 사용합니다. 경우에 따라서는 더 나은 알고리즘이 있을 수 있습니다 [[3]](#r155c03fc9e2e-3) [[4]](#r155c03fc9e2e-4) [[5]](#r155c03fc9e2e-5).

  Johnson의 알고리즘과 Gupta와 Suzumura의 알고리즘은 잘 알려진 몇 가지 전처리 기법으로 개선되어 있습니다. `G`가 유향 그래프이면 `G`의 강한 연결 요소로 대상을 한정하여, 특정 노드를 포함하는 모든 단순 사이클을 생성하고, 그 노드를 제거한 다음, 나머지를 다시 강한 연결 요소로 분해합니다. `G`가 무향 그래프이면 이중 연결 요소로 대상을 한정하여, 특정 간선을 포함하는 모든 단순 사이클을 생성하고, 그 간선을 제거한 다음, 나머지를 다시 이중 연결 요소로 분해합니다.

  이 함수는 다중 그래프를 지원하며, 무향 다중 그래프에서는 평행 간선 한 쌍을 길이가 2인 사이클로 간주합니다. 마찬가지로 자기 루프는 길이가 1인 사이클로 간주합니다. 사이클은 노드의 시퀀스로 정의하므로, 루프와 평행 간선이 있어도 그래프의 단순 사이클 수는 달라지지 않습니다.

  **매개변수:**
    **G : NetworkX Graph**
      networkx 그래프입니다. 무향 그래프, 유향 그래프, 다중 그래프를 모두 지원합니다.

    **length_bound : int or None, optional (default=None)**
      `length_bound`가 int이면 길이가 최대 `length_bound`인 `G`의 모든 단순 사이클을 생성합니다. 그렇지 않으면 `G`의 모든 단순 사이클을 생성합니다.

  **산출값:**
    **list of nodes**
      각 사이클은 사이클을 따라 놓인 노드의 리스트로 나타냅니다.

  **예외:**
    **ValueError**
      `length_bound < 0`인 경우.

  더 보기

  **[`cycle_basis`](networkx.algorithms.cycles.cycle_basis.md#networkx.algorithms.cycles.cycle_basis "networkx.algorithms.cycles.cycle_basis")**

  **[`chordless_cycles`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cycles.chordless_cycles.html)**

  참고 사항

  `length_bound`가 None이면 노드가 \(n\)개, 간선이 \(e\)개, 단순 회로가 \(c\)개일 때 시간 복잡도는 \(O((n+e)(c+1))\)입니다. 그렇지 않고 `length_bound > 1`이면 시간 복잡도는 \(O((c+n)(k-1)d^k)\)이며, 여기서 \(d\)는 `G`의 노드의 평균 차수이고 \(k\) = `length_bound`입니다.

  참고 문헌

  [[1](#id1)]

  Finding all the elementary circuits of a directed graph.
  D. B. Johnson, SIAM Journal on Computing 4, no. 1, 77-84, 1975.
  <https://doi.org/10.1137/0204007>

  [[2](#id2)]

  Finding All Bounded-Length Simple Cycles in a Directed Graph
  A. Gupta and T. Suzumura <https://arxiv.org/abs/2105.10094>

  [[3](#id3)]

  Enumerating the cycles of a digraph: a new preprocessing strategy.
  G. Loizou and P. Thanish, Information Sciences, v. 27, 163-182, 1982.

  [[4](#id4)]

  A search strategy for the elementary cycles of a directed graph.
  J.L. Szwarcfiter and P.E. Lauer, BIT NUMERICAL MATHEMATICS,
  v. 16, no. 2, 192-204, 1976.

  [[5](#id5)]

  Optimal Listing of Cycles and st-Paths in Undirected Graphs
  R. Ferreira and R. Grossi and A. Marino and N. Pisanti and R. Rizzi and
  G. Sacomoto <https://arxiv.org/abs/1205.2766>

  예제

  ```python
  >>> G = nx.DiGraph([(0, 0), (0, 1), (0, 2), (1, 2), (2, 0), (2, 1), (2, 2)])
  >>> sorted(nx.simple_cycles(G))
  [[0], [0, 1, 2], [0, 2], [1, 2], [2]]
  ```

  특정 노드나 간선이 포함되지 않도록 사이클을 걸러 내려면, 호출하기 전에 그래프를 복사하고 그 노드나 간선을 제거하세요. 예를 들어 위 예제에서 자기 루프를 제외하려면 다음과 같이 합니다.

  ```python
  >>> H = G.copy()
  >>> H.remove_edges_from(nx.selfloop_edges(G))
  >>> sorted(nx.simple_cycles(H))
  [[0, 1, 2], [0, 2], [1, 2]]
  ```
