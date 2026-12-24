<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_greedy_coloring.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 탐욕적 색칠

노드의 어떤 이웃도 그 노드와 같은 색을 가질 수 없도록 하면서, 가능한 한 적은 색으로 그래프를 색칠하려고 시도합니다.

![plot greedy coloring](../../../../networkx/_images/sphx_glr_plot_greedy_coloring_001.png.webp)

```Python
import numpy as np
import networkx as nx
import matplotlib.pyplot as plt
import matplotlib.colors as mpl
from matplotlib import animation

G = nx.dodecahedral_graph()

# Apply greedy coloring
graph_coloring = nx.greedy_color(G)
unique_colors = set(graph_coloring.values())

# Assign colors to nodes based on the greedy coloring
graph_color_to_mpl_color = dict(zip(unique_colors, mpl.TABLEAU_COLORS))
node_colors = [graph_color_to_mpl_color[graph_coloring[n]] for n in G.nodes()]

pos = nx.spring_layout(G, seed=14)
nx.draw(
    G,
    pos,
    with_labels=True,
    node_size=500,
    node_color=node_colors,
    edge_color="grey",
    font_size=12,
    font_color="#333333",
    width=2,
)
plt.show()
```
