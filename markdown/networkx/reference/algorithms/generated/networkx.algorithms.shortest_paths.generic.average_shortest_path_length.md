<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.average_shortest_path_length.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# average_shortest_path_length

**average_shortest_path_length(*G*, *weight=None*, *method=None*)**
  평균 최단 경로 길이를 반환합니다.

  평균 최단 경로 길이는 다음과 같습니다.

  \[\begin{split}a =\sum_{\substack{s,t \in V \\ s\neq t}} \frac{d(s, t)}{n(n-1)}\end{split}\]

  여기서 `V`는 `G`의 노드 집합이고, `d(s, t)`는 `s`에서 `t`까지의 최단 경로이며, `n`은 `G`의 노드 수입니다.

  버전 3.0에서 변경: 강하게 연결되지 않은 유향 그래프에 대해서는 예외가 발생합니다.

  **매개변수:**
    **G : NetworkX graph**

    **weight : None, string or function, optional (default = None)**
      None이면 모든 간선의 가중치/거리/비용이 1입니다. 문자열이면 이 간선 속성을 간선 가중치로 사용합니다. 속성이 없는 간선은 기본값 1을 사용합니다. 함수이면 간선의 가중치는 함수가 반환하는 값입니다. 이 함수는 간선의 두 끝점과 그 간선의 속성 딕셔너리, 정확히 세 개의 위치 인수를 받아야 합니다. 함수는 숫자를 반환해야 합니다.

    **method : string, optional (default = ‘unweighted’ or ‘dijkstra’)**
      경로 길이를 계산하는 데 사용할 알고리즘입니다. 지원하는 옵션은 ‘unweighted’, ‘dijkstra’, ‘bellman-ford’, ‘floyd-warshall’, ‘floyd-warshall-numpy’입니다. 다른 method 값은 ValueError를 발생시킵니다. 기본 방법은 `weight`가 None이면 ‘unweighted’이고, 그렇지 않으면 ‘dijkstra’입니다.

  **예외:**
    **NetworkXPointlessConcept**
      `G`가 널 그래프(즉, 노드가 0개인 그래프)인 경우.

    **NetworkXError**
      `G`가 연결되어 있지 않은 경우(유향 그래프에서는 강하게 연결되어 있지 않은 경우).

    **ValueError**
      `method`가 지원되는 옵션이 아닌 경우.

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> nx.average_shortest_path_length(G)
  2.0
  ```

  비연결 그래프에서는 요소마다 평균 최단 경로 길이를 계산할 수 있습니다.

  ```python
  >>> G = nx.Graph([(1, 2), (3, 4)])
  >>> for C in (G.subgraph(c).copy() for c in nx.connected_components(G)):
  ...     print(nx.average_shortest_path_length(C))
  1.0
  1.0
  ```
