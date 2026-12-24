<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.strongly_connected_components.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# strongly_connected_components

**strongly_connected_components(*G*)**
  그래프의 강한 연결 요소에 있는 노드를 생성합니다.

  **매개변수:**
    **G : NetworkX Graph**
      유향 그래프입니다.

  **반환값:**
    **comp : generator of sets**
      G의 강한 연결 요소마다 하나씩 노드 집합을 내놓는 제너레이터입니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 무향 그래프인 경우.

  더 보기

  **[`connected_components`](networkx.algorithms.components.connected_components.md#networkx.algorithms.components.connected_components "networkx.algorithms.components.connected_components")**

  **[`weakly_connected_components`](networkx.algorithms.components.weakly_connected_components.md#networkx.algorithms.components.weakly_connected_components "networkx.algorithms.components.weakly_connected_components")**

  **[`kosaraju_strongly_connected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.kosaraju_strongly_connected_components.html)**

  참고 사항

  Tarjan 알고리즘의 반복 버전으로, Tarjan과 Zwick이 서베이 논문 [[1]](#r827335e01166-1)에서 설명한 개선 사항에 WebGraph 프레임워크의 Rust 구현 [[2]](#r827335e01166-2)에서 빌려 온 기법을 더한 것입니다.

  참고 문헌

  [[1](#id1)]

  Robert E. Tarjan and Uri Zwick, “Finding strong components using
  depth-first search”, European Journal of Combinatorics, 119, 2024.
  <https://doi.org/10.1016/j.ejc.2023.103815>

  [[2](#id2)]

  Tommaso Fontana, Sebastiano Vigna, and Stefano Zacchiroli,
  “WebGraph: The next generation (is in Rust)”, Companion Proceedings
  of the ACM Web Conference 2024, pp. 686-689, 2024.
  <https://doi.org/10.1145/3589335.3651581>

  예제

  강한 연결 요소를 큰 것부터 정렬한 리스트를 생성합니다.

  ```python
  >>> G = nx.cycle_graph(4, create_using=nx.DiGraph())
  >>> nx.add_cycle(G, [10, 11, 12])
  >>> [
  ...     len(c)
  ...     for c in sorted(nx.strongly_connected_components(G), key=len, reverse=True)
  ... ]
  [4, 3]
  ```

  가장 큰 요소만 필요하다면 정렬하는 대신 max를 사용하는 것이 더 효율적입니다.

  ```python
  >>> largest = max(nx.strongly_connected_components(G), key=len)
  ```
