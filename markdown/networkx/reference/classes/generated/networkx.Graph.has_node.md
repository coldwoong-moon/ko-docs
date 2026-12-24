<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.has_node.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.has_node

**Graph.has_node(*n*)**
  그래프에 노드 n이 있으면 True를 반환합니다.

  `n in G`와 동일합니다.

  **매개변수:**
    **n : 노드**

  예제

  ```python
  >>> G = nx.path_graph(3)  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.has_node(0)
  True
  ```

  다음을 사용하는 것이 더 읽기 쉽고 간단합니다.

  ```python
  >>> 0 in G
  True
  ```
