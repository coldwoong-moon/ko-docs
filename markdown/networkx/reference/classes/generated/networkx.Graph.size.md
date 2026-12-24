<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.size.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.size

**Graph.size(*weight=None*)**
  간선의 수 또는 모든 간선 가중치의 합을 반환합니다.

  **매개변수:**
    **weight : string or None, optional (default=None)**
      가중치로 사용할 숫자 값을 담은 간선 속성입니다. None이면 각 간선의 가중치는 1입니다.

  **반환값:**
    **size : 숫자**
      간선 수 또는 (weight 키워드를 제공한 경우) 총 가중치 합입니다.

      weight가 None이면 int를 반환합니다. 그렇지 않으면 float(또는 가중치가 더 일반적인 유형이면 더 일반적인 숫자)를 반환합니다.

  더 보기

  **[`number_of_edges`](networkx.Graph.number_of_edges.md#networkx.Graph.number_of_edges "networkx.Graph.number_of_edges")**

  예제

  ```python
  >>> G = nx.path_graph(4)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.size()
  3
  ```

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.add_edge("a", "b", weight=2)
  >>> G.add_edge("b", "c", weight=4)
  >>> G.size()
  2
  >>> G.size(weight="weight")
  6.0
  ```
