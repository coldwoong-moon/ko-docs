<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.compose.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# compose

**compose(*G*, *H*)**
  노드와 간선을 단일 그래프로 결합하여 그래프 G와 H를 합성합니다.

  노드 집합과 간선 집합이 서로소일 필요는 없습니다.

  합성은 노드와 간선의 속성을 보존합니다. H의 속성 값이 G의 속성 값보다 우선합니다.

  **매개변수:**
    **G, H : graph**
      NetworkX 그래프

  **반환값:**
    **C: G와 같은 유형의 새 그래프입니다.**

  더 보기

  **[`update()`](../../classes/generated/networkx.Graph.update.md#networkx.Graph.update "networkx.Graph.update")**

  **[`union`](networkx.algorithms.operators.binary.union.md#networkx.algorithms.operators.binary.union "networkx.algorithms.operators.binary.union")**

  **[`disjoint_union`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.disjoint_union.html)**

  참고 사항

  G와 H는 둘 다 유향 그래프이거나 둘 다 무향 그래프인 것이 좋습니다.

  MultiGraph에서 간선은 접한 노드와 간선 키를 함께 사용하여 식별합니다. 간선 키를 관리하지 않고 MultiGraph를 사용하면 뜻밖의 결과가 나올 수 있습니다(즉, 간선 `(1, 2)`는 두 그래프에서 같을 수도 있고 다를 수도 있습니다).

  공통 노드의 속성을 합치고 싶지 않다면, 이름이 충돌할 때 예외를 발생시키는 union()을 고려하세요.

  예제

  ```python
  >>> G = nx.Graph([(0, 1), (0, 2)])
  >>> H = nx.Graph([(0, 1), (1, 2)])
  >>> R = nx.compose(G, H)
  >>> R.nodes
  NodeView((0, 1, 2))
  >>> R.edges
  EdgeView([(0, 1), (0, 2), (1, 2)])
  ```

  기본적으로 `H`의 속성이 `G`의 속성보다 우선합니다. 다른 방식으로 속성을 합치고 싶다면 compose 연산 후에 업데이트할 수 있습니다.

  ```python
  >>> G = nx.Graph([(0, 1, {"weight": 2.0}), (3, 0, {"weight": 100.0})])
  >>> H = nx.Graph([(0, 1, {"weight": 10.0}), (1, 2, {"weight": -1.0})])
  >>> nx.set_node_attributes(G, {0: "dark", 1: "light", 3: "black"}, name="color")
  >>> nx.set_node_attributes(H, {0: "green", 1: "orange", 2: "yellow"}, name="color")
  >>> GcomposeH = nx.compose(G, H)
  ```

  보통 GcomposeH의 노드의 color 속성 값은 H에서 옵니다. 다음과 같이 이를 우회할 수 있습니다.

  ```python
  >>> node_data = {
  ...     n: G.nodes[n]["color"] + " " + H.nodes[n]["color"]
  ...     for n in G.nodes & H.nodes
  ... }
  >>> nx.set_node_attributes(GcomposeH, node_data, "color")
  >>> print(GcomposeH.nodes[0]["color"])
  dark green
  ```

  ```python
  >>> print(GcomposeH.nodes[3]["color"])
  black
  ```

  마찬가지로 compose 연산 후에 원하는 방식으로 간선 속성을 업데이트할 수 있습니다.

  ```python
  >>> edge_data = {
  ...     e: G.edges[e]["weight"] * H.edges[e]["weight"] for e in G.edges & H.edges
  ... }
  >>> nx.set_edge_attributes(GcomposeH, edge_data, "weight")
  >>> print(GcomposeH.edges[(0, 1)]["weight"])
  20.0
  ```

  ```python
  >>> print(GcomposeH.edges[(3, 0)]["weight"])
  100.0
  ```
