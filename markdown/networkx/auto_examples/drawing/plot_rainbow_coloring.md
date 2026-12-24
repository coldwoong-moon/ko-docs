<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_rainbow_coloring.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 무지개 색칠

노드 13개의 완전 그래프를 원형 레이아웃으로 생성하고, 노드 거리에 따라 간선에 색을 입힙니다. 노드 거리는 원 위의 임의의 두 노드 사이의 호를 따라 지나가는 노드의 최소 개수로 주어집니다.

이러한 그래프는 Ringel 추측의 대상입니다. 이 추측은 노드가 `2n + 1`개인 모든 완전 그래프를 노드가 `n + 1`개인 임의의 트리로 타일처럼 덮을 수 있다는 것입니다(즉 완전 그래프의 각 간선이 정확히 한 번씩 덮이도록 트리의 사본을 완전 그래프 위에 놓을 수 있습니다). 간선 색칠은 트리 사본을 어떻게 놓을지 결정하는 데 도움이 됩니다.

## 참고 문헌

<https://www.quantamagazine.org/mathematicians-prove-ringels-graph-theory-conjecture-20200219/>

![plot rainbow coloring](../../../../networkx/_images/sphx_glr_plot_rainbow_coloring_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

# A rainbow color mapping using matplotlib's tableau colors
node_dist_to_color = {
    1: "tab:red",
    2: "tab:orange",
    3: "tab:olive",
    4: "tab:green",
    5: "tab:blue",
    6: "tab:purple",
}

# Create a complete graph with an odd number of nodes
nnodes = 13
G = nx.complete_graph(nnodes)

# A graph with (2n + 1) nodes requires n colors for the edges
n = (nnodes - 1) // 2
ndist_iter = list(range(1, n + 1))

# Take advantage of circular symmetry in determining node distances
ndist_iter += ndist_iter[::-1]

def cycle(nlist, n):
    return nlist[-n:] + nlist[:-n]

# Rotate nodes around the circle and assign colors for each edge based on
# node distance
nodes = list(G.nodes())
for i, nd in enumerate(ndist_iter):
    for u, v in zip(nodes, cycle(nodes, i + 1)):
        G[u][v]["color"] = node_dist_to_color[nd]

pos = nx.circular_layout(G)
# Create a figure with 1:1 aspect ratio to preserve the circle.
fig, ax = plt.subplots(figsize=(8, 8))
node_opts = {"node_size": 500, "node_color": "w", "edgecolors": "k", "linewidths": 2.0}
nx.draw_networkx_nodes(G, pos, **node_opts)
nx.draw_networkx_labels(G, pos, font_size=14)
# Extract color from edge data
edge_colors = [edgedata["color"] for _, _, edgedata in G.edges(data=True)]
nx.draw_networkx_edges(G, pos, width=2.0, edge_color=edge_colors)

ax.set_axis_off()
fig.tight_layout()
plt.show()
```
