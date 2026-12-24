<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cycles.cycle_basis.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# cycle_basis

**cycle_basis(*G*, *root=None*)**
  G의 사이클의 기저를 이루는 사이클의 리스트를 반환합니다.

  네트워크의 사이클 기저(basis)는 네트워크의 모든 사이클을 기저에 속한 사이클의 합으로 쓸 수 있는 최소한의 사이클 모음입니다. 여기서 사이클의 합은 간선의 “배타적 논리합”으로 정의합니다. 사이클 기저는 예를 들어 키르히호프 법칙으로 전기 회로의 방정식을 유도할 때 유용합니다.

  **매개변수:**
    **G : NetworkX Graph**

    **root : node, optional**
      기저의 시작 노드를 지정합니다.

  **반환값:**
    **사이클 리스트의 리스트입니다. 각 사이클 리스트는 다음과 같은 노드의 리스트입니다.**

    **G에서 사이클(루프)을 이루는 노드입니다.**

  더 보기

  **[`simple_cycles`](networkx.algorithms.cycles.simple_cycles.md#networkx.algorithms.cycles.simple_cycles "networkx.algorithms.cycles.simple_cycles")**

  **[`minimum_cycle_basis`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cycles.minimum_cycle_basis.html)**

  참고 사항

  이 함수는 CACM 491 알고리즘 [[1]](#r85a42a2e8cb1-1)을 응용한 것입니다.

  참고 문헌

  [[1](#id1)]

  Paton, K. An algorithm for finding a fundamental set of
  cycles of a graph. Comm. ACM 12, 9 (Sept 1969), 514-518.

  예제

  ```python
  >>> G = nx.Graph()
  >>> nx.add_cycle(G, [0, 1, 2, 3])
  >>> nx.add_cycle(G, [0, 3, 4, 5])
  >>> nx.cycle_basis(G, 0)
  [[3, 4, 5, 0], [1, 2, 3, 0]]
  ```
