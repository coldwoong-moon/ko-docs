<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.number_of_nodes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.number_of_nodes

**Graph.number_of_nodes()**
  그래프의 노드 수를 반환합니다.

  **반환값:**
    **nnodes : int**
      그래프의 노드 수입니다.

  더 보기

  **[`order`](networkx.Graph.order.md#networkx.Graph.order "networkx.Graph.order")**
    동일한 메서드입니다.

  **[`__len__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.__len__.html)**
    동일한 메서드입니다.

  예제

  ```python
  >>> G = nx.path_graph(3)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.number_of_nodes()
  3
  ```
