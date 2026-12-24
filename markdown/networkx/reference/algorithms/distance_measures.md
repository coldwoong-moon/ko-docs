<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/distance_measures.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 거리 측도

그래프의 지름, 반지름, 이심률과 그 밖의 특성입니다.

|  |  |
| --- | --- |
| [`center`](generated/networkx.algorithms.distance_measures.center.md#networkx.algorithms.distance_measures.center "networkx.algorithms.distance_measures.center")(G[, e, usebounds, weight]) | 그래프 G의 중심을 반환합니다. |
| [`centroid`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.centroid.html)(G[, weight, attr, sp]) | 연결 그래프의 무게중심을, 선택적으로 간선 가중치를 사용해 계산합니다. |
| [`diameter`](generated/networkx.algorithms.distance_measures.diameter.md#networkx.algorithms.distance_measures.diameter "networkx.algorithms.distance_measures.diameter")(G[, e, usebounds, weight]) | 그래프 G의 지름을 반환합니다. |
| [`harmonic_diameter`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.harmonic_diameter.html)(G[, sp, weight]) | 그래프 G의 조화 지름을 반환합니다. |
| [`eccentricity`](generated/networkx.algorithms.distance_measures.eccentricity.md#networkx.algorithms.distance_measures.eccentricity "networkx.algorithms.distance_measures.eccentricity")(G[, v, sp, weight]) | G에 있는 노드의 이심률을 반환합니다. |
| [`effective_graph_resistance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.effective_graph_resistance.html)(G[, weight, ...]) | G의 유효 그래프 저항을 반환합니다. |
| [`kemeny_constant`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.kemeny_constant.html)(G, *[, weight]) | 주어진 그래프의 Kemeny 상수를 반환합니다. |
| [`periphery`](generated/networkx.algorithms.distance_measures.periphery.md#networkx.algorithms.distance_measures.periphery "networkx.algorithms.distance_measures.periphery")(G[, e, usebounds, weight]) | 그래프 G의 주변부를 반환합니다. |
| [`radius`](generated/networkx.algorithms.distance_measures.radius.md#networkx.algorithms.distance_measures.radius "networkx.algorithms.distance_measures.radius")(G[, e, usebounds, weight]) | 그래프 G의 반지름을 반환합니다. |
| [`resistance_distance`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.distance_measures.resistance_distance.html)(G[, nodeA, nodeB, ...]) | 그래프 G의 노드 쌍 사이의 저항 거리를 반환합니다. |
