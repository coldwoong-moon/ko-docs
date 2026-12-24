<!-- 원문: https://networkx.org/documentation/stable/auto_examples/external/plot_igraph.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# igraph

igraph (<https://igraph.org/>) 는 널리 쓰이는 네트워크 분석 패키지로, (다른 많은 기능과 함께) NetworkX와 서로 변환하는 함수를 제공합니다.

```Python
import matplotlib.pyplot as plt
import networkx as nx
import igraph as ig
```

## NetworkX에서 igraph로

```Python
G = nx.dense_gnm_random_graph(30, 40, seed=42)

# largest connected component
components = nx.connected_components(G)
largest_component = max(components, key=len)
H = G.subgraph(largest_component)

# convert to igraph
h = ig.Graph.from_networkx(H)

# Plot the same network with NetworkX and igraph
fig, (ax0, ax1) = plt.subplots(nrows=1, ncols=2, figsize=(12, 6))

# NetworkX draw
ax0.set_title("Plot with NetworkX draw")
nx.draw_kamada_kawai(H, node_size=50, ax=ax0)

# igraph draw
ax1.set_title("Plot with igraph plot")
layout = h.layout_kamada_kawai()
ig.plot(h, layout=layout, target=ax1)
plt.axis("off")
plt.show()
```

![Plot with NetworkX draw, Plot with igraph plot](../../../../networkx/_images/sphx_glr_plot_igraph_001.png.webp)

## igraph에서 NetworkX로

```Python
g = ig.Graph.GRG(30, 0.2)
G = g.to_networkx()
nx.draw(G, node_size=50)
plt.show()
```

![plot igraph](../../../../networkx/_images/sphx_glr_plot_igraph_002.png.webp)
