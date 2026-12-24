<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.topological_sort.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# topological_sort

**topological_sort(*G*)**
  위상 정렬된 순서로 노드의 제너레이터를 반환합니다.

  위상 정렬은 유향 그래프의 노드를 나열한 순열로, u에서 v로 가는 간선이 있으면 위상 정렬 순서에서 u가 v보다 앞에 나타납니다. 이러한 순열은 유일하지 않습니다. 이 순서는 그래프에 유향 사이클이 없을 때만 유효합니다.

  **매개변수:**
    **G : NetworkX 유향 그래프입니다.**
      유향 비순환 그래프(DAG)

  **산출값:**
    **nodes**
      노드를 위상 정렬 순서로 내놓습니다.

  **예외:**
    **NetworkXError**
      위상 정렬은 유향 그래프에 대해서만 정의됩니다. 그래프 `G`가 무향이면 `NetworkXError`가 발생합니다.

    **NetworkXUnfeasible**
      `G`가 유향 비순환 그래프(DAG)가 아니면 위상 정렬이 존재하지 않으며 `NetworkXUnfeasible` 예외가 발생합니다. 반환된 이터레이터를 처리하는 동안 `G`가 변경되는 경우에도 이 예외가 발생할 수 있습니다.

    **RuntimeError**
      반환된 이터레이터를 처리하는 동안 `G`가 변경되는 경우.

  더 보기

  **[`is_directed_acyclic_graph`](networkx.algorithms.dag.is_directed_acyclic_graph.md#networkx.algorithms.dag.is_directed_acyclic_graph "networkx.algorithms.dag.is_directed_acyclic_graph"), [`lexicographical_topological_sort`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.lexicographical_topological_sort.html)**

  참고 사항

  이 함수는 제너레이터를 반환합니다. 따라서 순환 그래프에 대한 NetworkXUnfeasible 같은 예외는 함수를 호출하는 즉시 발생하지 않고, 반환된 제너레이터를 반복하는 동안 발생할 수 있습니다.

  이 알고리즘은 “Introduction to Algorithms: A Creative Approach” [[1]](#r240e1249e547-1)의 설명과 증명을 바탕으로 합니다.

  참고 문헌

  [[1](#id1)]

  Manber, U. (1989).
  *Introduction to Algorithms - A Creative Approach.* Addison-Wesley.

  예제

  위상 정렬의 역순을 얻으려면 다음과 같이 합니다.

  ```python
  >>> DG = nx.DiGraph([(1, 2), (2, 3)])
  >>> list(reversed(list(nx.topological_sort(DG))))
  [3, 2, 1]
  ```

  DiGraph에서 간선이 작업/입력을 나타내고 노드가 작업을 시작하는 사람/프로세스를 나타내는 것이 자연스럽다면, topological_sort는 필요한 것과 조금 다릅니다. 작업을 노드로 바꾸고 의존 관계를 간선으로 나타내야 합니다. 그 결과는 일종의 간선 위상 정렬입니다. 이 작업은 다음과 같이 [`networkx.line_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.generators.line.line_graph.html)로 할 수 있습니다.

  ```python
  >>> list(nx.topological_sort(nx.line_graph(DG)))
  [(1, 2), (2, 3)]
  ```
