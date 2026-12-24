<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_metric_closure.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 거리 폐포

그래프의 *거리 폐포*(metric closure)는 각 간선 가중치가 원래 그래프에서 두 노드 사이의 최단 경로 거리에 해당하는 완전 그래프입니다.

이 예제는 [`all_pairs_shortest_path_length()`](../../reference/algorithms/generated/networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length.md#networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length "networkx.algorithms.shortest_paths.unweighted.all_pairs_shortest_path_length")를 사용해 구성한 *가중치 없는* 거리 폐포를 보여 줍니다. 여기서는 각 간선의 가중치를 1로 가정하므로, 거리는 노드 사이의 최소 홉 수에 해당합니다.

가중 그래프의 거리 폐포는 대신 [`all_pairs_dijkstra_path_length()`](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.weighted.all_pairs_dijkstra_path_length.html)로 얻을 수 있습니다. 이 함수는 경로를 따라 간선 가중치의 최소 총합을 사용해 거리를 계산합니다.

![Original Graph, Metric Closure of Original Graph](../../../../networkx/_images/sphx_glr_plot_metric_closure_001.png.webp)

```text
{0: {0: 0, 1: 1, 2: 1, 3: 2, 4: 2},
 1: {0: 1, 1: 0, 2: 2, 3: 1, 4: 2},
 2: {0: 1, 1: 2, 2: 0, 3: 1, 4: 1},
 3: {0: 2, 1: 1, 2: 1, 3: 0, 4: 1},
 4: {0: 2, 1: 2, 2: 1, 3: 1, 4: 0}}
```

```Python
import networkx as nx
import matplotlib.pyplot as plt
from pprint import pprint

# Creating five nodes from index 0 to 4
G = nx.house_graph()

# Find the all-pairs shortest distance
# all_pairs_shortest_path_length returns a one-time generator,
# so wrap with dict() to materialize results for reuse
paths = dict(nx.all_pairs_shortest_path_length(G))

# Dictionary format: u: {v: d}, meaning "distance d from node u to node v"
pprint(paths)

# Metric closure of G
M = nx.Graph()
for u, dist_dict in paths.items():
    for v, d in dist_dict.items():
        if u != v:  # avoid self-loops
            M.add_edge(u, v, distance=d)
# Visualize G and its metric closure
fig, axes = plt.subplots(1, 2, figsize=(10, 4))

pos = {0: (0, 0), 1: (1, 0), 2: (0, 1), 3: (1, 1), 4: (0.5, 2.0)}
nx.draw(G, pos, with_labels=True, ax=axes[0])
nx.draw_networkx_edge_labels(
    G,
    pos,
    edge_labels={(u, v): 1 for u, v, d in G.edges(data=True)},
    ax=axes[0],
)
axes[0].set_title("Original Graph")

pos_mc = nx.circular_layout(M)
nx.draw(M, pos_mc, with_labels=True, ax=axes[1])
nx.draw_networkx_edge_labels(
    M,
    pos_mc,
    edge_labels={(u, v): d for u, v, d in M.edges(data="distance")},
    ax=axes[1],
)
axes[1].set_title("Metric Closure of Original Graph")

plt.show()
```
