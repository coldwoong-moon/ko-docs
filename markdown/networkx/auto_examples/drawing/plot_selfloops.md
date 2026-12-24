<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_selfloops.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 자기 루프

자기 루프는 같은 노드에서 시작해 같은 노드에서 끝나는 간선입니다. 이 예제는 `nx_pylab`으로 자기 루프를 그리는 방법을 보여 줍니다.

![plot selfloops](../../../../networkx/_images/sphx_glr_plot_selfloops_001.png.webp)

```Python
import networkx as nx
import matplotlib.pyplot as plt

# Create a graph and add a self-loop to node 0
G = nx.complete_graph(3, create_using=nx.DiGraph)
G.add_edge(0, 0)
pos = nx.circular_layout(G)

# As of version 2.6, self-loops are drawn by default with the same styling as
# other edges
nx.draw(G, pos, with_labels=True)

# Add self-loops to the remaining nodes
edgelist = [(1, 1), (2, 2)]
G.add_edges_from(edgelist)

# Draw the newly added self-loops with different formatting
nx.draw_networkx_edges(G, pos, edgelist=edgelist, arrowstyle="<|-", style="dashed")

plt.show()
```
