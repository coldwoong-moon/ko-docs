<!-- 원문: https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.set_edge_attributes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# set_edge_attributes

**set_edge_attributes(*G*, *values*, *name=None*)**
  주어진 값 또는 값의 딕셔너리로 간선 속성을 설정합니다.

  경고

  인수 `values`와 `name`의 호출 순서가 v1.x와 v2.x 사이에 서로 바뀌었습니다.

  **매개변수:**
    **G : NetworkX Graph**

    **values : 스칼라 값, 딕셔너리와 비슷한 객체**
      간선 속성에 설정할 값입니다. `values`가 딕셔너리가 아니면 단일 속성 값으로 취급하여 `G`의 모든 간선에 적용합니다. 따라서 리스트 같은 가변 객체를 제공하면 그 객체의 업데이트가 각 간선의 간선 속성에 반영됩니다. 속성 이름은 `name`이 됩니다.

      `values`가 딕셔너리 또는 딕셔너리의 딕셔너리이면 간선 튜플을 키로 하고, 속성 값이나 간선의 속성을 업데이트하는 데 사용할 속성 키/값 쌍의 딕셔너리를 값으로 가져야 합니다. 다중 그래프에서 간선 튜플은 `(u, v, key)` 형태여야 하며, 여기서 `u`와 `v`는 노드이고 `key`는 간선 키입니다. 다중 그래프가 아니면 키는 `(u, v)` 형태의 튜플이어야 합니다.

    **name : string (optional, default=None)**
      values가 스칼라일 때 설정할 간선 속성의 이름입니다.

  예제

  그래프 간선의 어떤 특성을 계산한 다음, 각 간선에 대해 그 특성의 값을 저장할 간선 속성을 할당하고 싶을 수 있습니다:

  ```python
  >>> G = nx.path_graph(3)
  >>> bb = nx.edge_betweenness_centrality(G, normalized=False)
  >>> nx.set_edge_attributes(G, bb, "betweenness")
  >>> G.edges[1, 2]["betweenness"]
  2.0
  ```

  두 번째 인수로 리스트를 제공하면 리스트의 업데이트가 각 간선의 간선 속성에 반영됩니다:

  ```python
  >>> labels = []
  >>> nx.set_edge_attributes(G, labels, "labels")
  >>> labels.append("foo")
  >>> G.edges[0, 1]["labels"]
  ['foo']
  >>> G.edges[1, 2]["labels"]
  ['foo']
  ```

  두 번째 인수로 딕셔너리의 딕셔너리를 제공하면 전체 딕셔너리를 사용해 간선 속성을 업데이트합니다:

  ```python
  >>> G = nx.path_graph(3)
  >>> attrs = {(0, 1): {"attr1": 20, "attr2": "nothing"}, (1, 2): {"attr2": 3}}
  >>> nx.set_edge_attributes(G, attrs)
  >>> G[0][1]["attr1"]
  20
  >>> G[0][1]["attr2"]
  'nothing'
  >>> G[1][2]["attr2"]
  3
  ```

  한 Graph의 속성을 사용해 다른 Graph의 속성을 설정할 수 있습니다.

  ```python
  >>> H = nx.path_graph(3)
  >>> nx.set_edge_attributes(H, G.edges)
  ```

  딕셔너리에 `G`에 없는 간선이 포함되어 있으면 조용히 무시됩니다:

  ```python
  >>> G = nx.Graph([(0, 1)])
  >>> nx.set_edge_attributes(G, {(1, 2): {"weight": 2.0}})
  >>> (1, 2) in G.edges()
  False
  ```

  다중 그래프에서 `values` 딕셔너리는 간선 키를 포함하는 3-튜플을 키로 가져야 합니다:

  ```python
  >>> MG = nx.MultiGraph()
  >>> edges = [(0, 1), (0, 1)]
  >>> MG.add_edges_from(edges)  # Returns list of edge keys
  [0, 1]
  >>> attributes = {(0, 1, 0): {"cost": 21}, (0, 1, 1): {"cost": 7}}
  >>> nx.set_edge_attributes(MG, attributes)
  >>> MG[0][1][0]["cost"]
  21
  >>> MG[0][1][1]["cost"]
  7
  ```

  MultiGraph 속성을 Graph에 사용하려면 3-튜플 다중 간선을 2-튜플 간선으로 변환해야 하며, 마지막 다중 간선의 속성 값이 이전 값을 덮어씁니다. 앞의 예에 이어서 실행하면 다음과 같습니다:

  ```python
  >>> H = nx.path_graph([0, 1, 2])
  >>> nx.set_edge_attributes(H, {(u, v): ed for u, v, ed in MG.edges.data()})
  >>> nx.get_edge_attributes(H, "cost")
  {(0, 1): 7}
  ```
