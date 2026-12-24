<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.graphml.read_graphml.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# read_graphml

**read_graphml(*path*, *node_type=<class 'str'>*, *edge_key_type=<class 'int'>*, *force_multigraph=False*)**
  path에서 GraphML 형식의 그래프를 읽습니다.

  **매개변수:**
    **path : file or string**
      읽을 파일 이름 또는 파일 핸들입니다. 이름이 .gz 또는 .bz2로 끝나는 파일은 압축이 해제됩니다.

    **node_type: Python type (default: str)**
      노드 id를 이 형으로 변환합니다.

    **edge_key_type: Python type (default: int)**
      graphml 간선 id를 이 형으로 변환합니다. 다중 그래프는 id를 간선 키로 사용합니다. 다중 그래프가 아니면 “id”라는 이름으로 간선 속성 딕셔너리에 추가합니다.

    **force_multigraph : bool (default: False)**
      True이면 간선 키가 있는 다중 그래프를 반환합니다. False(기본값)이면 그래프에 다중 간선이 있을 때 다중 그래프를 반환합니다.

  **반환값:**
    **graph: NetworkX graph**
      평행 간선이 있거나 `force_multigraph=True`이면 MultiGraph 또는 MultiDiGraph를 반환합니다. 그렇지 않으면 Graph/DiGraph를 반환합니다. 파일에 유향 그래프라고 표시되어 있으면 반환되는 그래프는 유향 그래프입니다.

  참고 사항

  기본 노드 속성과 기본 간선 속성은 각 노드와 간선에 전파되지 않습니다. 원한다면 다음과 같은 방법으로 `G.graph`에서 가져와 노드 속성과 간선 속성에 적용할 수 있습니다.

  ```python
  >>> default_color = G.graph["node_default"]["color"]
  >>> for node, data in G.nodes(data=True):
  ...     if "color" not in data:
  ...         data["color"] = default_color
  >>> default_color = G.graph["edge_default"]["color"]
  >>> for u, v, data in G.edges(data=True):
  ...     if "color" not in data:
  ...         data["color"] = default_color
  ```

  이 구현은 혼합 그래프(유향 간선과 무향 간선이 함께 있는 그래프), 하이퍼그래프, 중첩 그래프, 포트를 지원하지 않습니다.

  다중 그래프의 경우 GraphML 간선 “id”를 간선 키로 사용합니다. 지정되어 있지 않으면 “key” 속성을 사용합니다. “key” 속성도 없으면 NetworkX 다중 그래프의 기본 간선 키가 제공됩니다.

  yEd “yfiles” 확장이 있는 파일을 읽을 수 있습니다. 노드 모양의 유형은 `shape_type` 노드 속성에 보존됩니다.

  yEd 압축 파일(“file.graphmlz” 확장자)은 파일 이름을 “file.graphml.gz”로 바꾸면 읽을 수 있습니다.
