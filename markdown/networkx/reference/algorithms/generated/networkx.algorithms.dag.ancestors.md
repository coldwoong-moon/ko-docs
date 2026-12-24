<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.ancestors.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# ancestors

**ancestors(*G*, *source*)**
  `G`에서 `source`로 가는 경로가 있는 모든 노드를 반환합니다.

  **매개변수:**
    **G : NetworkX Graph**

    **source : `G`의 노드 : 다음 그래프의 노드:**

  **반환값:**
    **set()**
      `G`에서 `source`의 조상입니다.

  **예외:**
    **NetworkXError**
      노드 `source`가 `G`에 없는 경우.

  더 보기

  **[`descendants`](networkx.algorithms.dag.descendants.md#networkx.algorithms.dag.descendants "networkx.algorithms.dag.descendants")**

  예제

  ```python
  >>> DG = nx.path_graph(5, create_using=nx.DiGraph)
  >>> sorted(nx.ancestors(DG, 2))
  [0, 1]
  ```

  `source` 노드는 자기 자신의 조상이 아니지만, 다음과 같이 직접 포함할 수 있습니다.

  ```python
  >>> sorted(nx.ancestors(DG, 2) | {2})
  [0, 1, 2]
  ```
