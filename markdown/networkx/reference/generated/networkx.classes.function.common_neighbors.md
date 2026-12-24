<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.common_neighbors.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# common_neighbors

**common_neighbors(*G*, *u*, *v*)**
  그래프에 있는 두 노드의 공통 이웃을 반환합니다.

  **매개변수:**
    **G : graph**
      NetworkX 무향 그래프입니다.

    **u, v : nodes**
      그래프의 노드입니다.

  **반환값:**
    **cnbors : set**
      그래프에서 u와 v의 공통 이웃 집합입니다.

  **예외:**
    **NetworkXError**
      u 또는 v가 그래프의 노드가 아닌 경우.

  예제

  ```python
  >>> G = nx.complete_graph(5)
  >>> sorted(nx.common_neighbors(G, 0, 1))
  [2, 3, 4]
  ```
