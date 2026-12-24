<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_krackhardt_centrality.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Krackhardt 중심성

Krackhardt 소셜 네트워크의 중심성 측도입니다.

![plot krackhardt centrality](../../../../networkx/_images/sphx_glr_plot_krackhardt_centrality_001.png.webp)

```text
Betweenness
 0 0.023
 1 0.023
 2 0.000
 3 0.102
 4 0.000
 5 0.231
 6 0.231
 7 0.389
 8 0.222
 9 0.000
Degree centrality
 0 0.444
 1 0.444
 2 0.333
 3 0.667
 4 0.333
 5 0.556
 6 0.556
 7 0.333
 8 0.222
 9 0.111
Closeness centrality
 0 0.529
 1 0.529
 2 0.500
 3 0.600
 4 0.500
 5 0.643
 6 0.643
 7 0.600
 8 0.429
 9 0.310
```

```Python
import matplotlib.pyplot as plt
import networkx as nx

G = nx.krackhardt_kite_graph()

print("Betweenness")
b = nx.betweenness_centrality(G)
for v in G.nodes():
    print(f"{v:2} {b[v]:.3f}")

print("Degree centrality")
d = nx.degree_centrality(G)
for v in G.nodes():
    print(f"{v:2} {d[v]:.3f}")

print("Closeness centrality")
c = nx.closeness_centrality(G)
for v in G.nodes():
    print(f"{v:2} {c[v]:.3f}")

pos = nx.spring_layout(G, seed=367)  # Seed layout for reproducibility
nx.draw(G, pos)
plt.show()
```
