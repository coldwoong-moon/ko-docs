<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.simple_paths.shortest_simple_paths.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# shortest_simple_paths

**shortest_simple_paths(*G*, *source*, *target*, *weight=None*)**
  **그래프 G에서 소스에서 타깃으로 가는 모든 단순 경로를 생성하되,**
    가장 짧은 경로부터 시작합니다.

  단순 경로는 반복되는 노드가 없는 경로입니다.

  가중 최단 경로 탐색을 사용하는 경우 음수 가중치는 허용되지 않습니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : 노드**
      경로의 시작 노드

    **target : 노드**
      경로의 끝 노드

    **weight : string or function**
      문자열이면 가중치로 사용할 간선 속성의 이름입니다.

      함수이면 간선의 가중치는 그 함수가 반환하는 값입니다. 함수는 정확히 세 개의 위치 인수, 즉 간선의 두 끝점과 그 간선의 간선 속성 딕셔너리를 받아야 합니다. 함수는 숫자나 None을 반환해야 합니다. 가중치 함수에서 None을 반환하여 간선을 숨길 수 있습니다. 따라서 `weight = lambda u, v, d: 1 if d['color']=="red" else None`은 가장 짧은 빨간색 경로를 찾습니다.

      None이면 모든 간선의 가중치를 1로 간주합니다. 기본값은 None입니다.

  **반환값:**
    **path_generator: generator**
      단순 경로의 리스트를 가장 짧은 것부터 가장 긴 것까지 순서대로 생성하는 제너레이터입니다.

  **예외:**
    **NetworkXNoPath**
      source와 target 사이에 경로가 없는 경우.

    **NetworkXError**
      소스 노드나 타깃 노드가 입력 그래프에 없는 경우.

    **NetworkXNotImplemented**
      입력 그래프가 Multi[Di]Graph인 경우.

  더 보기

  **[`all_shortest_paths`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.all_shortest_paths.html)**

  **[`shortest_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path.html)**

  **[`all_simple_paths`](networkx.algorithms.simple_paths.all_simple_paths.md#networkx.algorithms.simple_paths.all_simple_paths "networkx.algorithms.simple_paths.all_simple_paths")**

  참고 사항

  이 절차는 Jin Y. Yen의 알고리즘을 기반으로 합니다 [[1]](#r4c195e1366ee-1). 처음 \(K\)개의 경로를 찾는 데 \(O(KN^3)\)번의 연산이 필요합니다.

  참고 문헌

  [[1](#id1)]

  Jin Y. Yen, “Finding the K Shortest Loopless Paths in a
  Network”, Management Science, Vol. 17, No. 11, Theory Series
  (Jul., 1971), pp. 712-716.

  예제

  ```python
  >>> G = nx.cycle_graph(7)
  >>> paths = list(nx.shortest_simple_paths(G, 0, 3))
  >>> print(paths)
  [[0, 1, 2, 3], [0, 6, 5, 4, 3]]
  ```

  이 함수를 사용하면 두 노드 사이의 최단/최적 경로 k개를 효율적으로 계산할 수 있습니다.

  ```python
  >>> from itertools import islice
  >>> def k_shortest_paths(G, source, target, k, weight=None):
  ...     return list(
  ...         islice(nx.shortest_simple_paths(G, source, target, weight=weight), k)
  ...     )
  >>> for path in k_shortest_paths(G, 0, 3, 2):
  ...     print(path)
  [0, 1, 2, 3]
  [0, 6, 5, 4, 3]
  ```
