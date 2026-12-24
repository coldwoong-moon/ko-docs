<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.intersection.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# intersection

**intersection(*G*, *H*)**
  G와 H 모두에 존재하는 노드와 간선만 포함하는 새 그래프를 반환합니다.

  **매개변수:**
    **G,H : graph**
      NetworkX 그래프입니다. G와 H의 노드 집합은 서로 달라도 되지만, 둘 다 그래프이거나 둘 다 다중 그래프여야 합니다.

  **반환값:**
    **GH : G와 같은 유형의 새 그래프입니다.**

  **예외:**
    **NetworkXError**
      하나는 MultiGraph이고 다른 하나는 그래프인 경우.

  참고 사항

  그래프, 노드, 간선의 속성은 새 그래프로 복사되지 않습니다. G의 속성(간선 데이터 포함)를 가진 G와 H의 교집합 그래프를 새로 만들려면 다음과 같이 remove_nodes_from()을 사용하세요.

  ```python
  >>> G = nx.path_graph(3)
  >>> H = nx.path_graph(5)
  >>> R = G.copy()
  >>> R.remove_nodes_from(n for n in G if n not in H)
  >>> R.remove_edges_from(e for e in G.edges if e not in H.edges)
  ```

  예제

  ```python
  >>> G = nx.Graph([(0, 1), (0, 2), (1, 2)])
  >>> H = nx.Graph([(0, 3), (1, 2), (2, 3)])
  >>> R = nx.intersection(G, H)
  >>> R.nodes
  NodeView((0, 1, 2))
  >>> R.edges
  EdgeView([(1, 2)])
  ```
