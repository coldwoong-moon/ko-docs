<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_multigraphs.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# MultiDiGraph의 간선과 레이블 플롯하기

이 예제는 MultiDiGraph 클래스 객체의 간선과 레이블을 플롯하는 방법을 보여 줍니다. DiGraph와 MultiGraph 클래스 객체에도 똑같이 적용됩니다.

두 노드 사이의 간선 수가 서로 다른 그래프 4개를 만듭니다. 마지막 그래프에는 모든 노드 쌍에 4개의 간선이 있고 노드마다 2개의 자기 루프가 있습니다.

MultiGraph에는 다중 간선이 무제한으로 있을 수 있습니다. 서로 다른 각도로 그릴 수 있으며 이론적으로 노드 레이블이 계속 보이게 할 수 있습니다.

다중 자기 루프는 노드의 네 방향으로 그릴 수 있습니다. 그다음 루프부터는 서로 겹칩니다.

![Product x 1, Product x 2, Product x 3, Product x 4](../../../../networkx/_images/sphx_glr_plot_multigraphs_001.png.webp)

```Python
import itertools as it
import numpy as np
import networkx as nx
import matplotlib.pyplot as plt

def draw_labeled_multigraph(G, attr_name, ax=None):
    """
    Length of connectionstyle must be at least that of a maximum number of edges
    between pair of nodes. This number is maximum one-sided connections
    for directed graph and maximum total connections for undirected graph.
    """
    # Works with arc3 and angle3 connectionstyles
    connectionstyle = [f"arc3,rad={r}" for r in it.accumulate([0.15] * 4)]
    # connectionstyle = [f"angle3,angleA={r}" for r in it.accumulate([30] * 4)]

    pos = nx.shell_layout(G)
    nx.draw_networkx_nodes(G, pos, ax=ax)
    nx.draw_networkx_labels(G, pos, font_size=20, ax=ax)
    nx.draw_networkx_edges(
        G, pos, edge_color="grey", connectionstyle=connectionstyle, ax=ax
    )

    labels = {
        tuple(edge): f"{attr_name}={attrs[attr_name]}"
        for *edge, attrs in G.edges(keys=True, data=True)
    }
    nx.draw_networkx_edge_labels(
        G,
        pos,
        labels,
        connectionstyle=connectionstyle,
        label_pos=0.3,
        font_color="blue",
        bbox={"alpha": 0},
        ax=ax,
    )

nodes = "ABC"
prod = list(it.product(nodes, repeat=2))
pair_dict = {f"Product x {i}": prod * i for i in range(1, 5)}

fig, axes = plt.subplots(2, 2)
for (name, pairs), ax in zip(pair_dict.items(), np.ravel(axes)):
    G = nx.MultiDiGraph()
    for i, (u, v) in enumerate(pairs):
        G.add_edge(u, v, w=round(i / 3, 2))
    draw_labeled_multigraph(G, "w", ax)
    ax.set_title(name)
fig.tight_layout()
plt.show()
```
