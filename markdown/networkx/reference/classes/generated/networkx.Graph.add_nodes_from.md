<!-- 원문: https://networkx.org/documentation/stable/reference/classes/generated/networkx.Graph.add_nodes_from.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Graph.add_nodes_from

**Graph.add_nodes_from(*nodes_for_adding*, *attr*)**
  여러 노드를 추가합니다.

  **매개변수:**
    **nodes_for_adding : 이터러블 컨테이너**
      노드의 컨테이너(리스트, 딕셔너리, 집합 등)입니다. 또는 (node, attribute dict) 튜플의 컨테이너입니다. 노드 속성은 속성 딕셔너리를 사용해 업데이트됩니다.

    **attr : 키워드 인수, 선택 사항(기본값= 속성 없음)**
      nodes에 있는 모든 노드의 속성을 업데이트합니다. nodes에 튜플로 지정한 노드 속성은 키워드 인수로 지정한 속성보다 우선합니다.

  더 보기

  **[`add_node`](networkx.Graph.add_node.md#networkx.Graph.add_node "networkx.Graph.add_node")**

  참고 사항

  변경 중인 그래프에 대한 이터레이터에서 노드를 추가하면 `RuntimeError: dictionary changed size during iteration` 메시지와 함께 [`RuntimeError`](../../../../python/builtins/exceptions.md#RuntimeError "(in Python v3.15)")가 발생할 수 있습니다. 이 오류는 반복 중에 그래프의 내부 딕셔너리가 수정될 때 발생합니다. 이 오류를 피하려면 예를 들어 `list(iterator_of_nodes)`를 사용해 이터레이터를 별도의 객체로 평가한 다음 이 객체를 `G.add_nodes_from`에 전달하세요.

  예제

  ```python
  >>> G = nx.Graph()  # or DiGraph, MultiGraph, MultiDiGraph, etc
  >>> G.add_nodes_from("Hello")
  >>> K3 = nx.Graph([(0, 1), (1, 2), (2, 0)])
  >>> G.add_nodes_from(K3)
  >>> sorted(G.nodes(), key=str)
  [0, 1, 2, 'H', 'e', 'l', 'o']
  ```

  키워드를 사용해 모든 노드의 특정 노드 속성을 업데이트합니다.

  ```python
  >>> G.add_nodes_from([1, 2], size=10)
  >>> G.add_nodes_from([3, 4], weight=0.4)
  ```

  (node, attrdict) 튜플을 사용해 특정 노드의 속성을 업데이트합니다.

  ```python
  >>> G.add_nodes_from([(1, dict(size=11)), (2, {"color": "blue"})])
  >>> G.nodes[1]["size"]
  11
  >>> H = nx.Graph()
  >>> H.add_nodes_from(G.nodes(data=True))
  >>> H.nodes[1]["size"]
  11
  ```

  같은 그래프를 수정하는 데 사용한다면 그래프에 대한 이터레이터를 먼저 평가하세요

  ```python
  >>> G = nx.Graph([(0, 1), (1, 2), (3, 4)])
  >>> # wrong way - will raise RuntimeError
  >>> # G.add_nodes_from(n + 1 for n in G.nodes)
  >>> # correct way
  >>> G.add_nodes_from(list(n + 1 for n in G.nodes))
  ```
