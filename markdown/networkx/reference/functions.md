<!-- 원문: https://networkx.org/documentation/stable/reference/functions.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 함수

그래프 메서드와 여러 유틸리티에 대한 함수형 인터페이스입니다.

## Graph

|  |  |
| --- | --- |
| [`degree`](generated/networkx.classes.function.degree.md#networkx.classes.function.degree "networkx.classes.function.degree")(G[, nbunch, weight]) | 단일 노드 또는 노드의 nbunch에 대한 차수 뷰를 반환합니다. |
| [`degree_histogram`](generated/networkx.classes.function.degree_histogram.md#networkx.classes.function.degree_histogram "networkx.classes.function.degree_histogram")(G) | 각 차수 값의 빈도를 리스트로 반환합니다. |
| [`density`](generated/networkx.classes.function.density.md#networkx.classes.function.density "networkx.classes.function.density")(G) | 그래프의 밀도를 반환합니다. |
| [`create_empty_copy`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.create_empty_copy.html)(G[, with_data]) | 모든 간선을 제거한, 그래프 G의 사본을 반환합니다. |
| [`is_directed`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_directed.html)(G) | 그래프가 유향이면 True를 반환합니다. |
| [`to_directed`](generated/networkx.classes.function.to_directed.md#networkx.classes.function.to_directed "networkx.classes.function.to_directed")(graph) | 그래프 `graph`의 유향 뷰를 반환합니다. |
| [`to_undirected`](generated/networkx.classes.function.to_undirected.md#networkx.classes.function.to_undirected "networkx.classes.function.to_undirected")(graph) | 그래프 `graph`의 무향 뷰를 반환합니다. |
| [`is_empty`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_empty.html)(G) | `G`에 간선이 없으면 True를 반환합니다. |
| [`add_star`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.add_star.html)(G_to_add_to, nodes_for_star, **attr) | 그래프 G_to_add_to에 별을 추가합니다. |
| [`add_path`](generated/networkx.classes.function.add_path.md#networkx.classes.function.add_path "networkx.classes.function.add_path")(G_to_add_to, nodes_for_path, **attr) | 그래프 G_to_add_to에 경로를 추가합니다. |
| [`add_cycle`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.add_cycle.html)(G_to_add_to, nodes_for_cycle, **attr) | 그래프 G_to_add_to에 사이클을 추가합니다. |
| [`subgraph`](generated/networkx.classes.function.subgraph.md#networkx.classes.function.subgraph "networkx.classes.function.subgraph")(G, nbunch) | nbunch의 노드에서 유도된 부분 그래프를 반환합니다. |
| [`induced_subgraph`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.induced_subgraph.html)(G, nbunch) | nbunch의 노드만 보여 주는 `G`의 SubGraph 뷰를 반환합니다. |
| [`restricted_view`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.restricted_view.html)(G, nodes, edges) | 노드와 간선을 숨긴 `G`의 뷰를 반환합니다. |
| [`edge_subgraph`](generated/networkx.classes.function.edge_subgraph.md#networkx.classes.function.edge_subgraph "networkx.classes.function.edge_subgraph")(G, edges) | 지정한 간선에서 유도된 부분 그래프의 뷰를 반환합니다. |

## 노드

|  |  |
| --- | --- |
| [`nodes`](generated/networkx.classes.function.nodes.md#networkx.classes.function.nodes "networkx.classes.function.nodes")(G) | 그래프 노드에 대한 NodeView를 반환합니다. |
| [`number_of_nodes`](generated/networkx.classes.function.number_of_nodes.md#networkx.classes.function.number_of_nodes "networkx.classes.function.number_of_nodes")(G) | 그래프의 노드 수를 반환합니다. |
| [`neighbors`](generated/networkx.classes.function.neighbors.md#networkx.classes.function.neighbors "networkx.classes.function.neighbors")(G, n) | 노드 n의 모든 이웃에 대한 이터레이터를 반환합니다. |
| [`all_neighbors`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.all_neighbors.html)(graph, node) | 그래프에 있는 노드의 모든 이웃을 반환합니다. |
| [`non_neighbors`](generated/networkx.classes.function.non_neighbors.md#networkx.classes.function.non_neighbors "networkx.classes.function.non_neighbors")(graph, node) | 그래프에서 노드의 이웃이 아닌 노드를 반환합니다. |
| [`common_neighbors`](generated/networkx.classes.function.common_neighbors.md#networkx.classes.function.common_neighbors "networkx.classes.function.common_neighbors")(G, u, v) | 그래프에 있는 두 노드의 공통 이웃을 반환합니다. |

## 간선

|  |  |
| --- | --- |
| [`edges`](generated/networkx.classes.function.edges.md#networkx.classes.function.edges "networkx.classes.function.edges")(G[, nbunch]) | nbunch의 노드에 접하는 간선의 간선 뷰를 반환합니다. |
| [`number_of_edges`](generated/networkx.classes.function.number_of_edges.md#networkx.classes.function.number_of_edges "networkx.classes.function.number_of_edges")(G) | 그래프의 간선 수를 반환합니다. |
| [`non_edges`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.non_edges.html)(graph) | 그래프에 존재하지 않는 간선을 반환합니다. |

## 자기 루프

|  |  |
| --- | --- |
| [`selfloop_edges`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.selfloop_edges.html)(G[, data, keys, default]) | 자기 루프 간선에 대한 이터레이터를 반환합니다. |
| [`number_of_selfloops`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.number_of_selfloops.html)(G) | 자기 루프 간선의 수를 반환합니다. |
| [`nodes_with_selfloops`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.nodes_with_selfloops.html)(G) | 자기 루프가 있는 노드에 대한 이터레이터를 반환합니다. |

## 속성

|  |  |
| --- | --- |
| [`is_weighted`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_weighted.html)(G[, edge, weight]) | `G`에 가중 간선이 있으면 True를 반환합니다. |
| [`is_negatively_weighted`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_negatively_weighted.html)(G[, edge, weight]) | `G`에 음의 가중치를 갖는 간선이 있으면 True를 반환합니다. |
| [`set_node_attributes`](generated/networkx.classes.function.set_node_attributes.md#networkx.classes.function.set_node_attributes "networkx.classes.function.set_node_attributes")(G, values[, name]) | 주어진 값 또는 값의 딕셔너리로 노드 속성을 설정합니다. |
| [`get_node_attributes`](generated/networkx.classes.function.get_node_attributes.md#networkx.classes.function.get_node_attributes "networkx.classes.function.get_node_attributes")(G, name[, default]) | 그래프에서 노드 속성을 가져옵니다. |
| [`set_edge_attributes`](generated/networkx.classes.function.set_edge_attributes.md#networkx.classes.function.set_edge_attributes "networkx.classes.function.set_edge_attributes")(G, values[, name]) | 주어진 값 또는 값의 딕셔너리로 간선 속성을 설정합니다. |
| [`get_edge_attributes`](generated/networkx.classes.function.get_edge_attributes.md#networkx.classes.function.get_edge_attributes "networkx.classes.function.get_edge_attributes")(G, name[, default]) | 그래프에서 간선 속성을 가져옵니다. |

## 경로

|  |  |
| --- | --- |
| [`is_path`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_path.html)(G, path) | 지정한 경로가 존재하는지를 반환합니다. |
| [`path_weight`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.path_weight.html)(G, path, weight) | 지정한 경로와 가중치에 연관된 총비용을 반환합니다. |

## 그래프 구조 동결하기

|  |  |
| --- | --- |
| [`freeze`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.freeze.html)(G) | 노드나 간선을 추가하거나 제거하는 추가 변경을 막도록 그래프를 수정합니다. |
| [`is_frozen`](https://networkx.org/documentation/stable/reference/generated/networkx.classes.function.is_frozen.html)(G) | 그래프가 동결되어 있으면 True를 반환합니다. |
