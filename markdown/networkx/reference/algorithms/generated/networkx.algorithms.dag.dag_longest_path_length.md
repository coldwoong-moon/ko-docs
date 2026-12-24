<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.dag_longest_path_length.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dag_longest_path_length

**dag_longest_path_length(*G*, *weight='weight'*, *default_weight=1*)**
  DAG에서 가장 긴 경로의 길이를 반환합니다.

  **매개변수:**
    **G : NetworkX DiGraph**
      유향 비순환 그래프(DAG)

    **weight : string, optional**
      가중치로 사용할 간선 데이터 키입니다.

    **default_weight : int, optional**
      weight 속성이 없는 간선의 가중치입니다.

  **반환값:**
    **int**
      가장 긴 경로의 길이입니다.

  **예외:**
    **NetworkXNotImplemented**
      `G`가 유향 그래프가 아닌 경우.

  더 보기

  **[`dag_longest_path`](networkx.algorithms.dag.dag_longest_path.md#networkx.algorithms.dag.dag_longest_path "networkx.algorithms.dag.dag_longest_path")**

  예제

  ```python
  >>> DG = nx.DiGraph(
  ...     [(0, 1, {"cost": 1}), (1, 2, {"cost": 1}), (0, 2, {"cost": 42})]
  ... )
  >>> list(nx.all_simple_paths(DG, 0, 2))
  [[0, 1, 2], [0, 2]]
  >>> nx.dag_longest_path_length(DG)
  2
  >>> nx.dag_longest_path_length(DG, weight="cost")
  42
  ```
