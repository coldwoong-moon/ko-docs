<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_degree.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 차수 분석

이 예제는 흔히 쓰는 두 가지 기법인 *차수-순위 플롯*(degree-rank plot)과 *차수 히스토그램*(degree histogram)으로 노드 차수의 분포를 시각화하는 여러 방법을 보여 줍니다.

이 예제에서는 노드가 100개인 무작위 그래프를 생성합니다. 각 노드의 차수를 구하고, 다음 세 가지를 보여 주는 그림을 생성합니다. 1. 연결 요소의 부분 그래프 2. 그래프의 차수-순위 플롯 3. 차수 히스토그램

![Connected components of G, Degree Rank Plot, Degree histogram](../../../../networkx/_images/sphx_glr_plot_degree_001.png.webp)

```Python
import networkx as nx
import numpy as np
import matplotlib.pyplot as plt

G = nx.gnp_random_graph(100, 0.02, seed=10374196)

degree_sequence = sorted((d for n, d in G.degree()), reverse=True)
dmax = max(degree_sequence)

fig = plt.figure("Degree of a random graph", figsize=(8, 8))
# Create a gridspec for adding subplots of different sizes
axgrid = fig.add_gridspec(5, 4)

ax0 = fig.add_subplot(axgrid[0:3, :])
Gcc = G.subgraph(sorted(nx.connected_components(G), key=len, reverse=True)[0])
pos = nx.spring_layout(Gcc, seed=10396953)
nx.draw_networkx_nodes(Gcc, pos, ax=ax0, node_size=20)
nx.draw_networkx_edges(Gcc, pos, ax=ax0, alpha=0.4)
ax0.set_title("Connected components of G")
ax0.set_axis_off()

ax1 = fig.add_subplot(axgrid[3:, :2])
ax1.plot(degree_sequence, "b-", marker="o")
ax1.set_title("Degree Rank Plot")
ax1.set_ylabel("Degree")
ax1.set_xlabel("Rank")

ax2 = fig.add_subplot(axgrid[3:, 2:])
ax2.bar(*np.unique(degree_sequence, return_counts=True))
ax2.set_title("Degree histogram")
ax2.set_xlabel("Degree")
ax2.set_ylabel("# of Nodes")

fig.tight_layout()
plt.show()
```
