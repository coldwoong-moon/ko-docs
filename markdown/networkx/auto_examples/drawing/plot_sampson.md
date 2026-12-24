<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_sampson.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Sampson

Sampson의 수도원 데이터입니다.

zip 파일에서 데이터를 읽고 여러 프레임을 플롯하는 방법을 보여 줍니다.

데이터 파일은 다음에서 찾을 수 있습니다.

- <https://github.com/networkx/networkx/blob/main/examples/drawing/sampson_data.zip>

![samplike1, samplike2, samplike3, samplike1,2,3](../../../../networkx/_images/sphx_glr_plot_sampson_001.png.webp)

```Python
import zipfile

import matplotlib.pyplot as plt
import networkx as nx

# Extract the edge data for the 3 sampson-like graphs from the archive
with zipfile.ZipFile("sampson_data.zip") as zf:
    G1, G2, G3 = [
        nx.parse_edgelist(
            zf.read(f"samplike{n}.txt").decode().split("\n"), delimiter="\t"
        )
        for n in (1, 2, 3)
    ]

# Use the same layout for all 3 examples
pos = nx.spring_layout(G3, iterations=100, seed=173)

fig, axes = plt.subplots(2, 2)
plot_opts = {"node_size": 50, "with_labels": False}

# Plot each graph individually
for num, (G, ax) in enumerate(zip((G1, G2, G3), axes.ravel()), start=1):
    nx.draw(G, pos, ax=ax, **plot_opts)
    ax.set_title(f"samplike{num}")

# In the last frame, plot all 3 graphs together
ax = axes[1, 1]
nx.draw_networkx_nodes(G3, pos, ax=ax, node_size=50)
for G, edge_clr in zip((G1, G2, G3), "rgb"):
    nx.draw_networkx_edges(G, pos, ax=ax, edge_color=edge_clr)

ax.set_title("samplike1,2,3")
ax.set_axis_off()
plt.tight_layout()
plt.show()
```
