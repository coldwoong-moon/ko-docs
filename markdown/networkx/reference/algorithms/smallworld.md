<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/smallworld.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 작은 세상

그래프의 작은 세상 성질을 추정하는 함수입니다.

작은 세상 네트워크(small world network)는 평균 최단 경로 길이가 짧고 군집 계수가 큰 것이 특징입니다.

작은 세상 성질은 보통 시그마 또는 오메가 계수로 측정합니다.

두 계수 모두 주어진 그래프의 평균 군집 계수와 최단 경로 길이를, 그에 상응하는 무작위 그래프나 격자 그래프의 같은 값과 비교합니다.

자세한 정보는 작은 세상 네트워크에 관한 위키백과 문서 [[1]](#r68ac8e14dfc9-1)를 참고하세요.

[[1](#id1)]

작은 세상 네트워크:: <https://en.wikipedia.org/wiki/Small-world_network>

|  |  |
| --- | --- |
| [`random_reference`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.smallworld.random_reference.html)(G[, niter, connectivity, seed]) | 주어진 그래프의 간선을 교환해 무작위 그래프를 계산합니다. |
| [`lattice_reference`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.smallworld.lattice_reference.html)(G[, niter, D, ...]) | 간선을 교환해 주어진 그래프를 격자화합니다. |
| [`sigma`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.smallworld.sigma.html)(G[, niter, nrand, seed]) | 주어진 그래프의 작은 세상 계수(시그마)를 반환합니다. |
| [`omega`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.smallworld.omega.html)(G[, niter, nrand, seed]) | 그래프의 작은 세상 계수(오메가)를 반환합니다. |
