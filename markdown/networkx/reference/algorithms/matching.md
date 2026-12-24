<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/matching.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 매칭

그래프에서 매칭을 계산하고 검증하는 함수입니다.

|  |  |
| --- | --- |
| [`is_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.matching.is_matching.html)(G, matching) | `matching`이 `G`의 유효한 매칭이면 True를 반환합니다. |
| [`is_maximal_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.matching.is_maximal_matching.html)(G, matching) | `matching`이 `G`의 극대 매칭이면 True를 반환합니다. |
| [`is_perfect_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.matching.is_perfect_matching.html)(G, matching) | `matching`이 `G`의 완벽 매칭이면 True를 반환합니다. |
| [`maximal_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.matching.maximal_matching.html)(G) | 그래프에서 극대 매칭을 찾습니다. |
| [`max_weight_matching`](generated/networkx.algorithms.matching.max_weight_matching.md#networkx.algorithms.matching.max_weight_matching "networkx.algorithms.matching.max_weight_matching")(G[, maxcardinality, weight]) | G의 최대 가중 매칭을 계산합니다. |
| [`min_weight_matching`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.matching.min_weight_matching.html)(G[, weight]) | `G`의 최소 가중 최대 크기 매칭을 계산합니다. |
