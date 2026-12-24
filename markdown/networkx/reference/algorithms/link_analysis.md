<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/link_analysis.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 링크 분석

## PageRank

그래프 구조의 PageRank 분석입니다.

|  |  |
| --- | --- |
| [`pagerank`](generated/networkx.algorithms.link_analysis.pagerank_alg.pagerank.md#networkx.algorithms.link_analysis.pagerank_alg.pagerank "networkx.algorithms.link_analysis.pagerank_alg.pagerank")(G[, alpha, personalization, ...]) | 그래프에 있는 노드의 PageRank를 반환합니다. |
| [`google_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.link_analysis.pagerank_alg.google_matrix.html)(G[, alpha, personalization, ...]) | 그래프의 구글 행렬을 반환합니다. |

## Hits

그래프 구조의 허브와 권위 분석입니다.

|  |  |
| --- | --- |
| [`hits`](generated/networkx.algorithms.link_analysis.hits_alg.hits.md#networkx.algorithms.link_analysis.hits_alg.hits "networkx.algorithms.link_analysis.hits_alg.hits")(G[, max_iter, tol, nstart, normalized, ...]) | 노드의 HITS 허브 값과 권위 값을 반환합니다. |
