<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.center.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# center

**center(*G*, *e=None*, *usebounds=False*, *weight=None*)**
  그래프 G의 중심을 반환합니다.

  중심은 이심률이 반지름과 같은 노드의 집합입니다.

  **매개변수:**
    **G : NetworkX graph**
      그래프

    **e : 이심률 딕셔너리, optional**
      미리 계산한 이심률 딕셔너리입니다.

    **usebounds : bool, optional**
      [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 무향 그래프의 중심을 계산할 때 극값 경계(extrema bounding, Notes 참고)를 사용합니다. 극값 경계는 일부 그래프에서 거리 계산을 빠르게 할 수 있습니다. `G`가 유향 그래프이거나 `e`가 [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이 아니면 `usebounds`는 무시됩니다. 기본값은 [`False`](../../../../python/builtins/constants.md#False "(in Python v3.15)")입니다.

    **weight : string, function, or None**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

      None이면 모든 간선의 가중치/거리/비용이 1입니다.

      부동소수점 값으로 저장된 가중치는 거리에 작은 반올림 오차를 일으킬 수 있습니다. 이를 피하려면 정수 가중치를 사용하세요.

      가중치는 거리이므로 양수여야 합니다.

  **반환값:**
    **c : list**
      중심에 있는 노드의 리스트입니다.

  더 보기

  **[`center()`](networkx.algorithms.tree.distance_measures.center.md#networkx.algorithms.tree.distance_measures.center "networkx.algorithms.tree.distance_measures.center")**
    트리의 중심(center)입니다.

  **[`centroid`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.centroid.html)**

  **[`periphery`](networkx.algorithms.distance_measures.periphery.md#networkx.algorithms.distance_measures.periphery "networkx.algorithms.distance_measures.periphery")**

  **[`centroid()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tree.distance_measures.centroid.html)**
    트리의 무게 중심(centroid)입니다.

  참고 사항

  `usebounds=True`이면 영리한 하한과 상한을 사용해 계산하며, 노드 수에 대해 이차가 아니라 선형인 경우가 많습니다(완전 그래프나 원형 그래프 같은 일부 경계 사례 제외).

  예제

  ```python
  >>> G = nx.Graph([(1, 2), (1, 3), (1, 4), (3, 4), (3, 5), (4, 5)])
  >>> list(nx.center(G))
  [1, 3, 4]
  ```
