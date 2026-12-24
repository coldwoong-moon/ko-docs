<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_tree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# is_tree

**is_tree(*G*)**
  `G`가 트리이면 True를 반환합니다.

  트리는 무향 사이클이 없는 연결 그래프입니다.

  유향 그래프의 경우 기저 그래프가 트리이면 `G`는 트리입니다. 기저 그래프는 각 유향 간선을 다중 그래프의 무향 간선 하나로 취급하여 얻습니다.

  **매개변수:**
    **G : graph**
      검사할 그래프입니다.

  **반환값:**
    **b : bool**
      `G`가 트리이면 True인 불리언입니다.

  **예외:**
    **NetworkXPointlessConcept**
      `G`가 비어 있는 경우.

  더 보기

  **[`is_arborescence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.recognition.is_arborescence.html)**

  참고 사항

  다른 관례에서는 유향 트리를 *polytree*라고 하며, 이때 *tree*는 *arborescence*에 해당합니다.

  예제

  ```python
  >>> G = nx.Graph()
  >>> G.add_edges_from([(1, 2), (1, 3), (2, 4), (2, 5)])
  >>> nx.is_tree(G)  # n-1 edges
  True
  >>> G.add_edge(3, 4)
  >>> nx.is_tree(G)  # n edges
  False
  ```
