<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cluster.triangles.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# triangles

**triangles(*G*, *nodes=None*)**
  삼각형의 수를 계산합니다.

  한 노드를 꼭짓점으로 포함하는 삼각형의 수를 구합니다.

  **매개변수:**
    **G : graph**
      networkx 그래프

    **nodes : node, iterable of nodes, or None (default=None)**
      단일 노드이면 그 노드의 삼각형 수를 반환합니다. 이터러블이면 그 각 노드의 삼각형 수를 계산합니다. [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")(기본값)이면 `G`의 모든 노드의 삼각형 수를 계산합니다.

  **반환값:**
    **out : dict or int**
      [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)가 노드의 컨테이너이면 노드를 키로 하는 삼각형 수(dict)를 반환합니다. [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)가 특정 노드이면 그 노드의 삼각형 수(int)를 반환합니다.

  참고 사항

  자기 루프는 무시합니다.

  예제

  ```python
  >>> G = nx.complete_graph(5)
  >>> print(nx.triangles(G, 0))
  6
  >>> print(nx.triangles(G))
  {0: 6, 1: 6, 2: 6, 3: 6, 4: 6}
  >>> print(list(nx.triangles(G, [0, 1]).values()))
  [6, 6]
  ```

  `G`에 있는 고유한 삼각형의 총수는 각 노드의 삼각형 수를 모두 더한 다음 3으로 나누어 구할 수 있습니다(주어진 삼각형은 노드마다 한 번씩 세 번 세어지기 때문입니다).

  ```python
  >>> sum(nx.triangles(G).values()) // 3
  10
  ```
