<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/link_prediction.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 링크 예측

링크 예측 알고리즘입니다.

|  |  |
| --- | --- |
| [`resource_allocation_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.resource_allocation_index.html)(G[, ebunch]) | ebunch에 있는 모든 노드 쌍의 자원 할당 지수를 계산합니다. |
| [`jaccard_coefficient`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.jaccard_coefficient.html)(G[, ebunch]) | ebunch에 있는 모든 노드 쌍의 자카드 계수를 계산합니다. |
| [`adamic_adar_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.adamic_adar_index.html)(G[, ebunch]) | ebunch에 있는 모든 노드 쌍의 Adamic-Adar 지수를 계산합니다. |
| [`preferential_attachment`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.preferential_attachment.html)(G[, ebunch]) | ebunch에 있는 모든 노드 쌍의 선호적 연결 점수를 계산합니다. |
| [`cn_soundarajan_hopcroft`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.cn_soundarajan_hopcroft.html)(G[, ebunch, community]) | ebunch에 있는 모든 노드 쌍의 공통 이웃 수를 셉니다. |
| [`ra_index_soundarajan_hopcroft`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.ra_index_soundarajan_hopcroft.html)(G[, ebunch, ...]) | 커뮤니티 정보를 사용해 ebunch에 있는 모든 노드 쌍의 자원 할당 지수를 계산합니다. |
| [`within_inter_cluster`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.within_inter_cluster.html)(G[, ebunch, delta, ...]) | ebunch에 있는 모든 노드 쌍의 클러스터 내 공통 이웃과 클러스터 간 공통 이웃의 비율을 계산합니다. |
| [`common_neighbor_centrality`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_prediction.common_neighbor_centrality.html)(G[, ebunch, alpha]) | 각 노드 쌍의 CCPA 점수를 반환합니다. |
