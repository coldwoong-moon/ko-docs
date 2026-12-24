<!-- 원문: https://networkx.org/documentation/stable/auto_examples/basic/plot_simple_graph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 단순 그래프

수동 레이아웃으로 단순 그래프를 그립니다.

![plot simple graph](../../../../networkx/_images/sphx_glr_plot_simple_graph_001.png.webp)

```Python
import networkx as nx
import matplotlib.pyplot as plt

G = nx.Graph([(1, 2), (1, 3), (1, 5), (2, 3), (3, 4), (4, 5)])

# explicitly set positions
pos = {1: (0, 0), 2: (-1, 0.3), 3: (2, 0.17), 4: (4, 0.255), 5: (5, 0.03)}

options = {
    "font_size": 36,
    "node_size": 3000,
    "node_color": "white",
    "edgecolors": "black",
    "linewidths": 5,
    "width": 5,
}
nx.draw(G, pos, with_labels=True, **options)
plt.show()
```
