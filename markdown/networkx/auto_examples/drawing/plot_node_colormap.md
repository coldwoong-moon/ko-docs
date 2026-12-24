<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_node_colormap.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 노드 컬러맵

matplotlib으로 그래프를 그리고 차수에 따라 색을 입힙니다.

![plot node colormap](../../../../networkx/_images/sphx_glr_plot_node_colormap_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

G = nx.cycle_graph(24)
pos = nx.circular_layout(G)
nx.draw(G, pos, node_color=range(24), node_size=800, cmap=plt.cm.Blues)
plt.show()
```
