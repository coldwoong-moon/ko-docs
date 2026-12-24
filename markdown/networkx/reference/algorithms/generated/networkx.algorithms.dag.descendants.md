<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.descendants.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# descendants

**descendants(*G*, *source*)**
  `G`에서 `source`에서 도달할 수 있는 모든 노드를 반환합니다.

  **매개변수:**
    **G : NetworkX Graph**

    **source : `G`의 노드 : 다음 그래프의 노드:**

  **반환값:**
    **set()**
      `G`에서 `source`의 자손입니다.

  **예외:**
    **NetworkXError**
      노드 `source`가 `G`에 없는 경우.

  더 보기

  **[`ancestors`](networkx.algorithms.dag.ancestors.md#networkx.algorithms.dag.ancestors "networkx.algorithms.dag.ancestors")**

  예제

  ```python
  >>> DG = nx.path_graph(5, create_using=nx.DiGraph)
  >>> sorted(nx.descendants(DG, 2))
  [3, 4]
  ```

  `source` 노드는 자기 자신의 자손이 아니지만, 다음과 같이 직접 포함할 수 있습니다.

  ```python
  >>> sorted(nx.descendants(DG, 2) | {2})
  [2, 3, 4]
  ```
