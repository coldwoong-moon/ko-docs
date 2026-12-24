<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_four_grids.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 네 개의 격자

matplotlib으로 4x4 그래프를 그립니다.

이 예제는 [`networkx.draw`](../../reference/generated/networkx.drawing.nx_pylab.draw.md)에 키워드 인수를 사용해 4x4 격자로 이루어진 단순한 그래프의 시각화를 사용자 정의하는 방법을 보여 줍니다.

![plot four grids](../../../../networkx/_images/sphx_glr_plot_four_grids_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

G = nx.grid_2d_graph(4, 4)  # 4x4 grid

pos = nx.spring_layout(G, iterations=100, seed=39775)

# Create a 2x2 subplot
fig, all_axes = plt.subplots(2, 2)
ax = all_axes.flat

nx.draw(G, pos, ax=ax[0], font_size=8)
nx.draw(G, pos, ax=ax[1], node_size=0, with_labels=False)
nx.draw(
    G,
    pos,
    ax=ax[2],
    node_color="tab:green",
    edgecolors="tab:gray",  # Node surface color
    edge_color="tab:gray",  # Color of graph edges
    node_size=250,
    with_labels=False,
    width=6,
)
H = G.to_directed()
nx.draw(
    H,
    pos,
    ax=ax[3],
    node_color="tab:orange",
    node_size=20,
    with_labels=False,
    arrowsize=10,
    width=2,
)

# Set margins for the axes so that nodes aren't clipped
for a in ax:
    a.margins(0.10)
fig.tight_layout()
plt.show()
```
