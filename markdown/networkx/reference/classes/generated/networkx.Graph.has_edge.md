<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.has_edge.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.has_edge

**Graph.has_edge(*u*, *v*)**
  간선 (u, v)가 그래프에 있으면 True를 반환합니다.

  KeyError 예외가 발생하지 않는다는 점을 제외하면 `v in G[u]`와 같습니다.

  **매개변수:**
    **u, v : nodes**
      노드는 예를 들어 문자열이나 숫자일 수 있습니다. 노드는 해시 가능한 (그리고 None이 아닌) Python 객체여야 합니다.

  **반환값:**
    **edge_ind : bool**
      간선이 그래프에 있으면 True, 그렇지 않으면 False입니다.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.has_edge(0, 1)  # using two nodes
  True
  >>> e = (0, 1)
  >>> G.has_edge(*e)  #  e is a 2-tuple (u, v)
  True
  >>> e = (0, 1, {"weight": 7})
  >>> G.has_edge(*e[:2])  # e is a 3-tuple (u, v, data_dictionary)
  True
  ```

  다음 구문들은 동등합니다.

  ```python
  >>> G.has_edge(0, 1)
  True
  >>> 1 in G[0]  # though this gives KeyError if 0 not in G
  True
  ```
