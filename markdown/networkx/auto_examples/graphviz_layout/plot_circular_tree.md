<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graphviz_layout/plot_circular_tree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 원형 트리

이 예제에는 Graphviz와 PyGraphviz가 필요합니다.

![plot circular tree](../../../../networkx/_images/sphx_glr_plot_circular_tree_001.png.webp)

```Python
import matplotlib.pyplot as plt
import networkx as nx

G = nx.balanced_tree(3, 5)
pos = nx.nx_agraph.graphviz_layout(G, prog="twopi", args="")
plt.figure(figsize=(8, 8))
nx.draw(G, pos, node_size=20, alpha=0.5, node_color="blue", with_labels=False)
plt.axis("equal")
plt.show()
```
