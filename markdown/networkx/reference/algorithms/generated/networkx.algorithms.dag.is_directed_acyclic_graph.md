<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.is_directed_acyclic_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# is_directed_acyclic_graph

**is_directed_acyclic_graph(*G*)**
  그래프 `G`가 유향 비순환 그래프(DAG)이면 True, 아니면 False를 반환합니다.

  **매개변수:**
    **G : NetworkX graph**

  **반환값:**
    **bool**
      `G`가 DAG이면 True, 그렇지 않으면 False입니다.

  더 보기

  **[`topological_sort`](networkx.algorithms.dag.topological_sort.md#networkx.algorithms.dag.topological_sort "networkx.algorithms.dag.topological_sort")**

  예제

  무향 그래프:

  ```python
  >>> G = nx.Graph([(1, 2), (2, 3)])
  >>> nx.is_directed_acyclic_graph(G)
  False
  ```

  사이클이 있는 유향 그래프:

  ```python
  >>> G = nx.DiGraph([(1, 2), (2, 3), (3, 1)])
  >>> nx.is_directed_acyclic_graph(G)
  False
  ```

  유향 비순환 그래프:

  ```python
  >>> G = nx.DiGraph([(1, 2), (2, 3)])
  >>> nx.is_directed_acyclic_graph(G)
  True
  ```
