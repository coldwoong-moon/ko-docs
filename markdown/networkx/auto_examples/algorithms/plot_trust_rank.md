<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_trust_rank.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# TrustRank

[TrustRank](https://en.wikipedia.org/wiki/TrustRank)는 그래프의 노드에 대한 신뢰 점수를 계산하도록 설계된 알고리즘입니다. 웹 스팸 탐지와 같이 특정 노드(웹 페이지)가 신뢰할 수 있다고 알려져 있고, 그래프 구조에 기반해 다른 노드로 신뢰를 전파하는 것이 목표인 응용에서 특히 유용합니다.

## TrustRank가 PageRank에 의존하는 방식:

TrustRank는 PageRank의 개인화 기능을 사용해 순위를 “시드 노드” 집합 쪽으로 치우치게 합니다. 이 시드 노드는 신뢰할 수 있다고 간주되며 개인화 벡터에서 더 높은 초기 점수를 할당받습니다. 그런 다음 알고리즘은 PageRank와 같은 반복 과정을 사용해 그래프 전체에 신뢰를 전파합니다.

주요 단계:

1. 신뢰할 수 있다고 간주되는 시드 노드의 집합을 정의합니다.
2. 시드 노드에는 같은 신뢰를 할당하고 시드가 아닌 노드에는 0을 할당한 개인화 벡터를 만듭니다.
3. 개인화 벡터로 PageRank 알고리즘을 실행해 모든 노드의 신뢰 점수를 계산합니다.

![plot trust rank](../../../../networkx/_images/sphx_glr_plot_trust_rank_001.png.webp)

```Python
import networkx as nx
import matplotlib.pyplot as plt

G = nx.DiGraph([(1, 2), (1, 3), (2, 4), (3, 4), (3, 5), (4, 1), (5, 6)])

# Define seed nodes (trusted nodes)
seed_nodes = {1, 3}

# Use a personalization vector to assign trust values to seed nodes.
# Seed nodes can have equal trust or custom values, while non-seed nodes are
# assigned zero trust.
trust = {n: 1.0 / len(seed_nodes) if n in seed_nodes else 0 for n in G.nodes}

# Compute TrustRank using PageRank with personalization
trust_rank = nx.pagerank(G, alpha=0.85, personalization=trust)

pos = nx.spring_layout(G, seed=2771)
node_sizes = [trust_rank[n] * 5000 for n in G]

plt.figure(figsize=(8, 6))
nx.draw(
    G,
    pos,
    with_labels=True,
    node_size=node_sizes,
    node_color="skyblue",
    edge_color="gray",
    font_size=10,
)
plt.show()
```
