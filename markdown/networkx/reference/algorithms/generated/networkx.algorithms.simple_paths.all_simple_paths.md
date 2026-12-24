<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.simple_paths.all_simple_paths.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# all_simple_paths

**all_simple_paths(*G*, *source*, *target*, *cutoff=None*)**
  그래프 G에서 소스에서 타깃으로 가는 모든 단순 경로를 생성합니다.

  단순 경로는 반복되는 노드가 없는 경로입니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      경로의 시작 노드

    **target : nodes**
      경로를 끝낼 단일 노드 또는 노드의 이터러블입니다.

    **cutoff : integer, optional**
      탐색을 멈출 깊이입니다. 길이가 `cutoff` 이하인 경로만 반환합니다. 여기서 수학적인 “경로의 길이”는 `len(path) -1`(간선 수)입니다.

  **반환값:**
    **path_generator: generator**
      단순 경로의 리스트를 생성하는 제너레이터입니다. 주어진 cutoff 안에 소스와 타깃 사이의 경로가 없으면 제너레이터는 아무것도 출력하지 않습니다. 평행 간선을 통해 같은 노드 시퀀스를 여러 방법으로 지날 수 있으면 그 시퀀스를 여러 번(가능한 간선 조합마다 한 번씩) 반환합니다.

  더 보기

  **[`all_shortest_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.all_shortest_paths.html), [`shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path.html), [`has_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.has_path.html)**

  참고 사항

  이 알고리즘은 수정된 깊이 우선 탐색을 사용해 경로를 생성합니다 [[1]](#rbcdda81704b5-1). 단일 경로는 \(O(V+E)\) 시간에 찾을 수 있지만 그래프의 단순 경로 수는 매우 많을 수 있습니다. 예를 들어 차수가 \(n\)인 완전 그래프에서는 \(O(n!)\)입니다.

  이 함수는 `source`와 `target` 사이에 경로가 존재하는지 확인하지 않습니다. 큰 그래프에서는 이 때문에 실행 시간이 매우 길어질 수 있습니다. 큰 그래프에 이 함수를 호출하기 전에 [`has_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.has_path.html)를 사용해 `source`와 `target` 사이에 경로가 존재하는지 확인하는 것을 고려하세요.

  참고 문헌

  [[1](#id1)]

  R. Sedgewick, “Algorithms in C, Part 5: Graph Algorithms”,
  Addison Wesley Professional, 3rd ed., 2001.

  예제

  이 이터레이터는 노드의 리스트를 생성합니다:

  ```python
  >>> G = nx.complete_graph(4)
  >>> for path in nx.all_simple_paths(G, source=0, target=3):
  ...     print(path)
  ...
  [0, 1, 2, 3]
  [0, 1, 3]
  [0, 2, 1, 3]
  [0, 2, 3]
  [0, 3]
  ```

  `cutoff` 키워드 인수를 사용하면 특정 길이보다 짧은 경로만 생성할 수 있습니다:

  ```python
  >>> paths = nx.all_simple_paths(G, source=0, target=3, cutoff=2)
  >>> print(list(paths))
  [[0, 1, 3], [0, 2, 3], [0, 3]]
  ```

  각 경로를 해당하는 간선의 리스트로 얻으려면 `networkx.utils.pairwise()` 도우미 함수를 사용할 수 있습니다:

  ```python
  >>> paths = nx.all_simple_paths(G, source=0, target=3)
  >>> for path in map(nx.utils.pairwise, paths):
  ...     print(list(path))
  [(0, 1), (1, 2), (2, 3)]
  [(0, 1), (1, 3)]
  [(0, 2), (2, 1), (1, 3)]
  [(0, 2), (2, 3)]
  [(0, 3)]
  ```

  노드의 이터러블을 target으로 전달하면 여러 노드 중 하나에서 끝나는 모든 경로를 생성합니다:

  ```python
  >>> G = nx.complete_graph(4)
  >>> for path in nx.all_simple_paths(G, source=0, target=[3, 2]):
  ...     print(path)
  ...
  [0, 1, 2]
  [0, 1, 2, 3]
  [0, 1, 3]
  [0, 1, 3, 2]
  [0, 2]
  [0, 2, 1, 3]
  [0, 2, 3]
  [0, 3]
  [0, 3, 1, 2]
  [0, 3, 2]
  ```

  `source`에서 자기 자신으로 가는 단일 노드 경로는 단순 경로로 간주되어 결과에 포함됩니다.

  ```python
  >>> G = nx.empty_graph(5)
  >>> list(nx.all_simple_paths(G, source=0, target=0))
  [[0]]
  ```

  ```python
  >>> G = nx.path_graph(3)
  >>> list(nx.all_simple_paths(G, source=0, target={0, 1, 2}))
  [[0], [0, 1], [0, 1, 2]]
  ```

  함수형 프로그래밍 방식을 사용해 유향 비순환 그래프에서 루트 노드에서 리프 노드로 가는 각 경로를 반복합니다:

  ```python
  >>> from itertools import chain
  >>> from itertools import product
  >>> from itertools import starmap
  >>> from functools import partial
  >>>
  >>> chaini = chain.from_iterable
  >>>
  >>> G = nx.DiGraph([(0, 1), (1, 2), (0, 3), (3, 2)])
  >>> roots = (v for v, d in G.in_degree() if d == 0)
  >>> leaves = (v for v, d in G.out_degree() if d == 0)
  >>> all_paths = partial(nx.all_simple_paths, G)
  >>> list(chaini(starmap(all_paths, product(roots, leaves))))
  [[0, 1, 2], [0, 3, 2]]
  ```

  반복적 방식을 사용해 같은 리스트를 계산합니다:

  ```python
  >>> G = nx.DiGraph([(0, 1), (1, 2), (0, 3), (3, 2)])
  >>> roots = (v for v, d in G.in_degree() if d == 0)
  >>> leaves = (v for v, d in G.out_degree() if d == 0)
  >>> all_paths = []
  >>> for root in roots:
  ...     for leaf in leaves:
  ...         paths = nx.all_simple_paths(G, root, leaf)
  ...         all_paths.extend(paths)
  >>> all_paths
  [[0, 1, 2], [0, 3, 2]]
  ```

  불필요한 계산을 피하기 위해 모든 리프를 함께 전달하여 유향 비순환 그래프에서 루트 노드에서 리프 노드로 가는 각 경로를 반복합니다:

  ```python
  >>> G = nx.DiGraph([(0, 1), (2, 1), (1, 3), (1, 4)])
  >>> roots = (v for v, d in G.in_degree() if d == 0)
  >>> leaves = [v for v, d in G.out_degree() if d == 0]
  >>> all_paths = []
  >>> for root in roots:
  ...     paths = nx.all_simple_paths(G, root, leaves)
  ...     all_paths.extend(paths)
  >>> all_paths
  [[0, 1, 3], [0, 1, 4], [2, 1, 3], [2, 1, 4]]
  ```

  평행 간선 때문에 주어진 노드 시퀀스를 지나는 방법이 여러 가지이면 이 노드 시퀀스를 여러 번 반환합니다.

  ```python
  >>> G = nx.MultiDiGraph([(0, 1), (0, 1), (1, 2)])
  >>> list(nx.all_simple_paths(G, 0, 2))
  [[0, 1, 2], [0, 1, 2]]
  ```
