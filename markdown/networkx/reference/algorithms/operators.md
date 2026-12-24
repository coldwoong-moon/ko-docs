<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/operators.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 연산자

그래프에 대한 단항 연산입니다.

|  |  |
| --- | --- |
| [`complement`](generated/networkx.algorithms.operators.unary.complement.md#networkx.algorithms.operators.unary.complement "networkx.algorithms.operators.unary.complement")(G) | G의 여그래프를 반환합니다. |
| [`reverse`](generated/networkx.algorithms.operators.unary.reverse.md#networkx.algorithms.operators.unary.reverse "networkx.algorithms.operators.unary.reverse")(G[, copy]) | G의 역방향 유향 그래프를 반환합니다. |

합집합, 교집합, 차집합을 포함한 그래프 연산입니다.

|  |  |
| --- | --- |
| [`compose`](generated/networkx.algorithms.operators.binary.compose.md#networkx.algorithms.operators.binary.compose "networkx.algorithms.operators.binary.compose")(G, H) | 노드와 간선을 단일 그래프로 결합하여 그래프 G와 H를 합성합니다. |
| [`union`](generated/networkx.algorithms.operators.binary.union.md#networkx.algorithms.operators.binary.union "networkx.algorithms.operators.binary.union")(G, H[, rename]) | 그래프 G와 H를 결합합니다. |
| [`disjoint_union`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.disjoint_union.html)(G, H) | 그래프 G와 H를 결합합니다. |
| [`intersection`](generated/networkx.algorithms.operators.binary.intersection.md#networkx.algorithms.operators.binary.intersection "networkx.algorithms.operators.binary.intersection")(G, H) | G와 H 모두에 존재하는 노드와 간선만 포함하는 새 그래프를 반환합니다. |
| [`difference`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.difference.html)(G, H) | G에는 존재하지만 H에는 존재하지 않는 간선을 포함하는 새 그래프를 반환합니다. |
| [`symmetric_difference`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.symmetric_difference.html)(G, H) | G와 H 중 한쪽에만 존재하는 간선이 있는 새 그래프를 반환합니다. |
| [`full_join`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.binary.full_join.html)(G, H[, rename]) | 그래프 G와 H의 완전 조인을 반환합니다. |

여러 그래프에 대한 연산입니다.

|  |  |
| --- | --- |
| [`compose_all`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.all.compose_all.html)(graphs) | 모든 그래프의 합성을 반환합니다. |
| [`union_all`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.all.union_all.html)(graphs[, rename]) | 모든 그래프의 합집합을 반환합니다. |
| [`disjoint_union_all`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.all.disjoint_union_all.html)(graphs) | 모든 그래프의 서로소 합집합을 반환합니다. |
| [`intersection_all`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.all.intersection_all.html)(graphs) | 모든 그래프에 존재하는 노드와 간선만 포함하는 새 그래프를 반환합니다. |

그래프 곱입니다.

|  |  |
| --- | --- |
| [`cartesian_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.cartesian_product.html)(G, H) | G와 H의 데카르트 곱을 반환합니다. |
| [`lexicographic_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.lexicographic_product.html)(G, H) | G와 H의 사전식 곱을 반환합니다. |
| [`rooted_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.rooted_product.html)(G, H, root) | H의 root를 루트로 하는, 그래프 G와 H의 루트 곱을 반환합니다. |
| [`strong_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.strong_product.html)(G, H) | G와 H의 강한 곱을 반환합니다. |
| [`tensor_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.tensor_product.html)(G, H) | G와 H의 텐서 곱을 반환합니다. |
| [`power`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.power.html)(G, k) | 그래프의 지정된 거듭제곱을 반환합니다. |
| [`corona_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.corona_product.html)(G, H) | G와 H의 코로나 곱을 반환합니다. |
| [`modular_product`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.operators.product.modular_product.html)(G, H) | G와 H의 모듈러 곱을 반환합니다. |
