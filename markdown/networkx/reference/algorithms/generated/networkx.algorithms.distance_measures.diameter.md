<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.diameter.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# diameter

**diameter(*G*, *e=None*, *usebounds=False*, *weight=None*)**
  그래프 G의 지름을 반환합니다.

  지름은 최대 이심률입니다.

  **매개변수:**
    **G : NetworkX graph**
      그래프

    **e : 이심률 딕셔너리, optional**
      미리 계산한 이심률 딕셔너리입니다.

    **usebounds : bool, optional**
      [`True`](../../../../python/builtins/constants.md#True "(in Python v3.15)")이면 무향 그래프의 지름을 계산할 때 극값 경계(extrema bounding, Notes 참고)를 사용합니다. 극값 경계는 일부 그래프에서 거리 계산을 빠르게 할 수 있습니다. `G`가 유향 그래프이거나 `e`가 [`None`](../../../../python/builtins/constants.md#None "(in Python v3.15)")이 아니면 `usebounds`는 무시됩니다. 기본값은 [`False`](../../../../python/builtins/constants.md#False "(in Python v3.15)")입니다.

    **weight : string, function, or None**
      문자열이면 이 키를 가진 간선 속성으로 간선 가중치에 접근합니다(즉 `u`와 `v`를 잇는 간선의 가중치는 `G.edges[u, v][weight]`입니다). 그런 간선 속성이 없으면 간선의 가중치를 1로 봅니다.

      함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

      None이면 모든 간선의 가중치/거리/비용이 1입니다.

      부동소수점 값으로 저장된 가중치는 거리에 작은 반올림 오차를 일으킬 수 있습니다. 이를 피하려면 정수 가중치를 사용하세요.

      가중치는 거리이므로 양수여야 합니다.

  **반환값:**
    **d : integer**
      그래프의 지름입니다.

  **예외:**
    **NetworkXError**
      G에 요소가 여러 개 있는 경우.

    **NetworkXPointlessConcept**
      G가 널 그래프인 경우.

  더 보기

  **[`eccentricity`](networkx.algorithms.distance_measures.eccentricity.md#networkx.algorithms.distance_measures.eccentricity "networkx.algorithms.distance_measures.eccentricity")**

  참고 사항

  `usebounds=True`이면 영리한 하한과 상한을 사용해 계산하며, 노드 수에 대해 이차가 아니라 선형인 경우가 많습니다(완전 그래프나 원형 그래프 같은 일부 경계 사례 제외).

  예제

  ```python
  >>> G = nx.Graph([(1, 2), (1, 3), (1, 4), (3, 4), (3, 5), (4, 5)])
  >>> nx.diameter(G)
  3
  ```
