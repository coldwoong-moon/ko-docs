<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graphviz_layout/plot_atlas.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 아틀라스

노드가 최대 6개인 모든 연결 그래프의 아틀라스입니다.

이 예제는 PyGraphviz를 통해 Graphviz를 사용합니다.

이미지에는 142개의 그래프가 보여야 합니다. 빈 그래프와 단일 노드 그래프는 플롯하지 않습니다. (142는 수열 oeis.org/A001349에서 2부터 n=6까지의 값의 합입니다.)

![plot atlas](../../../../networkx/_images/sphx_glr_plot_atlas_001.png.webp)

```text
Graph named 'G208' with 809 nodes and 1112 edges
142 connected components
```

```Python
import random

import matplotlib.pyplot as plt
import networkx as nx

GraphMatcher = nx.isomorphism.vf2userfunc.GraphMatcher

def atlas6():
    """Return the atlas of all connected graphs with at most 6 nodes"""

    Atlas = nx.graph_atlas_g()[3:209]  # 0, 1, 2 => no edges. 208 is last 6 node graph
    U = nx.Graph()  # graph for union of all graphs in atlas
    for G in Atlas:
        # check if connected
        if nx.number_connected_components(G) == 1:
            # check if isomorphic to a previous graph
            if not GraphMatcher(U, G).subgraph_is_isomorphic():
                U = nx.disjoint_union(U, G)
    return U

G = atlas6()

print(G)
print(nx.number_connected_components(G), "connected components")

plt.figure(1, figsize=(8, 8))
# layout graphs with positions using graphviz neato
pos = nx.nx_agraph.graphviz_layout(G, prog="neato")
# color nodes the same in each connected subgraph
C = (G.subgraph(c) for c in nx.connected_components(G))
for g in C:
    c = [random.random()] * nx.number_of_nodes(g)  # random color...
    nx.draw(g, pos, node_size=40, node_color=c, vmin=0.0, vmax=1.0, with_labels=False)
plt.show()
```
