<!-- 원문: https://networkx.org/documentation/stable/reference/readwrite/json_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# JSON

NetworkX 그래프에 대해 JSON으로 직렬화할 수 있는 데이터를 생성하고 파싱합니다.

이 형식은 d3.js 예제 <https://d3js.org/> 와 함께 사용하기에 적합합니다.

NetworkX로 생성할 수 있는 세 가지 형식은 다음과 같습니다.

> - d3.js 예제 <https://bl.ocks.org/mbostock/4062045> 와 같은 노드-링크 형식
> - d3.js 예제 <https://bl.ocks.org/mbostock/4063550> 과 같은 트리 형식
> - d3.js 예제 <https://bost.ocks.org/mike/miserables/> 와 같은 인접 형식

|  |  |
| --- | --- |
| [`node_link_data`](generated/networkx.readwrite.json_graph.node_link_data.md#networkx.readwrite.json_graph.node_link_data "networkx.readwrite.json_graph.node_link_data")(G, *[, source, target, name, ...]) | JSON 직렬화와 JavaScript 문서에서의 사용에 적합한 노드-링크 형식의 데이터를 반환합니다. |
| [`node_link_graph`](generated/networkx.readwrite.json_graph.node_link_graph.md#networkx.readwrite.json_graph.node_link_graph "networkx.readwrite.json_graph.node_link_graph")(data[, directed, ...]) | 노드-링크 데이터 형식에서 그래프를 만들어 반환합니다. |
| [`adjacency_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.adjacency_data.html)(G[, attrs]) | JSON 직렬화와 JavaScript 문서에서의 사용에 적합한 인접 형식의 데이터를 반환합니다. |
| [`adjacency_graph`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.adjacency_graph.html)(data[, directed, ...]) | 인접 데이터 형식에서 그래프를 만들어 반환합니다. |
| [`cytoscape_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.cytoscape_data.html)(G[, name, ident]) | Cytoscape JSON 형식(cyjs)의 데이터를 반환합니다. |
| [`cytoscape_graph`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.cytoscape_graph.html)(data[, name, ident]) | cytoscape JSON 형식의 딕셔너리에서 NetworkX 그래프를 만듭니다. |
| [`tree_data`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.tree_data.html)(G, root[, ident, children]) | JSON 직렬화와 JavaScript 문서에서의 사용에 적합한 트리 형식의 데이터를 반환합니다. |
| [`tree_graph`](https://networkx.org/documentation/stable/reference/readwrite/generated/networkx.readwrite.json_graph.tree_graph.html)(data[, ident, children]) | 트리 데이터 형식에서 그래프를 만들어 반환합니다. |
