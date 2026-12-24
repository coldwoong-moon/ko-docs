<!-- 원문: https://networkx.org/documentation/stable/auto_examples/external/plot_iplotx.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# iplotx

`iplotx` (<https://iplotx.readthedocs.io/>) 는 네이티브 NetworkX 객체의 스타일 옵션을 확장하도록 설계된 네트워크 시각화 라이브러리입니다. NetworkX의 내부 함수와 마찬가지로 내부에서 `matplotlib`을 사용하므로, 갤러리의 모든 예제와 호환되면서도 시각화를 사용자 정의할 수 있는 추가 선택지를 제공합니다.

```Python
from collections import defaultdict
import matplotlib.pyplot as plt
import networkx as nx
import iplotx as ipx

G = nx.dense_gnm_random_graph(30, 40, seed=42)

# Get largest connected component
components = nx.connected_components(G)
largest_component = max(components, key=len)
H = G.subgraph(largest_component)

# Compute layout
layout = nx.kamada_kawai_layout(H)

ipx.network(
    H,
    layout,
    # Constant styling
    node_marker="s",
    node_edgecolor="black",
    node_linewidth=1.5,
    # Per-element styling, with fallback
    node_size=defaultdict(lambda: 17, {0: 50, 1: 30, 2: 40}),
    # Cycling styling
    node_facecolor=["lightblue", "steelblue", "dodgerblue"],
    node_label_color=["black", "white", "white"],
    # Add node labels
    node_labels=True,
    # Edge styling
    edge_alpha=0.7,
    edge_shrink=3,
    # Custom drawing order (nodes on top)
    edge_zorder=2,
    node_zorder=3,
    # Custom axes-level options
    margins=0.1,
    figsize=(8, 8),
)
plt.tight_layout()
```

![plot iplotx](../../../../networkx/_images/sphx_glr_plot_iplotx_001.png.webp)

다음은 기본 설정을 사용한 최소 예제입니다.

```Python
ipx.network(H, layout)
```

![plot iplotx](../../../../networkx/_images/sphx_glr_plot_iplotx_002.png.webp)

```text
[<iplotx.network.NetworkArtist object at 0x7f6eae513d90>]
```
