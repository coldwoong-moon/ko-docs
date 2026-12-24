<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_forest.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# is_forest

**is_forest(*G*)**
  `G`가 포레스트이면 True를 반환합니다.

  포리스트는 무향 사이클이 없는 그래프입니다.

  유향 그래프의 경우 기저 그래프가 포리스트이면 `G`는 포리스트입니다. 기저 그래프는 각 유향 간선을 다중 그래프의 무향 간선 하나로 취급하여 얻습니다.

  **매개변수:**
    **G : graph**
      검사할 그래프입니다.

  **반환값:**
    **b : bool**
      `G`가 포리스트이면 True인 불리언입니다.

  **예외:**
    **NetworkXPointlessConcept**
      `G`가 비어 있는 경우.

  더 보기

  **[`is_branching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_branching.html)**

  참고 사항

  다른 관례에서는 유향 포리스트를 *polyforest*라고 하며, 이때 *forest*는 *branching*에 해당합니다.

  예제

  ```python
  >>> G = nx.Graph()
  >>> G.add_edges_from([(1, 2), (1, 3), (2, 4), (2, 5)])
  >>> nx.is_forest(G)
  True
  >>> G.add_edge(4, 1)
  >>> nx.is_forest(G)
  False
  ```
