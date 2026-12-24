<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.community.centrality.girvan_newman.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# girvan_newman

**girvan_newman(*G*, *most_valuable_edge=None*)**
  Girvan–Newman 방법을 사용해 그래프에서 커뮤니티를 찾습니다.

  **매개변수:**
    **G : NetworkX graph**

    **most_valuable_edge : function**
      그래프를 입력으로 받아 간선을 출력하는 함수입니다. 이 함수가 반환하는 간선은 알고리즘의 반복마다 다시 계산되고 제거됩니다.

      지정하지 않으면 [`networkx.edge_betweenness_centrality()`](networkx.algorithms.centrality.edge_betweenness_centrality.md)가 가장 높은 간선을 사용합니다.

  **반환값:**
    **iterator**
      `G`의 노드 집합으로 이루어진 튜플에 대한 이터레이터입니다. 각 노드 집합은 커뮤니티이고, 각 튜플은 알고리즘의 특정 수준에서의 커뮤니티 시퀀스입니다.

  참고 사항

  Girvan–Newman 알고리즘은 원래 그래프에서 간선을 점진적으로 제거해 커뮤니티를 탐지합니다. 이 알고리즘은 각 단계에서 “가장 가치 있는” 간선, 전통적으로는 매개 중심성이 가장 높은 간선을 제거합니다. 그래프가 조각으로 나뉘면서 긴밀하게 짜인 커뮤니티 구조가 드러나며, 그 결과를 덴드로그램으로 나타낼 수 있습니다.

  예제

  첫 번째 커뮤니티 쌍을 얻으려면 다음과 같이 합니다:

  ```python
  >>> G = nx.path_graph(10)
  >>> comp = nx.community.girvan_newman(G)
  >>> tuple(sorted(c) for c in next(comp))
  ([0, 1, 2, 3, 4], [5, 6, 7, 8, 9])
  ```

  처음 *k*개의 커뮤니티 튜플만 얻으려면 [`itertools.islice()`](../../../../python/library/itertools.md#itertools.islice "(in Python v3.15)")를 사용합니다:

  ```python
  >>> import itertools
  >>> G = nx.path_graph(8)
  >>> k = 2
  >>> comp = nx.community.girvan_newman(G)
  >>> for communities in itertools.islice(comp, k):
  ...     print(tuple(sorted(c) for c in communities))
  ...
  ([0, 1, 2, 3], [4, 5, 6, 7])
  ([0, 1], [2, 3], [4, 5, 6, 7])
  ```

  커뮤니티의 수가 *k*보다 커지면 커뮤니티 튜플을 그만 얻으려면 [`itertools.takewhile()`](../../../../python/library/itertools.md#itertools.takewhile "(in Python v3.15)")을 사용합니다:

  ```python
  >>> import itertools
  >>> G = nx.path_graph(8)
  >>> k = 4
  >>> comp = nx.community.girvan_newman(G)
  >>> limited = itertools.takewhile(lambda c: len(c) <= k, comp)
  >>> for communities in limited:
  ...     print(tuple(sorted(c) for c in communities))
  ...
  ([0, 1, 2, 3], [4, 5, 6, 7])
  ([0, 1], [2, 3], [4, 5, 6, 7])
  ([0, 1], [2, 3], [4, 5], [6, 7])
  ```

  가중치만을 기준으로 제거할 간선을 선택하려면 다음과 같이 합니다:

  ```python
  >>> from operator import itemgetter
  >>> G = nx.path_graph(10)
  >>> edges = G.edges()
  >>> nx.set_edge_attributes(G, {(u, v): v for u, v in edges}, "weight")
  >>> def heaviest(G):
  ...     u, v, w = max(G.edges(data="weight"), key=itemgetter(2))
  ...     return (u, v)
  ...
  >>> comp = nx.community.girvan_newman(G, most_valuable_edge=heaviest)
  >>> tuple(sorted(c) for c in next(comp))
  ([0, 1, 2, 3, 4, 5, 6, 7, 8], [9])
  ```

  예를 들어 매개 중심성이 가장 높은 간선을 선택할 때 간선 가중치를 활용하려면 다음과 같이 합니다:

  ```python
  >>> from networkx import edge_betweenness_centrality as betweenness
  >>> def most_central_edge(G):
  ...     centrality = betweenness(G, weight="weight")
  ...     return max(centrality, key=centrality.get)
  ...
  >>> G = nx.path_graph(10)
  >>> comp = nx.community.girvan_newman(G, most_valuable_edge=most_central_edge)
  >>> tuple(sorted(c) for c in next(comp))
  ([0, 1, 2, 3, 4], [5, 6, 7, 8, 9])
  ```

  간선의 순위를 매기는 다른 알고리즘을 지정하려면 `most_valuable_edge` 키워드 인수를 사용합니다:

  ```python
  >>> from networkx import edge_betweenness_centrality
  >>> from random import random
  >>> def most_central_edge(G):
  ...     centrality = edge_betweenness_centrality(G)
  ...     max_cent = max(centrality.values())
  ...     # Scale the centrality values so they are between 0 and 1,
  ...     # and add some random noise.
  ...     centrality = {e: c / max_cent for e, c in centrality.items()}
  ...     # Add some random noise.
  ...     centrality = {e: c + random() for e, c in centrality.items()}
  ...     return max(centrality, key=centrality.get)
  ...
  >>> G = nx.path_graph(10)
  >>> comp = nx.community.girvan_newman(G, most_valuable_edge=most_central_edge)
  ```
