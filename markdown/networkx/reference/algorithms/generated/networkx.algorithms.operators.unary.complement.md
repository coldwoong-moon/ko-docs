<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.unary.complement.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# complement

**complement(*G*)**
  G의 여그래프를 반환합니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

  **반환값:**
    **GC : 새 그래프입니다.**

  참고 사항

  [`complement`](#networkx.algorithms.operators.unary.complement "networkx.algorithms.operators.unary.complement")는 자기 루프를 만들지 않으며, MultiGraph에서 평행 간선도 만들지 않습니다.

  그래프, 노드, 간선의 데이터는 새 그래프로 전파되지 않습니다.

  예제

  ```python
  >>> G = nx.Graph([(1, 2), (1, 3), (2, 3), (3, 4), (3, 5)])
  >>> G_complement = nx.complement(G)
  >>> G_complement.edges()  # This shows the edges of the complemented graph
  EdgeView([(1, 4), (1, 5), (2, 4), (2, 5), (4, 5)])
  ```
