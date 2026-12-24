<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.number_of_edges.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.number_of_edges

**Graph.number_of_edges(*u=None*, *v=None*)**
  두 노드 사이의 간선 수를 반환합니다.

  **매개변수:**
    **u, v : nodes, optional (default=all edges)**
      u와 v를 지정하면 u와 v 사이의 간선 수를 반환합니다. 그렇지 않으면 모든 간선의 총수를 반환합니다.

  **반환값:**
    **nedges : int**
      그래프의 간선 수입니다. 노드 `u`와 `v`를 지정하면 두 노드 사이의 간선 수를 반환합니다. 유향 그래프이면 `u`에서 `v`로 가는 간선의 수만 반환합니다.

  더 보기

  **[`size`](networkx.Graph.size.md#networkx.Graph.size "networkx.Graph.size")**

  예제

  무향 그래프에서 이 메서드는 그래프의 총 간선 수를 셉니다.

  ```python
  >>> G = nx.path_graph(4)
  >>> G.number_of_edges()
  3
  ```

  두 노드를 지정하면 두 노드를 잇는 간선의 총수를 셉니다.

  ```python
  >>> G.number_of_edges(0, 1)
  1
  ```

  유향 그래프에서 이 메서드는 `u`에서 `v`로 가는 유향 간선의 총수를 셀 수 있습니다.

  ```python
  >>> G = nx.DiGraph()
  >>> G.add_edge(0, 1)
  >>> G.add_edge(1, 0)
  >>> G.number_of_edges(0, 1)
  1
  ```
