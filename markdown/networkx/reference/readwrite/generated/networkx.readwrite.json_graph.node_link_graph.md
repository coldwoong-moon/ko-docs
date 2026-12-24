<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.node_link_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# node_link_graph

**node_link_graph(*data*, *directed=False*, *multigraph=True*, *, *source='source'*, *target='target'*, *name='id'*, *key='key'*, *edges='edges'*, *nodes='nodes'*)**
  노드-링크 데이터 형식에서 그래프를 만들어 반환합니다.

  JSON에서 역직렬화할 때 유용합니다.

  **매개변수:**
    **data : dict**
      노드-링크 형식의 그래프 데이터입니다.

    **directed : bool**
      True이고 데이터에 방향이 지정되어 있지 않으면 유향 그래프를 반환합니다.

    **multigraph : bool**
      True이고 데이터에 다중 그래프 여부가 지정되어 있지 않으면 다중 그래프를 반환합니다.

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
    **G : NetworkX graph**
      NetworkX 그래프 객체입니다.

  더 보기

  **[`node_link_data`](networkx.readwrite.json_graph.node_link_data.md#networkx.readwrite.json_graph.node_link_data "networkx.readwrite.json_graph.node_link_data"), [`adjacency_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.adjacency_data.html), [`tree_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.tree_data.html)**

  참고 사항

  ‘key’ 속성은 다중 그래프에만 사용됩니다.

  [`node_link_data`](networkx.readwrite.json_graph.node_link_data.md#networkx.readwrite.json_graph.node_link_data "networkx.readwrite.json_graph.node_link_data")를 [`node_link_graph`](#networkx.readwrite.json_graph.node_link_graph "networkx.readwrite.json_graph.node_link_graph")와 함께 사용하려면 속성의 키워드 이름이 일치해야 합니다.

  예제

  그래프를 변환해 노드-링크 형식의 데이터를 만듭니다.

  ```python
  >>> from pprint import pprint
  >>> G = nx.Graph([("A", "B")])
  >>> data = nx.node_link_data(G)
  >>> pprint(data)
  {'directed': False,
   'edges': [{'source': 'A', 'target': 'B'}],
   'graph': {},
   'multigraph': False,
   'nodes': [{'id': 'A'}, {'id': 'B'}]}
  ```

  노드-링크 형식의 데이터를 그래프로 되돌립니다.

  ```python
  >>> H = nx.node_link_graph(data)
  >>> print(H.edges)
  [('A', 'B')]
  ```

  JSON으로 그래프를 직렬화하고 역직렬화하려면 다음과 같이 합니다.

  ```python
  >>> import json
  >>> d = json.dumps(nx.node_link_data(G))
  >>> H = nx.node_link_graph(json.loads(d))
  >>> print(G.edges, H.edges)
  [('A', 'B')] [('A', 'B')]
  ```
