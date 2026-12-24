<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.centrality.in_degree_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# in_degree_centrality

**in_degree_centrality(*G*)**
  노드의 진입 차수 중심성을 계산합니다.

  노드 v의 진입 차수 중심성은 그 노드로 들어오는 간선이 연결된 노드의 비율입니다.

  **매개변수:**
    **G : graph**
      NetworkX 그래프

  **반환값:**
    **nodes : 딕셔너리**
      노드를 키로, 진입 차수 중심성을 값으로 하는 딕셔너리입니다.

  **예외:**
    **NetworkXNotImplemented**
      G가 무향 그래프인 경우.

  더 보기

  **[`degree_centrality`](networkx.algorithms.centrality.degree_centrality.md#networkx.algorithms.centrality.degree_centrality "networkx.algorithms.centrality.degree_centrality"), [`out_degree_centrality`](networkx.algorithms.centrality.out_degree_centrality.md#networkx.algorithms.centrality.out_degree_centrality "networkx.algorithms.centrality.out_degree_centrality")**

  참고 사항

  차수 중심성 값은 단순 그래프에서 가능한 최대 차수 n-1로 나누어 정규화합니다. 여기서 n은 G의 노드 수입니다.

  다중 그래프나 자기 루프가 있는 그래프에서는 최대 차수가 n-1보다 클 수 있으며 차수 중심성 값이 1보다 클 수 있습니다.

  예제

  ```python
  >>> G = nx.DiGraph([(0, 1), (0, 2), (0, 3), (1, 2), (1, 3)])
  >>> nx.in_degree_centrality(G)
  {0: 0.0, 1: 0.3333333333333333, 2: 0.6666666666666666, 3: 0.6666666666666666}
  ```
