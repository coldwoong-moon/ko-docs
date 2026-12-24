<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.update.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.update

**Graph.update(*edges=None*, *nodes=None*)**
  노드/간선/그래프를 입력으로 사용해 그래프를 업데이트합니다.

  dict.update처럼 이 메서드는 그래프를 입력으로 받아 그 그래프의 노드와 간선을 이 그래프에 추가합니다. 간선과 노드라는 두 입력을 받을 수도 있습니다. 끝으로 간선이나 노드 중 하나만 받을 수도 있습니다. 노드만 지정하려면 [`nodes`](networkx.Graph.nodes.md#networkx.Graph.nodes "networkx.Graph.nodes") 키워드를 사용해야 합니다.

  간선과 노드의 컬렉션은 add_edges_from/add_nodes_from 메서드와 비슷하게 처리됩니다. 반복할 때 2-튜플 (u, v) 또는 3-튜플 (u, v, datadict)를 생성해야 합니다.

  **매개변수:**
    **edges : Graph 객체, 간선 컬렉션 또는 None**
      첫 번째 매개변수는 그래프이거나 간선들일 수 있습니다. [`nodes`](networkx.Graph.nodes.md#networkx.Graph.nodes "networkx.Graph.nodes")와 [`edges`](networkx.Graph.edges.md#networkx.Graph.edges "networkx.Graph.edges") 속성이 있으면 Graph와 비슷한 객체로 간주하고, 이 속성을 그래프에 추가할 노드와 간선의 컬렉션으로 사용합니다. 첫 번째 매개변수에 이 속성이 없으면 간선 컬렉션으로 취급하여 그래프에 추가합니다. 첫 번째 인수가 None이면 간선을 추가하지 않습니다.

    **nodes : 노드 컬렉션 또는 None**
      두 번째 매개변수는 None이 아니면 그래프에 추가할 노드 컬렉션으로 취급합니다. `edges is None`이고 `nodes is None`이면 예외가 발생합니다. 첫 번째 매개변수가 Graph이면 [`nodes`](networkx.Graph.nodes.md#networkx.Graph.nodes "networkx.Graph.nodes")는 무시됩니다.

  더 보기

  **[`add_edges_from`](networkx.Graph.add_edges_from.md#networkx.Graph.add_edges_from "networkx.Graph.add_edges_from")**
    그래프에 여러 간선을 추가합니다.

  **[`add_nodes_from`](networkx.Graph.add_nodes_from.md#networkx.Graph.add_nodes_from "networkx.Graph.add_nodes_from")**
    그래프에 여러 노드를 추가합니다.

  참고 사항

  인접 구조를 사용해 그래프를 업데이트하려는 경우, 인접 정보에서 간선/노드를 얻는 방법은 간단합니다. 다음 예제는 흔한 경우를 보여 줍니다. 사용하는 인접 구조가 조금 다르면 예제를 약간 수정해야 할 수 있습니다:

  ```python
  >>> # dict-of-set/list/tuple
  >>> adj = {1: {2, 3}, 2: {1, 3}, 3: {1, 2}}
  >>> e = [(u, v) for u, nbrs in adj.items() for v in nbrs]
  >>> G.update(edges=e, nodes=adj)
  ```

  ```python
  >>> DG = nx.DiGraph()
  >>> # dict-of-dict-of-attribute
  >>> adj = {1: {2: 1.3, 3: 0.7}, 2: {1: 1.4}, 3: {1: 0.7}}
  >>> e = [
  ...     (u, v, {"weight": d})
  ...     for u, nbrs in adj.items()
  ...     for v, d in nbrs.items()
  ... ]
  >>> DG.update(edges=e, nodes=adj)
  ```

  ```python
  >>> # dict-of-dict-of-dict
  >>> adj = {1: {2: {"weight": 1.3}, 3: {"color": 0.7, "weight": 1.2}}}
  >>> e = [
  ...     (u, v, {"weight": d})
  ...     for u, nbrs in adj.items()
  ...     for v, d in nbrs.items()
  ... ]
  >>> DG.update(edges=e, nodes=adj)
  ```

  ```python
  >>> # predecessor adjacency (dict-of-set)
  >>> pred = {1: {2, 3}, 2: {3}, 3: {3}}
  >>> e = [(v, u) for u, nbrs in pred.items() for v in nbrs]
  ```

  ```python
  >>> # MultiGraph dict-of-dict-of-dict-of-attribute
  >>> MDG = nx.MultiDiGraph()
  >>> adj = {
  ...     1: {2: {0: {"weight": 1.3}, 1: {"weight": 1.2}}},
  ...     3: {2: {0: {"weight": 0.7}}},
  ... }
  >>> e = [
  ...     (u, v, ekey, d)
  ...     for u, nbrs in adj.items()
  ...     for v, keydict in nbrs.items()
  ...     for ekey, d in keydict.items()
  ... ]
  >>> MDG.update(edges=e)
  ```

  예제

  ```python
  >>> G = nx.path_graph(5)
  >>> G.update(nx.complete_graph(range(4, 10)))
  >>> from itertools import combinations
  >>> edges = (
  ...     (u, v, {"power": u * v})
  ...     for u, v in combinations(range(10, 20), 2)
  ...     if u * v < 225
  ... )
  >>> nodes = [1000]  # for singleton, use a container
  >>> G.update(edges, nodes)
  ```
