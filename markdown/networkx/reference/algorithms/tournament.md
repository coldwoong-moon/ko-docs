<!-- 원문: https://networkx.org/documentation/stable/reference/algorithms/tournament.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 토너먼트

토너먼트 그래프에 관한 함수입니다.

[토너먼트 그래프](https://en.wikipedia.org/wiki/Tournament_%28graph_theory%29)(tournament graph)는 완전 방향 그래프입니다. 다시 말해, 서로 다른 노드의 각 쌍을 잇는 유향 간선이 정확히 하나 있는 유향 그래프입니다. 이 모듈에서 그래프를 입력으로 받는 각 함수에는 토너먼트 그래프를 제공해야 합니다. 그래프가 토너먼트 그래프인지 확인할 책임은 호출자에게 있습니다.

```python
>>> G = nx.DiGraph([(0, 1), (1, 2), (2, 0)])
>>> nx.is_tournament(G)
True
```

이 모듈의 함수에 접근하려면 `networkx.tournament` 모듈을 통해야 합니다:

```python
>>> nx.tournament.is_reachable(G, 0, 1)
True
```

|  |  |
| --- | --- |
| [`hamiltonian_path`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.hamiltonian_path.html)(G) | 주어진 토너먼트 그래프의 해밀턴 경로를 반환합니다. |
| [`is_reachable`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.is_reachable.html)(G, s, t) | 토너먼트에서 `s`에서 `t`로 가는 경로가 있는지 판별합니다. |
| [`is_strongly_connected`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.is_strongly_connected.html)(G) | 주어진 토너먼트가 강하게 연결되어 있는지 판별합니다. |
| [`is_tournament`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.is_tournament.html)(G) | `G`가 토너먼트이면, 그리고 그때에만 True를 반환합니다. |
| [`random_tournament`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.random_tournament.html)(n[, seed]) | 노드가 `n`개인 무작위 토너먼트 그래프를 반환합니다. |
| [`score_sequence`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.score_sequence.html)(G) | 주어진 토너먼트 그래프의 점수열을 반환합니다. |
| [`tournament_matrix`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.tournament.tournament_matrix.html)(G) | 주어진 토너먼트 그래프의 토너먼트 행렬을 반환합니다. |
