<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_edge_colormap.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 간선 컬러맵

matplotlib으로 그래프를 그리고 간선에 색을 입힙니다.

![plot edge colormap](../../../../networkx/_images/sphx_glr_plot_edge_colormap_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

G = nx.star_graph(20)
pos = nx.spring_layout(G, seed=63)  # Seed layout for reproducibility
colors = range(20)
options = {
    "node_color": "#A0CBE2",
    "edge_color": colors,
    "width": 4,
    "edge_cmap": plt.cm.Blues,
    "with_labels": False,
}
nx.draw(G, pos, **options)
plt.show()
```
