<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.node_link_data.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# node_link_data

**node_link_data(*G*, *, *source='source'*, *target='target'*, *name='id'*, *key='key'*, *edges='edges'*, *nodes='nodes'*)**
  JSON 직렬화와 JavaScript 문서에서의 사용에 적합한 노드-링크 형식의 데이터를 반환합니다.

  **매개변수:**
    **G : NetworkX graph**

    **source : string**
      NetworkX 내부 그래프 데이터를 저장할 때 사용할 ‘source’ 속성 이름을 제공하는 문자열입니다.

    **target : string**
      NetworkX 내부 그래프 데이터를 저장할 때 사용할 ‘target’ 속성 이름을 제공하는 문자열입니다.

    **name : string**
      NetworkX 내부 그래프 데이터를 저장할 때 사용할 ‘name’ 속성 이름을 제공하는 문자열입니다.

    **key : string**
      NetworkX 내부 그래프 데이터를 저장할 때 사용할 ‘key’ 속성 이름을 제공하는 문자열입니다.

    **edges : string**
      NetworkX 내부 그래프 데이터를 저장할 때 사용할 ‘edges’ 속성 이름을 제공하는 문자열입니다.

    **nodes : string**
      NetworkX 내부 그래프 데이터를 저장할 때 사용할 ‘nodes’ 속성 이름을 제공하는 문자열입니다.

  **반환값:**
    **data : dict**
      노드-링크 형식의 데이터를 담은 딕셔너리입니다.

  **예외:**
    **NetworkXError**
      ‘source’, ‘target’, ‘key’의 값이 고유하지 않은 경우.

  더 보기

  **[`node_link_graph`](networkx.readwrite.json_graph.node_link_graph.md#networkx.readwrite.json_graph.node_link_graph "networkx.readwrite.json_graph.node_link_graph"), [`adjacency_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.adjacency_data.html), [`tree_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.tree_data.html)**

  참고 사항

  그래프, 노드, 간선 속성이 이 형식으로 저장됩니다. JSON을 준수하기 위해 속성 키가 문자열로 변환된다는 점에 유의하세요.

  ‘key’ 속성은 다중 그래프에만 사용됩니다.

  [`node_link_data`](#networkx.readwrite.json_graph.node_link_data "networkx.readwrite.json_graph.node_link_data")를 [`node_link_graph`](networkx.readwrite.json_graph.node_link_graph.md#networkx.readwrite.json_graph.node_link_graph "networkx.readwrite.json_graph.node_link_graph")와 함께 사용하려면 속성의 키워드 이름이 일치해야 합니다.

  예제

  ```python
  >>> from pprint import pprint
  >>> G = nx.Graph([("A", "B")])
  >>> data1 = nx.node_link_data(G)
  >>> pprint(data1)
  {'directed': False,
   'edges': [{'source': 'A', 'target': 'B'}],
   'graph': {},
   'multigraph': False,
   'nodes': [{'id': 'A'}, {'id': 'B'}]}
  ```

  JSON으로 직렬화하려면 다음과 같이 합니다.

  ```python
  >>> import json
  >>> s1 = json.dumps(data1)
  >>> pprint(s1)
  ('{"directed": false, "multigraph": false, "graph": {}, "nodes": [{"id": "A"}, '
   '{"id": "B"}], "edges": [{"source": "A", "target": "B"}]}')
  ```

  [`node_link_data`](#networkx.readwrite.json_graph.node_link_data "networkx.readwrite.json_graph.node_link_data")를 인코더 함수로 전달해 그래프를 직렬화할 수도 있습니다.

  ```python
  >>> s1 = json.dumps(G, default=nx.node_link_data)
  >>> pprint(s1)
  ('{"directed": false, "multigraph": false, "graph": {}, "nodes": [{"id": "A"}, '
   '{"id": "B"}], "edges": [{"source": "A", "target": "B"}]}')
  ```

  NetworkX 내부 그래프 데이터를 저장하는 데 사용할 속성 이름을 키워드 옵션으로 지정할 수 있습니다.

  ```python
  >>> H = nx.gn_graph(2)
  >>> data2 = nx.node_link_data(
  ...     H, edges="links", source="from", target="to", nodes="vertices"
  ... )
  >>> pprint(data2)
  {'directed': True,
   'graph': {},
   'links': [{'from': 1, 'to': 0}],
   'multigraph': False,
   'vertices': [{'id': 0}, {'id': 1}]}
  ```
