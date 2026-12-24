<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.find_cliques.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# find_cliques

**find_cliques(*G*, *nodes=None*)**
  무향 그래프의 모든 극대 클릭을 반환합니다.

  각 노드 *n*에 대해 *n의 극대 클리크(maximal clique)*는 *n*을 포함하는 가장 큰 완전 부분 그래프입니다. 가장 큰 극대 클리크를 *최대 클리크(maximum clique)*라고 부르기도 합니다.

  이 함수는 클리크에 대한 이터레이터를 반환하며, 각 클리크는 노드의 리스트입니다. 반복적(iterative) 구현이므로 재귀 깊이 문제가 생기지 않습니다.

  이 함수는 [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)의 리스트를 받으며, 이 [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)를 모두 포함하는 극대 클리크만 반환합니다. 특정 클리크만 필요하다면 실행 시간을 크게 줄일 수 있습니다.

  **매개변수:**
    **G : NetworkX graph**
      무향 그래프입니다.

    **nodes : list, optional (default=None)**
      제공하면 [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)의 모든 노드를 포함하는 *극대 클리크*만 산출합니다. [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html) 자체가 클리크가 아니면 ValueError가 발생합니다.

  **반환값:**
    **iterator**
      극대 클리크에 대한 이터레이터이며, 각 클리크는 `G`의 노드 리스트입니다. [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)를 제공하면 [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)의 모든 노드를 포함하는 극대 클리크만 반환합니다. 클리크의 순서는 임의입니다.

  **예외:**
    **ValueError**
      [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)가 클리크가 아닌 경우.

  더 보기

  **[`find_cliques_recursive`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.find_cliques_recursive.html)**
    같은 알고리즘의 재귀 버전입니다.

  참고 사항

  모든 극대 클리크의 리스트를 얻으려면 `list(find_cliques(G))`를 사용하세요. 하지만 최악의 경우 이 리스트의 길이가 그래프의 노드 수에 대해 지수적으로 커질 수 있다는 점에 유의하세요. 이 함수는 탐색하는 동안 현재 후보 노드 리스트만 메모리에 유지해 모든 클리크를 메모리에 저장하지 않습니다.

  이 구현은 Bron과 Kerbosch(1973) [[1]](#r4a53046bf0ec-1)가 발표한 알고리즘에 기반하며, Tomita, Tanaka, Takahashi(2006) [[2]](#r4a53046bf0ec-2)가 수정하고 Cazals와 Karande(2008) [[3]](#r4a53046bf0ec-3)가 논의한 형태를 따릅니다. 재귀 스택 깊이 문제를 피하기 위해 참고 문헌에서 사용한 재귀를 본질적으로 풀어 쓴 것입니다(재귀 구현은 [`find_cliques_recursive()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.clique.find_cliques_recursive.html)를 참고하세요).

  클리크는 관례상 자기 루프와 평행 간선을 포함해 정의하지 않으므로 이 알고리즘은 그러한 간선을 무시합니다.

  참고 문헌

  [[1](#id1)]

  Bron, C. and Kerbosch, J.
  “Algorithm 457: finding all cliques of an undirected graph”.
  *Communications of the ACM* 16, 9 (Sep. 1973), 575–577.
  <<http://portal.acm.org/citation.cfm?doid=362342.362367>>

  [[2](#id2)]

  Etsuji Tomita, Akira Tanaka, Haruhisa Takahashi,
  “The worst-case time complexity for generating all maximal
  cliques and computational experiments”,
  *Theoretical Computer Science*, Volume 363, Issue 1,
  Computing and Combinatorics,
  10th Annual International Conference on
  Computing and Combinatorics (COCOON 2004), 25 October 2006, Pages 28–42
  <<https://doi.org/10.1016/j.tcs.2006.06.015>>

  [[3](#id3)]

  F. Cazals, C. Karande,
  “A note on the problem of reporting maximal cliques”,
  *Theoretical Computer Science*,
  Volume 407, Issues 1–3, 6 November 2008, Pages 564–568,
  <<https://doi.org/10.1016/j.tcs.2008.05.010>>

  예제

  ```python
  >>> from pprint import pprint  # For nice dict formatting
  >>> G = nx.karate_club_graph()
  >>> sum(1 for c in nx.find_cliques(G))  # The number of maximal cliques in G
  36
  >>> max(nx.find_cliques(G), key=len)  # The largest maximal clique in G
  [0, 1, 2, 3, 13]
  ```

  가장 큰 극대 클리크의 크기를 그래프의 *클리크 수(clique number)*라고 하며, 다음과 같이 바로 구할 수 있습니다.

  ```python
  >>> max(len(c) for c in nx.find_cliques(G))
  5
  ```

  `G`에서 주어진 노드를 포함하는 극대 클리크의 수도 계산할 수 있습니다. 다음은 노드를 키로 하고, `G`에서 그 노드를 포함하는 극대 클리크의 수를 값으로 하는 딕셔너리를 만듭니다.

  ```python
  >>> from collections import Counter
  >>> from itertools import chain
  >>> counts = Counter(chain.from_iterable(nx.find_cliques(G)))
  >>> pprint(dict(counts))
  {0: 13,
   1: 6,
   2: 7,
   3: 3,
   4: 2,
   5: 3,
   6: 3,
   7: 1,
   8: 3,
   9: 2,
   10: 2,
   11: 1,
   12: 1,
   13: 2,
   14: 1,
   15: 1,
   16: 1,
   17: 1,
   18: 1,
   19: 2,
   20: 1,
   21: 1,
   22: 1,
   23: 3,
   24: 2,
   25: 2,
   26: 1,
   27: 3,
   28: 2,
   29: 2,
   30: 2,
   31: 4,
   32: 9,
   33: 14}
  ```

  또는 비슷하게 `G`에서 주어진 노드를 포함하는 극대 클리크를 구할 수 있습니다. 예를 들어 노드 31을 포함하는 극대 클리크 4개는 다음과 같습니다.

  ```python
  >>> [c for c in nx.find_cliques(G) if 31 in c]
  [[0, 31], [33, 32, 31], [33, 28, 31], [24, 25, 31]]
  ```
