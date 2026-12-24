<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.set_node_attributes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# set_node_attributes

**set_node_attributes(*G*, *values*, *name=None*)**
  주어진 값 또는 값의 딕셔너리로 노드 속성을 설정합니다.

  경고

  인수 `values`와 `name`의 호출 순서가 v1.x와 v2.x 사이에 서로 바뀌었습니다.

  **매개변수:**
    **G : NetworkX Graph**

    **values : 스칼라 값, 딕셔너리와 비슷한 객체**
      노드 속성에 설정할 값입니다. `values`가 딕셔너리가 아니면 단일 속성 값으로 취급하여 `G`의 모든 노드에 적용합니다. 따라서 리스트 같은 가변 객체를 제공하면 그 객체의 업데이트가 모든 노드의 노드 속성에 반영됩니다. 속성 이름은 `name`이 됩니다.

      `values`가 딕셔너리 또는 딕셔너리의 딕셔너리이면 노드를 키로 하고, 속성 값이나 노드의 속성을 업데이트하는 데 사용할 속성 키/값 쌍의 딕셔너리를 값으로 가져야 합니다.

    **name : string (optional, default=None)**
      values가 스칼라일 때 설정할 노드 속성의 이름입니다.

  예제

  그래프 노드의 어떤 특성을 계산한 다음, 각 노드에 대해 그 특성의 값을 저장할 노드 속성을 할당하고 싶을 수 있습니다:

  ```python
  >>> G = nx.path_graph(3)
  >>> bb = nx.betweenness_centrality(G)
  >>> isinstance(bb, dict)
  True
  >>> nx.set_node_attributes(G, bb, "betweenness")
  >>> G.nodes[1]["betweenness"]
  1.0
  ```

  두 번째 인수로 리스트를 제공하면 리스트의 업데이트가 각 노드의 노드 속성에 반영됩니다:

  ```python
  >>> G = nx.path_graph(3)
  >>> labels = []
  >>> nx.set_node_attributes(G, labels, "labels")
  >>> labels.append("foo")
  >>> G.nodes[0]["labels"]
  ['foo']
  >>> G.nodes[1]["labels"]
  ['foo']
  >>> G.nodes[2]["labels"]
  ['foo']
  ```

  두 번째 인수로 딕셔너리의 딕셔너리를 제공하면 바깥쪽 딕셔너리는 노드를 키로 하고 그 노드의 노드 속성을 담은 안쪽 딕셔너리를 값으로 가진다고 가정합니다:

  ```python
  >>> G = nx.path_graph(3)
  >>> attrs = {0: {"attr1": 20, "attr2": "nothing"}, 1: {"attr2": 3}}
  >>> nx.set_node_attributes(G, attrs)
  >>> G.nodes[0]["attr1"]
  20
  >>> G.nodes[0]["attr2"]
  'nothing'
  >>> G.nodes[1]["attr2"]
  3
  >>> G.nodes[2]
  {}
  ```

  딕셔너리에 `G`에 없는 노드가 포함되어 있으면 그 값은 조용히 무시됩니다:

  ```python
  >>> G = nx.Graph()
  >>> G.add_node(0)
  >>> nx.set_node_attributes(G, {0: "red", 1: "blue"}, name="color")
  >>> G.nodes[0]["color"]
  'red'
  >>> 1 in G.nodes
  False
  ```
