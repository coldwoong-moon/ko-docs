<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.transitive_reduction.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# transitive_reduction

**transitive_reduction(*G*)**
  유향 그래프의 추이적 축소를 반환합니다.

  G = (V,E)의 추이적 축소(transitive reduction)는 그래프 G- = (V,E-)로, V의 모든 v,w에 대해 간선 (v,w)가 E-에 있을 필요충분조건은 (v,w)가 E에 있고 G에 v에서 w로 가는 길이가 1보다 큰 경로가 없는 것입니다.

  **매개변수:**
    **G : NetworkX DiGraph**
      유향 비순환 그래프(DAG)

  **반환값:**
    **NetworkX DiGraph**
      `G`의 추이적 축소입니다.

  **예외:**
    **NetworkXError**
      `G`가 유향 비순환 그래프(DAG)가 아니면 추이적 축소가 유일하게 정의되지 않으며 `NetworkXError` 예외가 발생합니다.

  참고 문헌

  <https://en.wikipedia.org/wiki/Transitive_reduction>

  예제

  DiGraph에 추이적 축소를 수행하려면 다음과 같이 합니다.

  ```python
  >>> DG = nx.DiGraph([(1, 2), (2, 3), (1, 3)])
  >>> TR = nx.transitive_reduction(DG)
  >>> list(TR.edges)
  [(1, 2), (2, 3)]
  ```

  불필요한 데이터 복사를 피하기 위해 이 구현은 노드/간선 데이터가 있는 DiGraph를 반환하지 않습니다. DiGraph에 추이적 축소를 수행하고 노드/간선 데이터를 옮기려면 다음과 같이 합니다.

  ```python
  >>> DG = nx.DiGraph()
  >>> DG.add_edges_from([(1, 2), (2, 3), (1, 3)], color="red")
  >>> TR = nx.transitive_reduction(DG)
  >>> TR.add_nodes_from(DG.nodes(data=True))
  >>> TR.add_edges_from((u, v, DG.edges[u, v]) for u, v in TR.edges)
  >>> list(TR.edges(data=True))
  [(1, 2, {'color': 'red'}), (2, 3, {'color': 'red'})]
  ```
