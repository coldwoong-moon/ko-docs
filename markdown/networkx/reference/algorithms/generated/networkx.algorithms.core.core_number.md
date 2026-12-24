<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.core_number.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# core_number

**core_number(*G*)**
  각 노드의 코어 번호를 반환합니다.

  k-코어는 차수가 k 이상인 노드를 포함하는 극대 부분 그래프입니다.

  노드의 코어 수(core number)는 그 노드를 포함하는 k-코어의 가장 큰 k 값입니다.

  **매개변수:**
    **G : NetworkX graph**
      무향 또는 유향 그래프입니다.

  **반환값:**
    **core_number : 딕셔너리**
      노드를 키로 하고 코어 수를 값으로 하는 딕셔너리입니다.

  **예외:**
    **NetworkXNotImplemented**
      `G`가 다중 그래프이거나 자기 루프를 포함하는 경우.

  참고 사항

  유향 그래프에서 노드 차수는 진입 차수 + 진출 차수로 정의합니다.

  참고 문헌

  [1]

  An O(m) Algorithm for Cores Decomposition of Networks
  Vladimir Batagelj and Matjaz Zaversnik, 2003.
  <https://arxiv.org/abs/cs.DS/0310049>

  예제

  ```python
  >>> degrees = [0, 1, 2, 2, 2, 2, 3]
  >>> H = nx.havel_hakimi_graph(degrees)
  >>> nx.core_number(H)
  {0: 1, 1: 2, 2: 2, 3: 2, 4: 1, 5: 2, 6: 0}
  >>> G = nx.DiGraph()
  >>> G.add_edges_from([(1, 2), (2, 1), (2, 3), (2, 4), (3, 4), (4, 3)])
  >>> nx.core_number(G)
  {1: 2, 2: 2, 3: 2, 4: 2}
  ```
