<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_bipartite_motif_abcore.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 이분 모티프: α/β-코어

이분 그래프의 알파-베타 코어는 위쪽 집합의 각 노드가 적어도 `alpha`개의 이웃을 가지고 아래쪽 집합의 각 노드가 적어도 `beta`개의 이웃을 가지는 극대 부분 그래프입니다.

![plot bipartite motif abcore](../../../../networkx/_images/sphx_glr_plot_bipartite_motif_abcore_001.png.webp)

```text
Nodes comprising the α(2)/β(3)-core of G: {2, 5, 6, 7, 8, 9}
```

```Python
import networkx as nx
import matplotlib.pyplot as plt

# A connected bipartite graph
G = nx.bipartite.havel_hakimi_graph(
    [1, 2, 3, 2, 1, 2, 3, 2], [5, 7, 1, 1, 2], create_using=nx.Graph
)
U, V = nx.bipartite.sets(G)

# Compute the alpha/beta-core of G
alpha, beta = 2, 3
G_core = G.copy()
while remove_nodes := [
    n for n, d in G_core.degree() if ((n in U and d < alpha) or (n in V and d < beta))
]:
    G_core.remove_nodes_from(remove_nodes)
print(f"Nodes comprising the α({alpha})/β({beta})-core of G: {set(G_core.nodes)}")

# Visualize the graph
fig, ax = plt.subplots()
pos = nx.bipartite_layout(G, nodes=U)
nx.draw(G, pos=pos, ax=ax, with_labels=True)
# Highlight the nodes of the a/b core in red
nx.draw_networkx_nodes(G, pos=pos, nodelist=list(G_core), node_color="tab:red")
plt.show()
```
