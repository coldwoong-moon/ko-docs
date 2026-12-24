<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.eccentricity.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# eccentricity

**eccentricity(*G*, *v=None*, *sp=None*, *weight=None*)**
  G에 있는 노드의 이심률을 반환합니다.

  노드 v의 이심률은 v에서 G의 다른 모든 노드까지의 거리 중 최댓값입니다.

  **매개변수:**
    **G : NetworkX graph**
      그래프

    **v : node, optional**
      지정한 노드의 값을 반환합니다.

    **sp : dict of dicts, optional**
      모든 쌍의 최단 경로 길이를 담은 딕셔너리의 딕셔너리입니다.

    **weight : string, function, or None (default=None)**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

      None이면 모든 간선의 가중치/거리/비용이 1입니다.

      부동소수점 값으로 저장된 가중치는 거리에 작은 반올림 오차를 일으킬 수 있습니다. 이를 피하려면 정수 가중치를 사용하세요.

      가중치는 거리이므로 양수여야 합니다.

  **반환값:**
    **ecc : 딕셔너리**
      노드를 키로 하는 이심률 값의 딕셔너리입니다.

  **예외:**
    **NetworkXPointlessConcept**
      G가 널 그래프인 경우.

  예제

  ```python
  >>> G = nx.Graph([(1, 2), (1, 3), (1, 4), (3, 4), (3, 5), (4, 5)])
  >>> dict(nx.eccentricity(G))
  {1: 2, 2: 3, 3: 2, 4: 2, 5: 3}
  ```

  ```python
  >>> dict(
  ...     nx.eccentricity(G, v=[1, 5])
  ... )  # This returns the eccentricity of node 1 & 5
  {1: 2, 5: 3}
  ```
