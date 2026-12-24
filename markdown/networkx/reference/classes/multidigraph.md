<!-- 원문: https://networkx.org/documentation/stable/reference/classes/multidigraph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# MultiDiGraph: 자기 루프와 평행 간선이 있는 유향 그래프

## 개요

**class MultiDiGraph(args*, *kwargs*)**
  다중 간선을 저장할 수 있는 유향 그래프 클래스입니다.

  다중 간선은 두 노드 사이의 여러 간선입니다. 각 간선은 선택적 데이터, 즉 속성을 담을 수 있습니다.

  MultiDiGraph는 유향 간선을 담습니다. 자기 루프가 허용됩니다.

  노드는 선택적 키/값 속성이 있는 임의의 (해시 가능한) Python 객체일 수 있습니다. 관례적으로 [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")은 노드로 사용하지 않습니다.

  간선은 선택적 키/값 속성이 있는, 노드 사이의 링크로 표현됩니다.

  **매개변수:**
    **incoming_graph_data : 입력 그래프(선택 사항, 기본값: None)**
      그래프를 초기화할 데이터입니다. None(기본값)이면 빈 그래프를 만듭니다. 데이터는 to_networkx_graph() 함수가 지원하는 어떤 형식이든 될 수 있으며, 현재 간선 리스트, 딕셔너리의 딕셔너리, 리스트의 딕셔너리, NetworkX 그래프, 2차원 NumPy 배열, SciPy 희소 행렬, PyGraphviz 그래프가 포함됩니다.

    **multigraph_input : bool 또는 None(기본값 None)**
      참고: `incoming_graph_data`가 딕셔너리일 때에만 사용합니다. True이면 `incoming_graph_data`가 다중 간선을 위해 노드에서 이웃, 간선 키, 간선 데이터로 이어지는, 딕셔너리의 딕셔너리의 딕셔너리의 딕셔너리 구조라고 가정합니다. 그렇지 않으면 NetworkXError가 발생합니다. False이면 [`to_networkx_graph()`](https://networkx.org/documentation/stable/reference/generated/networkx.convert.to_networkx_graph.html)를 사용해 딕셔너리의 그래프 자료 구조가 노드에서 이웃, 간선 데이터로 이어지는 딕셔너리의 딕셔너리의 딕셔너리인지, 노드에서 이웃으로 이어지는 이터러블의 딕셔너리인지 판별하려고 합니다. None이면 True일 때의 처리를 시도하고, 실패하면 False일 때의 처리를 시도합니다.

    **attr : 키워드 인수, 선택 사항(기본값= 속성 없음)**
      그래프에 키=값 쌍으로 추가할 속성입니다.

  더 보기

  **[`Graph`](graph.md#networkx.Graph "networkx.Graph")**

  **[`DiGraph`](digraph.md#networkx.DiGraph "networkx.DiGraph")**

  **[`MultiGraph`](multigraph.md#networkx.MultiGraph "networkx.MultiGraph")**

  예제

  노드도 간선도 없는 빈 그래프 구조(“널 그래프”)를 만듭니다.

  ```python
  >>> G = nx.MultiDiGraph()
  ```

  G는 여러 가지 방법으로 키울 수 있습니다.

  **노드:**

  노드를 한 번에 하나씩 추가합니다.

  ```python
  >>> G.add_node(1)
  ```

  임의의 컨테이너(리스트, 딕셔너리, 집합, 심지어 파일의 줄이나 다른 그래프의 노드)에서 노드를 추가합니다.

  ```python
  >>> G.add_nodes_from([2, 3])
  >>> G.add_nodes_from(range(100, 110))
  >>> H = nx.path_graph(10)
  >>> G.add_nodes_from(H)
  ```

  문자열과 정수 외에도 해시 가능한 모든 Python 객체(None 제외)가 노드를 나타낼 수 있습니다. 예를 들어 사용자 정의 노드 객체나 심지어 다른 Graph도 가능합니다.

  ```python
  >>> G.add_node(H)
  ```

  **간선:**

  간선을 추가하여 G를 키울 수도 있습니다.

  간선 하나를 추가하거나,

  ```python
  >>> key = G.add_edge(1, 2)
  ```

  간선의 리스트를 추가하거나,

  ```python
  >>> keys = G.add_edges_from([(1, 2), (1, 3)])
  ```

  간선의 컬렉션을 추가합니다.

  ```python
  >>> keys = G.add_edges_from(H.edges)
  ```

  간선이 아직 그래프에 없는 노드를 연결하면 그 노드가 자동으로 추가됩니다. 간선이 이미 존재하면 추가 간선을 만들고, 간선을 식별하는 키를 사용해 저장합니다. 기본적으로 키는 사용하지 않은 가장 작은 정수입니다.

  ```python
  >>> keys = G.add_edges_from([(4, 5, dict(route=282)), (4, 5, dict(route=37))])
  >>> G[4]
  AdjacencyView({5: {0: {}, 1: {'route': 282}, 2: {'route': 37}}})
  ```

  **속성:**

  각 그래프, 노드, 간선은 연관된 속성 딕셔너리에 키/값 속성 쌍을 담을 수 있습니다(키는 해시 가능해야 함). 기본적으로 비어 있지만, add_edge, add_node를 사용하거나 각각 graph, node, edge라는 속성 딕셔너리를 직접 조작해 추가하거나 변경할 수 있습니다.

  ```python
  >>> G = nx.MultiDiGraph(day="Friday")
  >>> G.graph
  {'day': 'Friday'}
  ```

  add_node(), add_nodes_from() 또는 G.nodes를 사용해 노드 속성을 추가합니다.

  ```python
  >>> G.add_node(1, time="5pm")
  >>> G.add_nodes_from([3], time="2pm")
  >>> G.nodes[1]
  {'time': '5pm'}
  >>> G.nodes[1]["room"] = 714
  >>> del G.nodes[1]["room"]  # remove attribute
  >>> list(G.nodes(data=True))
  [(1, {'time': '5pm'}), (3, {'time': '2pm'})]
  ```

  add_edge(), add_edges_from(), 첨자 표기 또는 G.edges를 사용해 간선 속성을 추가합니다.

  ```python
  >>> key = G.add_edge(1, 2, weight=4.7)
  >>> keys = G.add_edges_from([(3, 4), (4, 5)], color="red")
  >>> keys = G.add_edges_from([(1, 2, {"color": "blue"}), (2, 3, {"weight": 8})])
  >>> G[1][2][0]["weight"] = 4.7
  >>> G.edges[1, 2, 0]["weight"] = 4
  ```

  경고: `G.edges[1, 2, 0]`을 읽기 전용 딕셔너리형 구조로 만들어 그래프 자료 구조를 보호합니다. 하지만 예를 들어 `G.edges[1, 2, 0]`의 속성에는 할당할 수 있습니다. 따라서 데이터 속성을 추가하거나 변경하려면 대괄호를 두 번 사용하세요: `G.edges[1, 2, 0]['weight'] = 4`(다중 그래프에서는 간선 키가 필요합니다: `MG.edges[u, v, key][name] = value`).

  **단축 표기:**

  흔히 사용하는 많은 그래프 기능에서 python 문법을 사용해 더 빠르게 정보를 얻을 수 있습니다.

  ```python
  >>> 1 in G  # check if node in graph
  True
  >>> [n for n in G if n < 3]  # iterate through nodes
  [1, 2]
  >>> len(G)  # number of nodes in graph
  5
  >>> G[1]  # adjacency dict-like view mapping neighbor -> edge key -> edge attributes
  AdjacencyView({2: {0: {'weight': 4}, 1: {'color': 'blue'}}})
  ```

  그래프의 모든 간선을 순회하는 가장 좋은 방법은 이웃을 통하는 것인 경우가 많습니다. 이웃은 인접 뷰 `G.adj` 객체로, 또는 `G.adjacency()` 메서드를 통해 얻을 수 있습니다.

  ```python
  >>> for n, nbrsdict in G.adjacency():
  ...     for nbr, keydict in nbrsdict.items():
  ...         for key, eattr in keydict.items():
  ...             if "weight" in eattr:
  ...                 # Do something useful with the edges
  ...                 pass
  ```

  하지만 edges() 메서드가 더 편리한 경우가 많습니다.

  ```python
  >>> for u, v, keys, weight in G.edges(data="weight", keys=True):
  ...     if weight is not None:
  ...         # Do something useful with the edges
  ...         pass
  ```

  **보고:**

  간단한 그래프 정보는 메서드와 객체 어트리뷰트로 얻습니다. 보고는 보통 메모리 사용량을 줄이기 위해 컨테이너 대신 뷰를 제공합니다. 뷰는 딕셔너리 뷰와 비슷하게 그래프가 업데이트되면 함께 업데이트됩니다. 객체 [`nodes`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.nodes.html), [`edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.edges.html), [`adj`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.adj.html)는 조회(예: `nodes[n]`, `edges[u, v, k]`, `adj[u][v]`)와 반복(예: `nodes.items()`, `nodes.data('color')`, `nodes.data('color', default='blue')`, [`edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.edges.html)도 비슷함)을 통해 데이터 속성에 접근할 수 있게 합니다. [`nodes`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.nodes.html), [`edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.edges.html), `neighbors()`/[`adj`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.adj.html), [`degree`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.degree.html)에 대한 뷰가 있습니다.

  이들과 그 밖의 여러 메서드에 대한 자세한 내용은 아래를 참고하세요.

  **서브클래스(고급):**

  MultiDiGraph 클래스는 딕셔너리의 딕셔너리의 딕셔너리의 딕셔너리 구조를 사용합니다. 바깥쪽 딕셔너리(node_dict)는 노드를 키로 하여 인접 정보를 담습니다. 그다음 딕셔너리(adjlist_dict)는 인접 정보를 나타내며 이웃을 키로 하여 edge_key 딕셔너리를 담습니다. edge_key 딕셔너리는 간선 키를 키로 하여 각 edge_attr 딕셔너리를 담습니다. 안쪽 딕셔너리(edge_attr_dict)는 간선 데이터를 나타내며 속성 이름을 키로 하여 간선 속성 값을 담습니다.

  딕셔너리의 딕셔너리의 딕셔너리의 딕셔너리 구조에 있는 이 네 딕셔너리는 각각 사용자 정의 딕셔너리형 객체로 대체할 수 있습니다. 일반적으로 딕셔너리형 기능은 유지해야 하지만 추가 기능을 더할 수 있습니다. 딕셔너리 중 하나를 대체하려면 그 딕셔너리형 구조의 팩토리를 담은 클래스(!) 변수를 바꾸어 새 그래프 클래스를 만드세요. 변수 이름은 node_dict_factory, node_attr_dict_factory, adjlist_inner_dict_factory, adjlist_outer_dict_factory, edge_key_dict_factory, edge_attr_dict_factory, graph_attr_dict_factory입니다.

  **node_dict_factory : 함수, (기본값: dict)**
    노드 id를 키로 하여 노드 속성을 담는 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  **node_attr_dict_factory: 함수, (기본값: dict)**
    속성 이름을 키로 하여 속성 값을 담는 노드 속성 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  **adjlist_outer_dict_factory : 함수, (기본값: dict)**
    자료 구조에서 노드를 키로 하여 인접 정보를 담는 가장 바깥쪽 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  **adjlist_inner_dict_factory : 함수, (기본값: dict)**
    이웃을 키로 하여 다중 간선 키 딕셔너리를 담는 인접 리스트 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  **edge_key_dict_factory : 함수, (기본값: dict)**
    간선 키를 키로 하여 간선 데이터를 담는 간선 키 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  **edge_attr_dict_factory : 함수, (기본값: dict)**
    속성 이름을 키로 하여 속성 값을 담는 간선 속성 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  **graph_attr_dict_factory : 함수, (기본값: dict)**
    속성 이름을 키로 하여 속성 값을 담는 그래프 속성 딕셔너리를 만드는 데 사용할 팩토리 함수입니다. 인수가 필요 없고 딕셔너리형 객체를 반환해야 합니다.

  일반적으로 확장이 자료 구조에 영향을 주지 않으면 `to_directed/to_undirected`를 제외한 모든 메서드가 문제없이 상속됩니다. 기본적으로 이 메서드는 DiGraph/Graph 클래스를 만드는데, 아마도 DiGraph/Graph를 확장한 클래스를 만들기를 원할 것입니다. 이를 쉽게 할 수 있도록 서브클래스에서 설정할 수 있는 클래스 변수 두 개를 정의합니다.

  **to_directed_class : 콜러블, (기본값: DiGraph 또는 MultiDiGraph)**
    [`to_directed`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.to_directed.html) 메서드에서 새 그래프 구조를 만드는 데 사용할 클래스입니다. [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 NetworkX 클래스(DiGraph 또는 MultiDiGraph)를 사용합니다.

  **to_undirected_class : 콜러블, (기본값: Graph 또는 MultiGraph)**
    [`to_undirected`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.to_undirected.html) 메서드에서 새 그래프 구조를 만드는 데 사용할 클래스입니다. [`None`](../../../python/builtins/constants.md#None "(in Python v3.15)")이면 NetworkX 클래스(Graph 또는 MultiGraph)를 사용합니다.

  **서브클래스 만들기 예제**

  모든 간선에 단일 속성 딕셔너리를 사용해 사실상 간선 속성을 허용하지 않는 저메모리 그래프 클래스를 만듭니다. 이렇게 하면 사용하는 메모리가 줄지만 간선 속성을 잃습니다.

  ```python
  >>> class ThinGraph(nx.Graph):
  ...     all_edge_dict = {"weight": 1}
  ...
  ...     def single_edge_dict(self):
  ...         return self.all_edge_dict
  ...
  ...     edge_attr_dict_factory = single_edge_dict
  >>> G = ThinGraph()
  >>> G.add_edge(2, 1)
  >>> G[2][1]
  {'weight': 1}
  >>> G.add_edge(2, 2)
  >>> G[2][1] is G[2][2]
  True
  ```

## 메서드

### 노드와 간선 추가와 제거

|  |  |
| --- | --- |
| [`MultiDiGraph.__init__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.__init__.html)([incoming_graph_data, ...]) | 간선, 이름 또는 그래프 속성으로 그래프를 초기화합니다. |
| [`MultiDiGraph.add_node`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.add_node.html)(node_for_adding, **attr) | 단일 노드 `node_for_adding`을 추가하고 노드 속성을 업데이트합니다. |
| [`MultiDiGraph.add_nodes_from`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.add_nodes_from.html)(...) | 여러 노드를 추가합니다. |
| [`MultiDiGraph.remove_node`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.remove_node.html)(n) | 노드 n을 제거합니다. |
| [`MultiDiGraph.remove_nodes_from`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.remove_nodes_from.html)(nodes) | 여러 노드를 제거합니다. |
| [`MultiDiGraph.add_edge`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.add_edge.html)(u_for_edge, v_for_edge) | u와 v 사이에 간선을 추가합니다. |
| [`MultiDiGraph.add_edges_from`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.add_edges_from.html)(ebunch_to_add, ...) | ebunch_to_add의 모든 간선을 추가합니다. |
| [`MultiDiGraph.add_weighted_edges_from`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.add_weighted_edges_from.html)(...[, ...]) | 지정한 가중치 속성으로 `ebunch_to_add`의 가중 간선을 추가합니다. |
| [`MultiDiGraph.new_edge_key`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.new_edge_key.html)(u, v) | 노드 `u`와 `v` 사이의 간선에 사용하지 않은 키를 반환합니다. |
| [`MultiDiGraph.remove_edge`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.remove_edge.html)(u, v[, key]) | u와 v 사이의 간선 하나를 제거합니다. |
| [`MultiDiGraph.remove_edges_from`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.remove_edges_from.html)(ebunch) | ebunch에 지정된 모든 간선을 제거합니다. |
| [`MultiDiGraph.update`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.update.html)([edges, nodes]) | 노드/간선/그래프를 입력으로 사용해 그래프를 업데이트합니다. |
| [`MultiDiGraph.clear`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.clear.html)() | 그래프에서 모든 노드와 간선을 제거합니다. |
| [`MultiDiGraph.clear_edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.clear_edges.html)() | 노드는 바꾸지 않고 그래프에서 모든 간선을 제거합니다. |

### 노드, 간선, 이웃 보고

|  |  |
| --- | --- |
| [`MultiDiGraph.nodes`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.nodes.html) | G.nodes 또는 G.nodes()로 얻는 Graph의 NodeView입니다. |
| [`MultiDiGraph.__iter__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.__iter__.html)() | 노드를 순회합니다. |
| [`MultiDiGraph.has_node`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.has_node.html)(n) | 그래프에 노드 n이 있으면 True를 반환합니다. |
| [`MultiDiGraph.__contains__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.__contains__.html)(n) | n이 노드이면 True, 아니면 False를 반환합니다. |
| [`MultiDiGraph.edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.edges.html) | G.edges 또는 G.edges()로 얻는 Graph의 OutMultiEdgeView입니다. |
| [`MultiDiGraph.out_edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.out_edges.html) | G.edges 또는 G.edges()로 얻는 Graph의 OutMultiEdgeView입니다. |
| [`MultiDiGraph.in_edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.in_edges.html) | G.in_edges 또는 G.in_edges()로 얻는, 그래프의 진입 간선에 대한 뷰입니다. |
| [`MultiDiGraph.has_edge`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.has_edge.html)(u, v[, key]) | 그래프에 노드 u와 v 사이의 간선이 있으면 True를 반환합니다. |
| [`MultiDiGraph.get_edge_data`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.get_edge_data.html)(u, v[, key, default]) | 간선 (u, v, key)와 연관된 속성 딕셔너리를 반환합니다. |
| [`MultiDiGraph.neighbors`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.neighbors.html)(n) | n의 후속 노드에 대한 이터레이터를 반환합니다. |
| [`MultiDiGraph.adj`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.adj.html) | 각 노드의 이웃을 담은 그래프 인접 객체입니다. |
| [`MultiDiGraph.__getitem__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.__getitem__.html)(n) | 노드 n의 이웃의 딕셔너리를 반환합니다. |
| [`MultiDiGraph.successors`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.successors.html)(n) | n의 후속 노드에 대한 이터레이터를 반환합니다. |
| [`MultiDiGraph.succ`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.succ.html) | 각 노드의 후속 노드를 담은 그래프 인접 객체입니다. |
| [`MultiDiGraph.predecessors`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.predecessors.html)(n) | n의 선행 노드에 대한 이터레이터를 반환합니다. |
| [`MultiDiGraph.pred`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.pred.html) | 각 노드의 선행 노드를 담은 그래프 인접 객체입니다. |
| [`MultiDiGraph.adjacency`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.adjacency.html)() | 모든 노드에 대한 (노드, 인접 딕셔너리) 튜플의 이터레이터를 반환합니다. |
| [`MultiDiGraph.nbunch_iter`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.nbunch_iter.html)([nbunch]) | nbunch에 있는 노드 중 그래프에도 있는 노드에 대한 이터레이터를 반환합니다. |

### 노드, 간선, 이웃 세기

|  |  |
| --- | --- |
| [`MultiDiGraph.order`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.order.html)() | 그래프의 노드 수를 반환합니다. |
| [`MultiDiGraph.number_of_nodes`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.number_of_nodes.html)() | 그래프의 노드 수를 반환합니다. |
| [`MultiDiGraph.__len__`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.__len__.html)() | 그래프의 노드 수를 반환합니다. |
| [`MultiDiGraph.degree`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.degree.html) | G.degree 또는 G.degree()로 얻는 Graph의 DegreeView입니다. |
| [`MultiDiGraph.in_degree`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.in_degree.html) | (node, in_degree) 또는 단일 노드의 in_degree에 대한 DegreeView입니다. |
| [`MultiDiGraph.out_degree`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.out_degree.html) | (node, out-degree) 또는 단일 노드의 진출 차수에 대한 이터레이터를 반환합니다. |
| [`MultiDiGraph.size`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.size.html)([weight]) | 간선의 수 또는 모든 간선 가중치의 합을 반환합니다. |
| [`MultiDiGraph.number_of_edges`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.number_of_edges.html)([u, v]) | 두 노드 사이의 간선 수를 반환합니다. |

### 사본과 부분 그래프 만들기

|  |  |
| --- | --- |
| [`MultiDiGraph.copy`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.copy.html)([as_view]) | 그래프의 사본을 반환합니다. |
| [`MultiDiGraph.to_undirected`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.to_undirected.html)([reciprocal, as_view]) | 유향 그래프의 무향 표현을 반환합니다. |
| [`MultiDiGraph.to_directed`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.to_directed.html)([as_view]) | 그래프의 유향 표현을 반환합니다. |
| [`MultiDiGraph.subgraph`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.subgraph.html)(nodes) | [`nodes`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes.html)에서 유도된 부분 그래프의 SubGraph 뷰를 반환합니다. |
| [`MultiDiGraph.edge_subgraph`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.edge_subgraph.html)(edges) | 지정한 간선에서 유도된 부분 그래프를 반환합니다. |
| [`MultiDiGraph.reverse`](https://networkx.org/documentation/stable/reference/classes/generated/networkx.MultiDiGraph.reverse.html)([copy]) | 그래프의 역방향 그래프를 반환합니다. |
