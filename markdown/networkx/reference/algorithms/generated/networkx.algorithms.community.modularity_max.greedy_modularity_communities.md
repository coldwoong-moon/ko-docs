<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.modularity_max.greedy_modularity_communities.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# greedy_modularity_communities

**greedy_modularity_communities(*G*, *weight=None*, *resolution=1*, *cutoff=1*, *best_n=None*)**
  탐욕적 모듈성 최대화를 사용해 G에서 커뮤니티를 찾습니다.

  이 함수는 Clauset-Newman-Moore 탐욕적 모듈성 최대화 [[2]](#rce363827c0a4-2)를 사용해 모듈성이 가장 큰 커뮤니티 분할을 찾습니다.

  탐욕적 모듈성 최대화는 각 노드가 각자의 커뮤니티에 있는 상태에서 시작해, 모듈성이 더 이상 증가할 수 없을 때(최댓값)까지 모듈성을 가장 크게 만드는 커뮤니티 쌍을 반복해서 합칩니다. 키워드 인수 두 개로 정지 조건을 조정합니다. `cutoff`는 커뮤니티 수의 하한이므로 최댓값에 도달하기 전에 과정을 멈출 수 있습니다(계산 시간을 절약하는 데 사용). `best_n`은 커뮤니티 수의 상한이므로, 커뮤니티가 더 많을 때 모듈성이 최대가 되더라도 커뮤니티가 최대 n개 남을 때까지 과정을 계속하게 할 수 있습니다. 정확히 n개의 커뮤니티를 얻으려면 `cutoff`와 `best_n`을 모두 n으로 설정하세요.

  이 함수는 일반화된 모듈성을 최대화합니다. 여기서 `resolution`은 해상도 매개변수이며, 흔히 \(\gamma\)로 표현합니다. [`modularity()`](networkx.algorithms.community.quality.modularity.md#networkx.algorithms.community.quality.modularity "networkx.algorithms.community.quality.modularity")를 참고하세요.

  **매개변수:**
    **G : NetworkX graph**

    **weight : string or None, optional (default=None)**
      가중치로 사용할 숫자 값을 담은 간선 속성의 이름입니다. None이면 각 간선의 가중치는 1입니다. 차수는 노드에 인접한 간선 가중치의 합입니다.

    **resolution : float, optional (default=1)**
      해상도가 1보다 작으면 모듈성은 더 큰 커뮤니티를 선호합니다. 1보다 크면 더 작은 커뮤니티를 선호합니다.

    **cutoff : int, optional (default=1)**
      병합 과정이 멈추는 기준이 되는 최소 커뮤니티 수입니다. 모듈성이 최대화되지 않았더라도 커뮤니티 수가 이 값이 되면 과정이 멈춥니다. 사용자가 과정을 일찍 멈출 수 있게 하는 것이 목적입니다. 모듈성의 최댓값을 찾으면 cutoff에 이르기 전에 과정이 멈춥니다.

    **best_n : int or None, optional (default=None)**
      병합 과정이 멈추지 않는 기준이 되는 최대 커뮤니티 수입니다. 커뮤니티 수가 이 값보다 많으면 병합을 멈추지 않습니다. 따라서 모듈성이 감소하기 시작한 뒤에도 커뮤니티가 `best_n`개 남을 때까지 커뮤니티 병합을 계속하게 합니다. `None`이면 최댓값을 지나서까지 계속하도록 강제하지 않습니다.

  **반환값:**
    **communities: list**
      커뮤니티마다 하나씩, 노드의 frozenset으로 이루어진 리스트입니다. 가장 큰 커뮤니티가 먼저 오도록 길이순으로 정렬됩니다.

  **예외:**
    **ValueError : `cutoff` 또는 `best_n` 값이 다음 범위에 있지 않은 경우 : If the `cutoff` or `best_n` value is not in the range**
      `[1, G.number_of_nodes()]`, 또는 `best_n` < `cutoff`인 경우.

  더 보기

  **[`modularity`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.community.modularity.html)**

  참고 문헌

  [1]

  Newman, M. E. J. “Networks: An Introduction”, page 224
  Oxford University Press 2011.

  [[2](#id1)]

  Clauset, A., Newman, M. E., & Moore, C.
  “Finding community structure in very large networks.”
  Physical Review E 70(6), 2004.

  [3]

  Reichardt and Bornholdt “Statistical Mechanics of Community
  Detection” Phys. Rev. E74, 2006.

  [4]

  Newman, M. E. J.”Analysis of weighted networks”
  Physical Review E 70(5 Pt 2):056131, 2004.

  예제

  ```python
  >>> G = nx.karate_club_graph()
  >>> c = nx.community.greedy_modularity_communities(G)
  >>> sorted(c[0])
  [8, 14, 15, 18, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33]
  ```
