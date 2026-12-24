<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_simple_path.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 단순 경로

matplotlib으로 그래프를 그립니다.

![plot simple path](../../../../networkx/_images/sphx_glr_plot_simple_path_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

G = nx.path_graph(8)
pos = nx.spring_layout(G, seed=47)  # Seed layout for reproducibility
nx.draw(G, pos=pos)
plt.show()
```
