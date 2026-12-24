<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.coloring.greedy_color.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# greedy_color

**greedy_color(*G*, *strategy='largest_first'*, *interchange=False*)**
  여러 탐욕적 그래프 채색 전략을 사용해 그래프를 채색합니다.

  노드의 어떤 이웃도 그 노드 자신과 같은 색을 가질 수 없다는 조건에서 가능한 한 적은 색으로 그래프를 색칠하려고 시도합니다. 주어진 전략이 노드를 색칠하는 순서를 결정합니다.

  전략은 [[1]](#r3570b859f9f4-1)에 설명되어 있으며, smallest-last는 [[2]](#r3570b859f9f4-2)에 기반합니다.

  **매개변수:**
    **G : NetworkX graph**

    **strategy : string or function(G, colors)**
      노드를 색칠해야 하는 순서대로 반환해 색칠 전략을 제공하는 함수(또는 함수를 나타내는 문자열)입니다. `G`는 그래프이고, `colors`는 현재 할당된 색을 담은, 노드를 키로 하는 딕셔너리입니다. 이 함수는 `G`의 모든 노드에 대한 이터러블을 반환해야 합니다.

      전략 함수가 이터레이터 제너레이터이면(즉 `yield` 문이 있는 함수이면), 이 함수가 색을 탐욕적으로 선택하므로 `colors` 딕셔너리가 각 `yield` 이후에 갱신된다는 점을 기억하세요.

      `strategy`가 문자열이면 다음 중 하나여야 하며, 각각 내장 전략 함수 중 하나를 나타냅니다.

      - `'largest_first'`
      - `'random_sequential'`
      - `'smallest_last'`
      - `'independent_set'`
      - `'connected_sequential_bfs'`
      - `'connected_sequential_dfs'`
      - `'connected_sequential'`(앞 전략의 별칭)
      - `'saturation_largest_first'`
      - `'DSATUR'`(앞 전략의 별칭)

    **interchange: bool**
      `True`로 설정하면 [[3]](#r3570b859f9f4-3)에 설명된 색 교환 알고리즘을 사용합니다.

      `saturation_largest_first`와 `independent_set`은 교환(interchange)과 함께 동작하지 않는다는 점에 유의하세요. 또한 직접 만든 전략 함수와 함께 교환을 사용하면 `colors` 인수의 값에 의존할 수 없습니다.

  **반환값:**
    **노드를 나타내는 키와 다음을 나타내는 값을 가진 딕셔너리입니다.**

    **해당하는 색칠.**

  **예외:**
    **NetworkXPointlessConcept**
      `strategy`가 `saturation_largest_first` 또는 `independent_set`이고 `interchange`가 `True`인 경우.

  참고 문헌

  [[1](#id1)]

  Adrian Kosowski, and Krzysztof Manuszewski,
  Classical Coloring of Graphs, Graph Colorings, 2-19, 2004.
  ISBN 0-8218-3458-4.

  [[2](#id2)]

  David W. Matula, and Leland L. Beck, “Smallest-last
  ordering and clustering and graph coloring algorithms.” *J. ACM* 30,
  3 (July 1983), 417–427. <<https://doi.org/10.1145/2402.322385>>

  [[3](#id3)]

  Maciej M. Sysło, Narsingh Deo, Janusz S. Kowalik,
  Discrete Optimization Algorithms with Pascal Programs, 415-424, 1983.
  ISBN 0-486-45353-7.

  예제

  ```python
  >>> G = nx.cycle_graph(4)
  >>> d = nx.coloring.greedy_color(G, strategy="largest_first")
  >>> d in [{0: 0, 1: 1, 2: 0, 3: 1}, {0: 1, 1: 0, 2: 1, 3: 0}]
  True
  ```
