<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.nodes.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# nodes

**Graph.nodes**
  G.nodes 또는 G.nodes()로 얻는 Graph의 NodeView입니다.

  데이터 조회와 집합과 비슷한 연산에 `G.nodes`로 사용할 수 있습니다. 또한 `G.nodes(data='color', default=None)`으로 사용하면 특정 노드 데이터를 보고하지만 집합 연산은 제공하지 않는 NodeDataView를 반환합니다. 딕셔너리와 비슷한 인터페이스도 제공하여 `G.nodes.items()`는 `(node, nodedata)` 2-튜플을 반복하고 `G.nodes[3]['foo']`는 노드 `3`의 `foo` 속성 값을 제공합니다. 이에 더해 뷰 `G.nodes.data('foo')`는 각 노드의 `foo` 속성에 대한 딕셔너리와 비슷한 인터페이스를 제공합니다. `G.nodes.data('foo', default=1)`은 `foo` 속성이 없는 노드에 기본값을 제공합니다.

  **매개변수:**
    **data : string or bool, optional (default=False)**
      2-튜플 (n, ddict[data])로 반환되는 노드 속성입니다. True이면 전체 노드 속성 딕셔너리를 (n, ddict)로 반환합니다. False이면 노드 n만 반환합니다.

    **default : 값, optional (default=None)**
      요청한 속성이 없는 노드에 사용하는 값입니다. data가 True나 False가 아닐 때만 의미가 있습니다.

  **반환값:**
    **NodeView**
      노드에 대한 집합과 비슷한 연산과 노드 속성 딕셔너리 조회를 제공하며, 호출하여 NodeDataView를 얻을 수 있습니다. NodeDataView는 `(n, data)`를 반복하며 집합 연산이 없습니다. NodeView는 `n`을 반복하며 집합 연산을 포함합니다.

      호출할 때 data가 False이면 노드에 대한 이터레이터입니다. 그렇지 않으면 2-튜플 (노드, 속성 값)의 이터레이터이며, 속성은 `data`에 지정합니다. data가 True이면 속성은 전체 데이터 딕셔너리가 됩니다.

  참고 사항

  노드 데이터가 필요하지 않으면 `for n in G` 또는 `list(G)` 표현식을 사용하는 것이 더 간단하며 결과도 동등합니다.

  예제

  그래프의 모든 노드 리스트를 얻는 간단한 방법은 두 가지입니다.

  ```python
  >>> G = nx.path_graph(3)
  >>> list(G.nodes)
  [0, 1, 2]
  >>> list(G)
  [0, 1, 2]
  ```

  노드와 함께 노드 데이터를 얻으려면 다음과 같이 합니다.

  ```python
  >>> G.add_node(1, time="5pm")
  >>> G.nodes[0]["foo"] = "bar"
  >>> list(G.nodes(data=True))
  [(0, {'foo': 'bar'}), (1, {'time': '5pm'}), (2, {})]
  >>> list(G.nodes.data())
  [(0, {'foo': 'bar'}), (1, {'time': '5pm'}), (2, {})]
  ```

  ```python
  >>> list(G.nodes(data="foo"))
  [(0, 'bar'), (1, None), (2, None)]
  >>> list(G.nodes.data("foo"))
  [(0, 'bar'), (1, None), (2, None)]
  ```

  ```python
  >>> list(G.nodes(data="time"))
  [(0, None), (1, '5pm'), (2, None)]
  >>> list(G.nodes.data("time"))
  [(0, None), (1, '5pm'), (2, None)]
  ```

  ```python
  >>> list(G.nodes(data="time", default="Not Available"))
  [(0, 'Not Available'), (1, '5pm'), (2, 'Not Available')]
  >>> list(G.nodes.data("time", default="Not Available"))
  [(0, 'Not Available'), (1, '5pm'), (2, 'Not Available')]
  ```

  일부 노드에는 속성이 있고 나머지는 기본 속성 값을 가진다고 가정하는 경우, `default` 키워드 인수를 사용해 값이 절대 None이 되지 않도록 보장하면서 노드/속성 쌍으로 딕셔너리를 만들 수 있습니다:

  ```python
  >>> G = nx.Graph()
  >>> G.add_node(0)
  >>> G.add_node(1, weight=2)
  >>> G.add_node(2, weight=3)
  >>> dict(G.nodes(data="weight", default=1))
  {0: 1, 1: 2, 2: 3}
  ```
