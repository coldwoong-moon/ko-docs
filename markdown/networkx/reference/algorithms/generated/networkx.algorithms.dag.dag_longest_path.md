<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.dag_longest_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dag_longest_path

**dag_longest_path(*G*, *weight='weight'*, *default_weight=1*, *topo_order=None*)**
  유향 비순환 그래프(DAG)에서 가장 긴 경로를 반환합니다.

  `G`에 `weight` 속성이 있는 간선이 있으면 그 간선 데이터를 가중치 값으로 사용합니다.

  **매개변수:**
    **G : NetworkX DiGraph**
      유향 비순환 그래프(DAG)

    **weight : str, optional**
      가중치로 사용할 간선 데이터 키입니다.

    **default_weight : int, optional**
      weight 속성이 없는 간선의 가중치입니다.

    **topo_order: list or tuple, optional**
      `G`의 위상 순서입니다(None이면 함수가 계산합니다).

  **반환값:**
    **list**
      가장 긴 경로입니다.

  **예외:**
    **NetworkXNotImplemented**
      `G`가 유향 그래프가 아닌 경우.

  더 보기

  **[`dag_longest_path_length`](networkx.algorithms.dag.dag_longest_path_length.md#networkx.algorithms.dag.dag_longest_path_length "networkx.algorithms.dag.dag_longest_path_length")**

  예제

  ```python
  >>> DG = nx.DiGraph(
  ...     [(0, 1, {"cost": 1}), (1, 2, {"cost": 1}), (0, 2, {"cost": 42})]
  ... )
  >>> list(nx.all_simple_paths(DG, 0, 2))
  [[0, 1, 2], [0, 2]]
  >>> nx.dag_longest_path(DG)
  [0, 1, 2]
  >>> nx.dag_longest_path(DG, weight="cost")
  [0, 2]
  ```

  유효한 위상 순서가 여러 개 있는 경우 `topo_order`를 사용하여 특정 순서를 지정할 수 있습니다.

  ```python
  >>> DG = nx.DiGraph([(0, 1), (0, 2)])
  >>> sorted(nx.all_topological_sorts(DG))  # Valid topological orderings
  [[0, 1, 2], [0, 2, 1]]
  >>> nx.dag_longest_path(DG, topo_order=[0, 1, 2])
  [0, 1]
  >>> nx.dag_longest_path(DG, topo_order=[0, 2, 1])
  [0, 2]
  ```
