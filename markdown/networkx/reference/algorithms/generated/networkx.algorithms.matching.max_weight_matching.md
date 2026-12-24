<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.matching.max_weight_matching.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# max_weight_matching

**max_weight_matching(*G*, *maxcardinality=False*, *weight='weight'*)**
  G의 최대 가중 매칭을 계산합니다.

  매칭은 어떤 노드도 두 번 이상 나타나지 않는 간선의 부분집합입니다. 매칭의 가중치는 매칭에 속한 간선의 가중치 합입니다. 극대 매칭은 간선을 더 추가하면 매칭이 아니게 되는 매칭입니다. 매칭의 크기(cardinality)는 매칭된 간선의 수입니다.

  **매개변수:**
    **G : NetworkX graph**
      무향 그래프입니다.

    **maxcardinality: bool, optional (default=False)**
      maxcardinality가 True이면 모든 최대 크기 매칭 중에서 가중치가 최대인 최대 크기 매칭을 계산합니다.

    **weight: string, optional (default=’weight’)**
      간선 가중치에 해당하는 간선 데이터 키입니다. 키를 찾을 수 없으면 가중치로 1을 사용합니다.

  **반환값:**
    **matching : set**
      그래프의 극대 매칭입니다.

  참고 사항

  G에 weight 속성이 있는 간선이 있으면 그 간선 데이터를 가중치 값으로 사용하고, 그렇지 않으면 가중치를 1로 가정합니다.

  이 함수의 실행 시간은 O(number_of_nodes ** 3)입니다.

  모든 간선 가중치가 정수이면 알고리즘은 정수 계산만 사용합니다. 부동소수점 가중치를 사용하면 수치 정밀도 오차 때문에 최적에 조금 못 미치는 매칭을 반환할 수 있습니다.

  이 방법은 증가 경로를 찾는 “blossom” 방법과 최대 가중치 매칭을 찾는 “primal-dual” 방법을 바탕으로 하며, 두 방법 모두 Jack Edmonds가 고안했습니다 [[1]](#r369ec91b6902-1).

  이분 그래프는 [`networkx.algorithms.bipartite.matching`](../bipartite.md#module-networkx.algorithms.bipartite.matching "networkx.algorithms.bipartite.matching")에 있는 함수로도 매칭할 수 있습니다.

  참고 문헌

  [[1](#id1)]

  “Efficient Algorithms for Finding Maximum Matching in Graphs”,
  Zvi Galil, ACM Computing Surveys, 1986.

  예제

  ```python
  >>> G = nx.Graph()
  >>> edges = [(1, 2, 6), (1, 3, 2), (2, 3, 1), (2, 4, 7), (3, 5, 9), (4, 5, 3)]
  >>> G.add_weighted_edges_from(edges)
  >>> sorted(nx.max_weight_matching(G))
  [(2, 4), (5, 3)]
  ```
