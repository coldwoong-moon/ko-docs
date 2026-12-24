<!-- 원문: https://networkx.org/documentation/stable/auto_examples/algorithms/plot_cycle_detection.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 사이클 탐지

이 예제는 `nx.find_cycle`을 사용해 그래프에서 임의의 사이클 하나를 찾는 방법을 보여 줍니다.

`nx.simple_cycles`와 `nx.cycle_basis` 같은 다른 함수를 사용하면 모든 사이클이나 사이클 기저를 찾을 수 있습니다.

![plot cycle detection](../../../../networkx/_images/sphx_glr_plot_cycle_detection_001.png.webp)

```text
[(2, 3, 'forward'), (3, 4, 'forward'), (4, 2, 'forward')]
```

```Python
import networkx as nx
import matplotlib.pyplot as plt

# Create a simple directed graph with a cycle
G = nx.DiGraph([(1, 2), (2, 3), (3, 4), (4, 2), (3, 5), (3, 2), (1, 5)])

# Draw the graph
pos = nx.spring_layout(G, seed=8020)
nx.draw(G, pos, with_labels=True)

# The `orientation` parameter can be used to determine how directed edges are
# treated and the reporting of edge direction in the cycle
cycle = nx.find_cycle(G, orientation="original")
print(cycle)

# Highlight the cycle in red
nx.draw_networkx_edges(G, pos, edgelist=cycle, edge_color="r", width=2)
plt.show()
```
