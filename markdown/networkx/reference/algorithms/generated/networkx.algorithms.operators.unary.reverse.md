<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.unary.reverse.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# reverse

**reverse(*G*, *copy=True*)**
  G의 역방향 유향 그래프를 반환합니다.

  **매개변수:**
    **G : 유향 그래프**
      NetworkX 유향 그래프입니다.

    **copy : bool**
      True이면 새 그래프를 반환합니다. False이면 그래프를 제자리에서 뒤집습니다.

  **반환값:**
    **H : 유향 그래프**
      뒤집은 G입니다.

  **예외:**
    **NetworkXError**
      그래프가 무향인 경우.

  예제

  ```python
  >>> G = nx.DiGraph([(1, 2), (1, 3), (2, 3), (3, 4), (3, 5)])
  >>> G_reversed = nx.reverse(G)
  >>> G_reversed.edges()
  OutEdgeView([(2, 1), (3, 1), (3, 2), (4, 3), (5, 3)])
  ```
