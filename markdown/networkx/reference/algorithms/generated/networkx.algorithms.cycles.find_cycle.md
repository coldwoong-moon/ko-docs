<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.cycles.find_cycle.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# find_cycle

**find_cycle(*G*, *source=None*, *orientation=None*)**
  깊이 우선 순회로 찾은 사이클을 반환합니다.

  사이클은 순환 경로를 나타내는 간선의 리스트입니다. 유향 간선의 방향은 `orientation`으로 제어합니다.

  **매개변수:**
    **G : graph**
      방향/무향 그래프 또는 다중 그래프입니다.

    **source : node, list of nodes**
      순회를 시작할 노드입니다. None이면 임의로 소스를 고르며, 그래프의 각 노드에서 나오는 모든 간선을 탐색할 때까지 이를 반복합니다.

    **orientation : None | ‘original’ | ‘reverse’ | ‘ignore’ (default: None)**
      유향 그래프와 유향 다중 그래프에서 간선 순회는 간선의 원래 방향을 따르지 않아도 됩니다. ‘reverse’로 설정하면 모든 간선을 역방향으로 순회합니다. ‘ignore’로 설정하면 모든 간선을 무향으로 취급합니다. ‘original’으로 설정하면 모든 간선을 유향 간선으로 취급합니다. 이 세 경우 모두, 내놓는 간선 튜플의 끝에 그 간선을 순회한 방향을 나타내는 항목이 추가됩니다. orientation이 None이면 내놓는 간선에 방향이 표시되지 않습니다. 이때 방향은 지켜지지만 보고되지는 않습니다.

  **반환값:**
    **edges : 유향 간선**
      루프를 이루는 경로를 나타내는 유향 간선의 리스트입니다. 사이클을 찾지 못하면 예외가 발생합니다. 그래프에서 간선은 `(u, v)` 형식이며, `u`와 `v`는 순회로 결정된 간선의 꼬리와 머리입니다. 다중 그래프에서 간선은 `(u, v, key)` 형식이며, `key`는 간선의 키입니다. 그래프가 유향 그래프이면 `u`와 `v`는 항상 실제 유향 간선의 순서를 따릅니다. orientation이 None이 아니면 간선 튜플이 확장되어 그 간선의 순회 방향(‘forward’ 또는 ‘reverse’)을 포함합니다.

  **예외:**
    **NetworkXNoCycle**
      사이클을 찾지 못한 경우.

  더 보기

  **[`simple_cycles`](networkx.algorithms.cycles.simple_cycles.md#networkx.algorithms.cycles.simple_cycles "networkx.algorithms.cycles.simple_cycles")**

  예제

  이 예제에서는 DAG를 구성하고, 첫 번째 호출에서 유향 사이클이 없음을 확인하므로 예외가 발생합니다. 두 번째 호출에서는 간선의 방향을 무시하여 무향 사이클이 있음을 확인합니다. 두 번째 호출은 사실상 무향 그래프를 순회하면서 유향 사이클을 찾으므로, “무향 사이클”을 찾은 것입니다. 이는 이 DAG 구조가 유향 트리(폴리트리(polytree)라고도 합니다)를 이루지 않는다는 뜻입니다.

  ```python
  >>> G = nx.DiGraph([(0, 1), (0, 2), (1, 2)])
  >>> nx.find_cycle(G, orientation="original")
  Traceback (most recent call last):
      ...
  networkx.exception.NetworkXNoCycle: No cycle found.
  >>> list(nx.find_cycle(G, orientation="ignore"))
  [(0, 1, 'forward'), (1, 2, 'forward'), (0, 2, 'reverse')]
  ```
