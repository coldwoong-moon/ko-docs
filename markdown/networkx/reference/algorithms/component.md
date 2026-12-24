<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/component.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 연결 요소

## 연결성

|  |  |
| --- | --- |
| [`is_connected`](generated/networkx.algorithms.components.is_connected.md#networkx.algorithms.components.is_connected "networkx.algorithms.components.is_connected")(G) | 그래프가 연결되어 있으면 True, 아니면 False를 반환합니다. |
| [`number_connected_components`](generated/networkx.algorithms.components.number_connected_components.md#networkx.algorithms.components.number_connected_components "networkx.algorithms.components.number_connected_components")(G) | 연결 요소의 수를 반환합니다. |
| [`connected_components`](generated/networkx.algorithms.components.connected_components.md#networkx.algorithms.components.connected_components "networkx.algorithms.components.connected_components")(G) | 연결 요소를 생성합니다. |
| [`node_connected_component`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.node_connected_component.html)(G, n) | 노드 n을 포함하는 그래프 요소에 있는 노드의 집합을 반환합니다. |

## 강한 연결성

|  |  |
| --- | --- |
| [`is_strongly_connected`](generated/networkx.algorithms.components.is_strongly_connected.md#networkx.algorithms.components.is_strongly_connected "networkx.algorithms.components.is_strongly_connected")(G) | 유향 그래프가 강하게 연결되어 있는지 검사합니다. |
| [`number_strongly_connected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.number_strongly_connected_components.html)(G) | 그래프의 강한 연결 요소의 수를 반환합니다. |
| [`strongly_connected_components`](generated/networkx.algorithms.components.strongly_connected_components.md#networkx.algorithms.components.strongly_connected_components "networkx.algorithms.components.strongly_connected_components")(G) | 그래프의 강한 연결 요소에 있는 노드를 생성합니다. |
| [`kosaraju_strongly_connected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.kosaraju_strongly_connected_components.html)(G[, ...]) | 그래프의 강한 연결 요소에 있는 노드를 생성합니다. |
| [`condensation`](generated/networkx.algorithms.components.condensation.md#networkx.algorithms.components.condensation "networkx.algorithms.components.condensation")(G[, scc]) | G의 응축을 반환합니다. |

## 약한 연결성

|  |  |
| --- | --- |
| [`is_weakly_connected`](generated/networkx.algorithms.components.is_weakly_connected.md#networkx.algorithms.components.is_weakly_connected "networkx.algorithms.components.is_weakly_connected")(G) | 유향 그래프가 약하게 연결되어 있는지 검사합니다. |
| [`number_weakly_connected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.number_weakly_connected_components.html)(G) | G의 약한 연결 요소의 수를 반환합니다. |
| [`weakly_connected_components`](generated/networkx.algorithms.components.weakly_connected_components.md#networkx.algorithms.components.weakly_connected_components "networkx.algorithms.components.weakly_connected_components")(G) | G의 약한 연결 요소를 생성합니다. |

## 끌개 요소

|  |  |
| --- | --- |
| [`is_attracting_component`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_attracting_component.html)(G) | `G`가 끌개 요소 하나로 이루어져 있으면 True를 반환합니다. |
| [`number_attracting_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.number_attracting_components.html)(G) | `G`에 있는 끌개 요소의 수를 반환합니다. |
| [`attracting_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.attracting_components.html)(G) | `G`의 끌개 요소를 생성합니다. |

## 이중 연결 요소

|  |  |
| --- | --- |
| [`is_biconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_biconnected.html)(G) | 그래프가 이중 연결이면 True, 아니면 False를 반환합니다. |
| [`biconnected_components`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.biconnected_components.html)(G) | 그래프의 이중 연결 요소마다 하나씩, 노드 집합의 제너레이터를 반환합니다. |
| [`biconnected_component_edges`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.biconnected_component_edges.html)(G) | 입력 그래프의 이중 연결 요소마다 하나씩, 간선 리스트의 제너레이터를 반환합니다. |
| [`articulation_points`](generated/networkx.algorithms.components.articulation_points.md#networkx.algorithms.components.articulation_points "networkx.algorithms.components.articulation_points")(G) | 그래프의 단절점(articulation point, cut vertex)을 산출합니다. |

## 반연결성

|  |  |
| --- | --- |
| [`is_semiconnected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.is_semiconnected.html)(G) | 그래프가 반연결(semiconnected)이면 True, 아니면 False를 반환합니다. |
