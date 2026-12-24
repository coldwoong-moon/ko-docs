<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_center_node.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 사용자 정의 노드 위치

사용자가 정의한 위치에 노드가 놓인 그래프를 그립니다.

사용자가 위치를 설정하더라도 나머지 노드는 여전히 레이아웃 안에서 깔끔하게 배치될 수 있습니다.

![plot center node](../../../../networkx/_images/sphx_glr_plot_center_node_001.png.webp)

```Python
import networkx as nx
import numpy as np

G = nx.path_graph(20)  # An example graph
center_node = 5  # Or any other node to be in the center
edge_nodes = set(G) - {center_node}
# Ensures the nodes around the circle are evenly distributed
pos = nx.circular_layout(G.subgraph(edge_nodes))
pos[center_node] = np.array([0, 0])  # manually specify node position
nx.draw(G, pos, with_labels=True)
```
