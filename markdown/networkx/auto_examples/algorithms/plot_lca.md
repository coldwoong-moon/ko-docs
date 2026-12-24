<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_lca.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 최저 공통 조상

노드 쌍의 LCA를 계산하고 시각화합니다.

무작위로 생성한 유향 트리에서 특정 노드 쌍의 최저 공통 조상(LCA)을 계산합니다. 그런 다음 이 노드 쌍과 LCA를 선택한 색 구성으로 시각화합니다.

더 보기

**[Lowest Common Ancestor](https://networkx.org/nx-guides/content/algorithms/lca/LCA.html)**
  NetworkX의 최저 공통 조상 알고리즘에 대한 더 깊이 있는 안내입니다.

![Visualize Lowest Common Ancestors of node pairs](../../../../networkx/_images/sphx_glr_plot_lca_001.png.webp)

```Python
import networkx as nx
import matplotlib.pyplot as plt

G = nx.DiGraph(
    [
        (0, 2),
        (2, 7),
        (2, 11),
        (5, 6),
        (6, 9),
        (6, 8),
        (7, 1),
        (7, 3),
        (8, 12),
        (11, 10),
        (11, 5),
        (12, 4),
        (12, 13),
    ]
)
pos = nx.nx_agraph.graphviz_layout(G, prog="dot")

# Compute lowest-common ancestors for certain node pairs
ancestors = list(nx.all_pairs_lowest_common_ancestor(G, ((1, 3), (4, 9), (13, 10))))

# Create node color and edge color lists
node_colors = ["#D5D7D8" for _ in G]
node_edge_colors = ["None" for _ in G]
node_seq = list(G.nodes)
clr_pairs = (("cyan", "tab:blue"), ("moccasin", "tab:orange"), ("lime", "tab:green"))
for (children, ancestor), (child_clr, anc_clr) in zip(ancestors, clr_pairs):
    for c in children:
        node_colors[node_seq.index(c)] = child_clr
    node_colors[node_seq.index(ancestor)] = anc_clr
    node_edge_colors[node_seq.index(ancestor)] = "black"

# Plot tree
plt.figure(figsize=(15, 15))
plt.title("Visualize Lowest Common Ancestors of node pairs")
nx.draw_networkx_nodes(
    G, pos, node_color=node_colors, node_size=2000, edgecolors=node_edge_colors
)
nx.draw_networkx_edges(G, pos)
nx.draw_networkx_labels(G, pos, font_size=15)
plt.show()
```
