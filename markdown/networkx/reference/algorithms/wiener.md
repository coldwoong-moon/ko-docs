<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/wiener.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 위너 지수

그래프의 위너 지수와 관련된 함수입니다.

위너 지수(Wiener Index)는 노드 사이의 거리와 노드의 차수와 관련된 그래프의 위상적 측도입니다. Schultz 지수와 Gutman 지수도 비슷한 측도입니다. 이들은 화학 결합으로 연결된 원자의 네트워크를 통해 분자를 분류하는 데 사용됩니다. 이 지수는 분자의 기능적 측면과 상관관계가 있습니다.

## 참고 문헌

[1]

[위키백과: Wiener Index](https://en.wikipedia.org/wiki/Wiener_index)

[2]

M.V. Diudeaa and I. Gutman, Wiener-Type Topological Indices,
Croatica Chemica Acta, 71 (1998), 21-51.
<https://hrcak.srce.hr/132323>

|  |  |
| --- | --- |
| [`wiener_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.wiener.wiener_index.html)(G[, weight]) | 주어진 그래프의 위너 지수를 반환합니다. |
| [`schultz_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.wiener.schultz_index.html)(G[, weight]) | `G`의 (제1종) Schultz 지수를 반환합니다. |
| [`gutman_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.wiener.gutman_index.html)(G[, weight]) | 그래프 `G`의 Gutman 지수를 반환합니다. |
| [`hyper_wiener_index`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.wiener.hyper_wiener_index.html)(G[, weight]) | 그래프 `G`의 하이퍼 위너 지수를 반환합니다. |
