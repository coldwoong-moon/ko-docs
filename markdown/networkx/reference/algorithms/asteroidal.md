<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/asteroidal.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 성상 삼중체

그래프의 성상 삼중체와 성상 수를 위한 알고리즘입니다.

그래프 G의 성상 삼중체(asteroidal triple)는 서로 인접하지 않는 정점 u, v, w 세 개의 집합으로, 그중 어느 두 정점 사이에도 나머지 정점의 닫힌 이웃을 피하는 경로가 존재합니다. 더 형식적으로는, v_j, v_k가 G - N[v_i]의 같은 연결 요소에 속하며, 여기서 N[v_i]는 v_i의 닫힌 이웃을 나타냅니다. 성상 삼중체를 포함하지 않는 그래프를 AT-free 그래프라고 합니다. AT-free 그래프는 많은 NP-완전 문제를 다항 시간에 풀 수 있는 그래프 클래스입니다. 독립 집합과 채색이 그런 문제에 속합니다.

|  |  |
| --- | --- |
| [`is_at_free`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.asteroidal.is_at_free.html)(G) | 그래프가 AT-free인지 확인합니다. |
| [`find_asteroidal_triple`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.asteroidal.find_asteroidal_triple.html)(G) | 주어진 그래프에서 성상 삼중체를 찾습니다. |
