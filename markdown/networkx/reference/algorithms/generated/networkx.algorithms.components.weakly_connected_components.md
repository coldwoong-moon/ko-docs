<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.weakly_connected_components.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# weakly_connected_components

**weakly_connected_components(*G*)**
  G의 약한 연결 요소를 생성합니다.

  **매개변수:**
    **G : NetworkX graph**
      유향 그래프입니다.

  **반환값:**
    **comp : generator of sets**
      G의 약한 연결 요소마다 하나씩 노드 집합을 내놓는 제너레이터입니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 무향 그래프인 경우.

  더 보기

  **[`connected_components`](networkx.algorithms.components.connected_components.md#networkx.algorithms.components.connected_components "networkx.algorithms.components.connected_components")**

  **[`strongly_connected_components`](networkx.algorithms.components.strongly_connected_components.md#networkx.algorithms.components.strongly_connected_components "networkx.algorithms.components.strongly_connected_components")**

  참고 사항

  유향 그래프 전용입니다.

  예제

  약한 연결 요소를 큰 것부터 정렬한 리스트를 생성합니다.

  ```python
  >>> G = nx.path_graph(4, create_using=nx.DiGraph())
  >>> nx.add_path(G, [10, 11, 12])
  >>> [
  ...     len(c)
  ...     for c in sorted(nx.weakly_connected_components(G), key=len, reverse=True)
  ... ]
  [4, 3]
  ```

  가장 큰 요소만 필요하다면 다음과 같이 정렬하는 대신 max를 사용하는 것이 더 효율적입니다.

  ```python
  >>> largest_cc = max(nx.weakly_connected_components(G), key=len)
  ```
