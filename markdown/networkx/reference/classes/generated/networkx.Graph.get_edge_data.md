<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.get_edge_data.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.get_edge_data

**Graph.get_edge_data(*u*, *v*, *default=None*)**
  간선 (u, v)와 연관된 속성 딕셔너리를 반환합니다.

  간선이 존재하지 않을 때 예외가 발생하는 대신 default를 반환한다는 점을 제외하면 `G[u][v]`와 동일합니다.

  **매개변수:**
    **u, v : nodes**

    **default: 임의의 Python 객체 (default=None)**
      간선 (u, v)를 찾을 수 없을 때 반환할 값입니다.

  **반환값:**
    **edge_dict : 딕셔너리**
      간선 속성 딕셔너리입니다.

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G[0][1]
  {}
  ```

  경고: `G[u][v]`에 할당하는 것은 허용되지 않습니다. 하지만 속성 `G[u][v]['foo']`에 할당하는 것은 안전합니다.

  ```python
  >>> G[0][1]["weight"] = 7
  >>> G[0][1]["weight"]
  7
  >>> G[1][0]["weight"]
  7
  ```

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.get_edge_data(0, 1)  # default edge data is {}
  {}
  >>> e = (0, 1)
  >>> G.get_edge_data(*e)  # tuple form
  {}
  >>> G.get_edge_data("a", "b", default=0)  # edge not in graph, return 0
  0
  ```
