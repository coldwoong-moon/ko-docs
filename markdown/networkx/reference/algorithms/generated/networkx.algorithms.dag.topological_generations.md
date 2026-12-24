<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.topological_generations.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# topological_generations

**topological_generations(*G*)**
  DAG를 세대로 계층화합니다.

  위상 세대(topological generation)는 노드의 모음으로, 각 세대에 속한 노드의 조상은 반드시 이전 세대에 있고 노드의 자손은 반드시 이후 세대에 있습니다. 노드는 속할 수 있는 가장 이른 세대에 놓이는 것이 보장됩니다.

  **매개변수:**
    **G : NetworkX 유향 그래프입니다.**
      유향 비순환 그래프(DAG)

  **산출값:**
    **sets of nodes**
      각 세대를 나타내는 노드 집합을 내놓습니다.

  **예외:**
    **NetworkXError**
      세대는 유향 그래프에 대해서만 정의됩니다. 그래프 `G`가 무향이면 `NetworkXError`가 발생합니다.

    **NetworkXUnfeasible**
      `G`가 유향 비순환 그래프(DAG)가 아니면 위상 세대가 존재하지 않으며 `NetworkXUnfeasible` 예외가 발생합니다. 반환된 이터레이터를 처리하는 동안 `G`가 변경되는 경우에도 이 예외가 발생할 수 있습니다.

    **RuntimeError**
      반환된 이터레이터를 처리하는 동안 `G`가 변경되는 경우.

  더 보기

  **[`topological_sort`](networkx.algorithms.dag.topological_sort.md#networkx.algorithms.dag.topological_sort "networkx.algorithms.dag.topological_sort")**

  참고 사항

  이 함수는 제너레이터를 반환합니다. 따라서 순환 그래프에 대한 NetworkXUnfeasible 같은 예외는 함수를 호출하는 즉시 발생하지 않고, 반환된 제너레이터를 반복하는 동안 발생할 수 있습니다.

  노드가 속한 세대는 그 노드에서 가장 먼 리프 노드까지의 최대 경로 거리를 구하여 알아낼 수도 있습니다. 이 함수에서는 `enumerate(topological_generations(G))`를 사용하여 그 값을 얻을 수 있습니다.

  예제

  ```python
  >>> DG = nx.DiGraph([(2, 1), (3, 1)])
  >>> [sorted(generation) for generation in nx.topological_generations(DG)]
  [[2, 3], [1]]
  ```
