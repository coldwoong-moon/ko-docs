<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graph/plot_triad_types.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 트라이어드

Snijders, T. (2012). “Transitivity and triads.” University of Oxford 논문에 따르면 가능한 트라이어드 유형은 16가지입니다. 이 플롯은 유향 네트워크에서 식별할 수 있는 16가지 트라이어드 유형을 보여 줍니다. 트라이어드 관계는 소셜 네트워크를 분석할 때 특히 유용합니다. 처음 세 숫자는 상호, 비대칭, 널 다이애드(양방향, 단방향, 간선 없음)의 수를 나타내고, 글자는 방향이 위(U), 아래(D), 순환(C), 추이(T) 중 무엇인지를 나타냅니다.

![plot triad types](../../../../networkx/_images/sphx_glr_plot_triad_types_001.png.webp)

```text
findfont: Failed to find font weight extra bold for DejaVu Sans, now using 700.
```

```Python
import networkx as nx
import matplotlib.pyplot as plt

fig, axes = plt.subplots(4, 4, figsize=(10, 10))
triads = {
    "003": [],
    "012": [(1, 2)],
    "102": [(1, 2), (2, 1)],
    "021D": [(3, 1), (3, 2)],
    "021U": [(1, 3), (2, 3)],
    "021C": [(1, 3), (3, 2)],
    "111D": [(1, 2), (2, 1), (3, 1)],
    "111U": [(1, 2), (2, 1), (1, 3)],
    "030T": [(1, 2), (3, 2), (1, 3)],
    "030C": [(1, 3), (3, 2), (2, 1)],
    "201": [(1, 2), (2, 1), (3, 1), (1, 3)],
    "120D": [(1, 2), (2, 1), (3, 1), (3, 2)],
    "120U": [(1, 2), (2, 1), (1, 3), (2, 3)],
    "120C": [(1, 2), (2, 1), (1, 3), (3, 2)],
    "210": [(1, 2), (2, 1), (1, 3), (3, 2), (2, 3)],
    "300": [(1, 2), (2, 1), (2, 3), (3, 2), (1, 3), (3, 1)],
}

for (title, triad), ax in zip(triads.items(), axes.flatten()):
    G = nx.DiGraph()
    G.add_nodes_from([1, 2, 3])
    G.add_edges_from(triad)
    nx.draw_networkx(
        G,
        ax=ax,
        with_labels=False,
        node_color=["green"],
        node_size=200,
        arrowsize=20,
        width=2,
        pos=nx.planar_layout(G),
    )
    ax.set_xlim(val * 1.2 for val in ax.get_xlim())
    ax.set_ylim(val * 1.2 for val in ax.get_ylim())
    ax.text(
        0,
        0,
        title,
        fontsize=15,
        fontweight="extra bold",
        horizontalalignment="center",
        bbox={"boxstyle": "square,pad=0.3", "fc": "none"},
    )
fig.tight_layout()
plt.show()
```
