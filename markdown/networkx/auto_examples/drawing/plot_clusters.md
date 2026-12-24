<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_clusters.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 군집 레이아웃

이 예제는 여러 레이아웃을 결합해 노드 군집을 시각화하는 방법을 보여 줍니다.

여기서 사용한 접근 방식은 크기 계수가 서로 다른 레이아웃을 결합하여 노드의 군집의 군집과 같은 계층적 군집화를 시각화하도록 일반화할 수 있습니다.

![plot clusters](../../../../networkx/_images/sphx_glr_plot_clusters_001.png.webp)

```Python
import networkx as nx
import matplotlib.pyplot as plt

G = nx.davis_southern_women_graph()  # Example graph
communities = nx.community.greedy_modularity_communities(G)

# Compute positions for the node clusters as if they were themselves nodes in a
# supergraph using a larger scale factor
supergraph = nx.cycle_graph(len(communities))
superpos = nx.spring_layout(supergraph, scale=2, seed=429)

# Use the "supernode" positions as the center of each node cluster
centers = list(superpos.values())
pos = {}
for center, comm in zip(centers, communities):
    pos.update(nx.spring_layout(nx.subgraph(G, comm), center=center, seed=1430))

# Nodes colored by cluster
for nodes, clr in zip(communities, ("tab:blue", "tab:orange", "tab:green")):
    nx.draw_networkx_nodes(G, pos=pos, nodelist=nodes, node_color=clr, node_size=100)
nx.draw_networkx_edges(G, pos=pos)

plt.tight_layout()
plt.show()
```
