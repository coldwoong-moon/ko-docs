<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.core.k_core.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# k_core

**k_core(*G*, *k=None*, *core_number=None*)**
  G의 k-코어를 반환합니다.

  k-코어는 차수가 `k` 이상인 노드를 포함하는 극대 부분 그래프입니다.

  **매개변수:**
    **G : NetworkX graph**
      그래프 또는 유향 그래프입니다.

    **k : int, optional**
      코어의 차수(order)입니다. 지정하지 않으면 주 코어를 반환합니다.

    **core_number : dictionary, optional**
      그래프 G에 대해 미리 계산한 코어 수입니다.

  **반환값:**
    **G : NetworkX graph**
      k-코어 부분 그래프입니다.

  **예외:**
    **NetworkXNotImplemented**
      k-코어는 다중 그래프나 자기 루프가 있는 그래프에 대해서는 정의되지 않습니다.

  더 보기

  **[`core_number`](networkx.algorithms.core.core_number.md#networkx.algorithms.core.core_number "networkx.algorithms.core.core_number")**

  참고 사항

  주 코어는 `k`가 가장 큰 core_number인 코어입니다.

  유향 그래프에서 노드 차수는 진입 차수 + 진출 차수로 정의합니다.

  그래프, 노드, 간선의 속성은 부분 그래프로 복사됩니다.

  참고 문헌

  [1]

  An O(m) Algorithm for Cores Decomposition of Networks Vladimir Batagelj and Matjaz Zaversnik, 2003. <https://arxiv.org/abs/cs.DS/0310049>

  예제

  ```python
  >>> degrees = [0, 1, 2, 2, 2, 2, 3]
  >>> H = nx.havel_hakimi_graph(degrees)
  >>> H.degree
  DegreeView({0: 1, 1: 2, 2: 2, 3: 2, 4: 2, 5: 3, 6: 0})
  >>> nx.k_core(H).nodes
  NodeView((1, 2, 3, 5))
  ```
