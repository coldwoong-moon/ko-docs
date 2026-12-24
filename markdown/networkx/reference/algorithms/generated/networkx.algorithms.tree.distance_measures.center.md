<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.distance_measures.center.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# center

**center(*G*)**
  무향 트리 그래프의 중심을 반환합니다.

  트리의 중심은 최대 이심률을 최소화하는 노드로 이루어집니다. 즉, 이 노드들은 다른 모든 노드까지의 최대 거리를 최소화합니다. 이 구현은 현재 비가중 간선에서만 동작합니다.

  입력 그래프가 트리가 아니면 결과가 올바르다고 보장할 수 없습니다. 트리가 아닌 그래프 중 일부에서는 `nx.NotATree` 예외가 발생하지만, 트리가 아닌 그래프를 모두 발견하지는 못합니다. 따라서 호출하는 쪽에서 입력 그래프가 트리인지 확신할 수 없으면 이 함수를 사용하지 않아야 합니다. 확인하려면 `nx.is_tree(G)`를 사용하세요.

  **매개변수:**
    **G : NetworkX graph**
      트리 그래프(무향 비순환 그래프)입니다.

  **반환값:**
    **center : list**
      트리의 중심을 이루는 노드의 리스트입니다. 노드는 하나 또는 둘일 수 있습니다.

  **예외:**
    **NetworkXNotImplemented**
      입력 그래프가 유향 그래프인 경우.

    **NotATree**
      알고리즘이 입력 그래프가 트리가 아님을 감지한 경우. 트리가 아닌 그래프를 전달했을 때 항상 이 오류가 발생한다는 보장은 없습니다.

  참고 사항

  이 알고리즘은 노드가 1개 또는 2개만 남을 때까지 트리에서 리프(차수가 1인 노드)를 반복해서 제거합니다. 남은 노드가 트리의 중심을 이룹니다.

  이 알고리즘의 시간 복잡도는 `O(N)`이며, 여기서 `N`은 트리의 노드 수입니다.

  예제

  ```python
  >>> G = nx.Graph([(1, 2), (1, 3), (2, 4), (2, 5)])
  >>> nx.tree.center(G)
  [1, 2]
  ```

  ```python
  >>> G = nx.path_graph(5)
  >>> nx.tree.center(G)
  [2]
  ```
